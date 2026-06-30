"""Scheduled SMS message sequence tasks."""
import logging
from datetime import datetime, timedelta

from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.models.customer import Customer
from app.models.job import Job
from app.models.message import MessageSequence
from app.services.sms import send_sms

logger = logging.getLogger(__name__)

SEQUENCE_DELAYS = {
    "quote_sent": [timedelta(hours=24), timedelta(days=3)],
    "job_completed": [timedelta(days=3)],
    "appointment_created": [timedelta(hours=2)],
}


async def schedule_message_sequence(job_id: str, trigger_type: str) -> None:
    delays = SEQUENCE_DELAYS.get(trigger_type, [])
    now = datetime.utcnow()

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
        if job is None:
            return

        for delay in delays:
            seq = MessageSequence(
                business_id=job.business_id,
                job_id=job.id,
                trigger_type=trigger_type,
                scheduled_for=now + delay,
                sent=False,
            )
            db.add(seq)
        await db.commit()


async def dispatch_pending_sequences() -> None:
    now = datetime.utcnow()

    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(
                select(MessageSequence).where(
                    MessageSequence.sent == False,  # noqa: E712
                    MessageSequence.scheduled_for <= now,
                )
            )
            sequences = result.scalars().all()

            for seq in sequences:
                job_result = await db.execute(select(Job).where(Job.id == seq.job_id))
                job = job_result.scalar_one_or_none()
                if job is None:
                    seq.sent = True
                    continue

                customer_result = await db.execute(
                    select(Customer).where(Customer.id == job.customer_id)
                )
                customer = customer_result.scalar_one_or_none()
                if customer is None or not customer.phone:
                    seq.sent = True
                    continue

                body = _build_message_body(seq.trigger_type, customer.name)
                msg_type = _trigger_to_msg_type(seq.trigger_type)

                await send_sms(
                    to=customer.phone,
                    body=body,
                    customer_language=customer.language_pref,
                    message_type=msg_type,
                    job_id=str(job.id),
                    customer_id=str(customer.id),
                    db=db,
                )
                seq.sent = True

            await db.commit()
    except Exception as exc:
        logger.warning("Scheduler: DB unavailable, skipping run (%s: %s)", type(exc).__name__, exc)


def _build_message_body(trigger_type: str, customer_name: str) -> str:
    templates = {
        "quote_sent": f"Hi {customer_name}, just following up on the quote we sent. Any questions? Reply or call us anytime.",
        "job_completed": f"Hi {customer_name}, thanks for choosing us! We'd love your feedback — could you leave us a Google review? It means a lot.",
        "appointment_created": f"Hi {customer_name}, this is a reminder about your upcoming appointment. See you soon!",
    }
    return templates.get(trigger_type, f"Hi {customer_name}, thanks for being a valued customer!")


def _trigger_to_msg_type(trigger_type: str) -> str:
    mapping = {
        "quote_sent": "quote_followup",
        "job_completed": "review_request",
        "appointment_created": "appointment_reminder",
    }
    return mapping.get(trigger_type, "manual")
