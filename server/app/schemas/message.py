import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID | None
    customer_id: uuid.UUID
    type: str
    direction: str
    body_original: str
    body_translated: str | None
    language_from: str | None
    language_to: str | None
    sent_at: datetime | None
    delivered: bool
    created_at: datetime


class MessageSequenceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    job_id: uuid.UUID | None
    trigger_type: str
    scheduled_for: datetime
    sent: bool
    created_at: datetime
