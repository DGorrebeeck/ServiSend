import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class JobBase(BaseModel):
    trade_type: str
    status: str = "quoted"
    scheduled_at: datetime | None = None
    notes: str | None = None


class JobCreate(JobBase):
    business_id: uuid.UUID
    customer_id: uuid.UUID
    assigned_user_id: uuid.UUID | None = None


class JobUpdate(BaseModel):
    assigned_user_id: uuid.UUID | None = None
    trade_type: str | None = None
    status: str | None = None
    scheduled_at: datetime | None = None
    completed_at: datetime | None = None
    notes: str | None = None


class JobRead(JobBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    customer_id: uuid.UUID
    assigned_user_id: uuid.UUID | None
    completed_at: datetime | None
    created_at: datetime
