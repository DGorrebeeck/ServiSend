import uuid

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from twilio.request_validator import RequestValidator

from app.core.config import settings
from app.core.database import get_db
from app.core.security import current_user
from app.models.customer import Customer
from app.models.message import Message
from app.schemas.message import MessageRead
from app.services.sms import handle_inbound_sms

router = APIRouter(prefix="/messages", tags=["messages"])


def _business_id(user: dict) -> uuid.UUID:
    bid = user.get("app_metadata", {}).get("business_id")
    if not bid:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="No business associated with this account")
    return uuid.UUID(bid)


@router.get("/", response_model=list[MessageRead])
async def list_messages(
    customer_id: uuid.UUID | None = None,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    if customer_id:
        q = select(Message).where(Message.customer_id == customer_id).order_by(Message.created_at)
    else:
        q = (
            select(Message)
            .join(Customer, Message.customer_id == Customer.id)
            .where(Customer.business_id == business_id)
            .order_by(Message.created_at.desc())
            .limit(100)
        )
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/twilio/inbound")
async def twilio_inbound_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """Twilio calls this endpoint when an SMS is received."""
    validator = RequestValidator(settings.twilio_auth_token)
    form = await request.form()
    url = str(request.url)
    signature = request.headers.get("X-Twilio-Signature", "")

    if not validator.validate(url, dict(form), signature):
        return Response(content="Forbidden", status_code=403)

    await handle_inbound_sms(
        from_number=form.get("From", ""),
        body=form.get("Body", ""),
        db=db,
    )
    return Response(content="<?xml version='1.0'?><Response/>", media_type="application/xml")
