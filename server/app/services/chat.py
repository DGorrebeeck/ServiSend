"""AI chatbot service — Claude-powered scheduling assistant."""
import json
import logging
import re
import uuid
from datetime import datetime

import anthropic
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.customer import Customer
from app.models.job import Job
from app.services.sms import send_sms

logger = logging.getLogger(__name__)

_client: anthropic.AsyncAnthropic | None = None


def get_anthropic() -> anthropic.AsyncAnthropic:
    global _client
    if _client is None:
        _client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
    return _client


def _build_system_prompt(business_name: str, trade_type: str, working_hours: dict | None) -> str:
    hours_text = ""
    if working_hours:
        lines = [f"  {day}: {hrs}" for day, hrs in working_hours.items()]
        hours_text = "\n\nWorking hours:\n" + "\n".join(lines)

    return (
        f"You are a helpful scheduling assistant for {business_name}, "
        f"a {trade_type} company. Your job is to answer questions about "
        f"their services and help customers book appointments. "
        f"Collect their name, phone number, the issue they need help "
        f"with, and their preferred appointment day and time. "
        f"Respond in whatever language the customer writes in."
        f"{hours_text}\n\n"
        f"When you have all details confirmed, end your message with "
        f'BOOKING_READY: followed by a JSON summary on a single line, e.g.:\n'
        f'BOOKING_READY: {{"name":"Maria Lopez","phone":"+15551234567",'
        f'"issue":"leaking pipe","preferred_time":"Tuesday 2pm"}}'
    )


async def chat(
    business_name: str,
    trade_type: str,
    working_hours: dict | None,
    message: str,
    conversation_history: list[dict],
) -> tuple[str, dict | None]:
    """
    Returns (reply_text, booking_data_or_None).
    booking_data is set when the model appends BOOKING_READY: {...}.
    """
    system = _build_system_prompt(business_name, trade_type, working_hours)
    messages = [*conversation_history, {"role": "user", "content": message}]

    response = await get_anthropic().messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system=system,
        messages=messages,
    )

    reply = response.content[0].text
    booking_data = _parse_booking(reply)
    return reply, booking_data


def _parse_booking(text: str) -> dict | None:
    match = re.search(r"BOOKING_READY:\s*(\{.+\})", text)
    if not match:
        return None
    try:
        return json.loads(match.group(1))
    except json.JSONDecodeError:
        logger.warning("BOOKING_READY JSON parse failed: %s", match.group(1))
        return None


async def create_booking_from_chat(
    business_id: uuid.UUID,
    trade_type: str,
    booking_data: dict,
    db: AsyncSession,
) -> Job:
    """Create or reuse a customer record and open a new job from chatbot data."""
    from sqlalchemy import select
    from app.models.customer import Customer

    phone = booking_data.get("phone", "").strip()
    name = booking_data.get("name", "Unknown").strip()
    issue = booking_data.get("issue", "")
    preferred_time = booking_data.get("preferred_time", "")

    # Reuse existing customer by phone if possible
    customer: Customer | None = None
    if phone:
        result = await db.execute(
            select(Customer).where(
                Customer.business_id == business_id,
                Customer.phone == phone,
            )
        )
        customer = result.scalar_one_or_none()

    if customer is None:
        customer = Customer(
            business_id=business_id,
            name=name,
            phone=phone or None,
            language_pref="es",
        )
        db.add(customer)
        await db.flush()

    notes = f"Issue: {issue}"
    if preferred_time:
        notes += f"\nPreferred time: {preferred_time}"

    job = Job(
        business_id=business_id,
        customer_id=customer.id,
        trade_type=trade_type,
        status="quoted",
        notes=notes,
    )
    db.add(job)
    await db.flush()

    # Send confirmation SMS if we have a phone number
    if customer.phone:
        confirm_body = (
            f"Hi {customer.name}! We received your request and will confirm "
            f"your appointment shortly. We'll be in touch soon!"
        )
        await send_sms(
            to=customer.phone,
            body=confirm_body,
            customer_language=customer.language_pref,
            message_type="manual",
            job_id=str(job.id),
            customer_id=str(customer.id),
            db=db,
        )

    await db.commit()
    return job
