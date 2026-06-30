from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from twilio.rest import Client

from app.core.config import settings
from app.models.customer import Customer
from app.models.message import Message
from app.services.translation import translate_text

_twilio: Client | None = None


def get_twilio() -> Client:
    global _twilio
    if _twilio is None:
        _twilio = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    return _twilio


async def send_sms(
    to: str,
    body: str,
    customer_language: str,
    message_type: str,
    job_id: str | None,
    customer_id: str,
    db: AsyncSession,
) -> Message:
    body_translated = None
    language_from = "en"
    language_to = None

    if customer_language == "es":
        body_translated = await translate_text(body, target_lang="ES")
        language_to = "es"
        outgoing_body = body_translated
    else:
        outgoing_body = body

    client = get_twilio()
    twilio_msg = client.messages.create(
        to=to,
        from_=settings.twilio_phone_number,
        body=outgoing_body,
    )

    msg = Message(
        job_id=job_id,
        customer_id=customer_id,
        type=message_type,
        direction="outbound",
        body_original=body,
        body_translated=body_translated,
        language_from=language_from,
        language_to=language_to,
        sent_at=twilio_msg.date_created,
        delivered=False,
    )
    db.add(msg)
    await db.flush()
    return msg


async def notify_owner_new_lead(
    owner_phone: str,
    customer_name: str,
    customer_phone: str,
    trade_type: str,
    message: str,
) -> None:
    """Send an instant SMS alert to the business owner when a new lead arrives."""
    snippet = message[:80] + ("…" if len(message) > 80 else "")
    body = (
        f"📥 New lead from your website!\n"
        f"Name: {customer_name}\n"
        f"Phone: {customer_phone}\n"
        f"Service: {trade_type}\n"
        f'Message: "{snippet}"'
    )
    client = get_twilio()
    client.messages.create(
        to=owner_phone,
        from_=settings.twilio_phone_number,
        body=body,
    )


async def handle_inbound_sms(from_number: str, body: str, db: AsyncSession) -> None:
    result = await db.execute(select(Customer).where(Customer.phone == from_number))
    customer = result.scalar_one_or_none()
    if customer is None:
        return

    body_translated = None
    language_from = customer.language_pref
    if customer.language_pref == "es":
        body_translated = await translate_text(body, target_lang="EN-US")

    msg = Message(
        customer_id=customer.id,
        type="manual",
        direction="inbound",
        body_original=body,
        body_translated=body_translated,
        language_from=language_from,
        language_to="en" if customer.language_pref == "es" else None,
        delivered=True,
    )
    db.add(msg)
    await db.flush()
