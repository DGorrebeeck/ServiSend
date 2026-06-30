"""Public chatbot endpoint — no auth required, called from embedded widget."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.business import Business
from app.services.chat import chat, create_booking_from_chat

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatMessage(BaseModel):
    message: str
    conversation_history: list[dict] = []
    customer_name: str | None = None
    customer_phone: str | None = None


@router.post("/{business_slug}")
async def chatbot(
    business_slug: str,
    body: ChatMessage,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Business).where(Business.slug == business_slug))
    business = result.scalar_one_or_none()

    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")

    if not business.has_chatbot:
        raise HTTPException(status_code=403, detail="Chatbot not enabled for this business")

    reply, booking_data = await chat(
        business_name=business.name,
        trade_type=business.trade_type,
        working_hours=business.working_hours,
        message=body.message,
        conversation_history=body.conversation_history,
    )

    job_id = None
    if booking_data:
        job = await create_booking_from_chat(
            business_id=business.id,
            trade_type=business.trade_type,
            booking_data=booking_data,
            db=db,
        )
        job_id = str(job.id)

    return JSONResponse({
        "reply": reply,
        "booking_created": booking_data is not None,
        "job_id": job_id,
    })
