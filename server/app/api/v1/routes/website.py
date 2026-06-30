"""Public website endpoints — no auth required."""
import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.business import Business
from app.models.customer import Customer
from app.models.job import Job
from app.models.website import WebsiteContent
from app.services.email import send_lead_email
from app.services.sms import notify_owner_new_lead
from app.tasks.messages import schedule_message_sequence

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/website", tags=["website"])


class ContactFormRequest(BaseModel):
    name: str
    phone: str
    email: str | None = None
    message: str
    language_pref: str = "es"


@router.get("/{slug}")
async def get_public_site(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Business).where(Business.slug == slug))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")

    if not business.is_one_time_client:
        raise HTTPException(status_code=404, detail="Site not yet published")

    wc_result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business.id)
    )
    content = wc_result.scalar_one_or_none()
    if content is None:
        raise HTTPException(status_code=404, detail="Website not configured")

    return {
        "slug": business.slug,
        "trade_type": business.trade_type,
        "has_chatbot": business.has_chatbot,
        "content": {
            "id": str(content.id),
            "business_id": str(content.business_id),
            "business_name": content.business_name,
            "tagline": content.tagline,
            "phone": content.phone,
            "email": content.email,
            "address": content.address,
            "services": content.services,
            "about": content.about,
            "logo_url": content.logo_url,
            "color_primary": content.color_primary,
        },
    }


@router.post("/{slug}/contact")
async def submit_contact_form(
    slug: str,
    body: ContactFormRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Business).where(Business.slug == slug))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")

    wc_result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business.id)
    )
    website = wc_result.scalar_one_or_none()
    business_name = website.business_name if website else business.name

    # ── Website-only clients ──────────────────────────────────────────────────
    # They don't use the ServiSend dashboard, so we just forward the lead to
    # their phone (SMS) and/or email. No Customer/Job records are created.
    if not business.has_chatbot and not _has_full_plan(business):
        if business.owner_phone:
            try:
                await notify_owner_new_lead(
                    owner_phone=business.owner_phone,
                    customer_name=body.name,
                    customer_phone=body.phone,
                    trade_type=business.trade_type,
                    message=body.message,
                )
            except Exception as exc:
                logger.warning("Lead SMS failed for %s: %s", slug, exc)

        if business.owner_email:
            try:
                await send_lead_email(
                    to=business.owner_email,
                    customer_name=body.name,
                    customer_phone=body.phone,
                    customer_email=body.email,
                    trade_type=business.trade_type,
                    message=body.message,
                    business_name=business_name,
                )
            except Exception as exc:
                logger.warning("Lead email failed for %s: %s", slug, exc)

        return {"success": True, "mode": "forwarded"}

    # ── Full ServiSend clients ────────────────────────────────────────────────
    # Create/reuse a Customer record, create a Job, fire the SMS sequence,
    # and notify the owner.
    customer: Customer | None = None
    if body.phone:
        cust_result = await db.execute(
            select(Customer).where(
                Customer.business_id == business.id,
                Customer.phone == body.phone,
            )
        )
        customer = cust_result.scalar_one_or_none()

    if customer is None:
        customer = Customer(
            business_id=business.id,
            name=body.name,
            phone=body.phone or None,
            email=body.email or None,
            language_pref=body.language_pref,
        )
        db.add(customer)
        await db.flush()

    job = Job(
        business_id=business.id,
        customer_id=customer.id,
        trade_type=business.trade_type,
        status="quoted",
        notes=body.message,
    )
    db.add(job)
    await db.flush()
    await db.commit()

    await schedule_message_sequence(str(job.id), "quote_sent")

    if business.owner_phone:
        try:
            await notify_owner_new_lead(
                owner_phone=business.owner_phone,
                customer_name=body.name,
                customer_phone=body.phone,
                trade_type=business.trade_type,
                message=body.message,
            )
        except Exception as exc:
            logger.warning("Owner SMS notification failed for %s: %s", slug, exc)

    return {"success": True, "mode": "dashboard", "job_id": str(job.id)}


def _has_full_plan(business: Business) -> bool:
    """True if this business has an active ServiSend subscription plan."""
    full_plans = {"growth", "pro", "solo_ai", "crew_ai", "growth_ai"}
    return business.plan in full_plans
