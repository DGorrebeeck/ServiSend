import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class BusinessBase(BaseModel):
    name: str
    trade_type: str
    slug: str
    custom_domain: str | None = None
    plan: str = "starter"
    google_place_id: str | None = None
    language_pref: str = "es"
    contract_end_date: date | None = None


class BusinessCreate(BusinessBase):
    pass


class BusinessUpdate(BaseModel):
    name: str | None = None
    trade_type: str | None = None
    custom_domain: str | None = None
    google_place_id: str | None = None
    language_pref: str | None = None
    contract_end_date: date | None = None
    owner_phone: str | None = None
    owner_email: str | None = None
    working_hours: dict | None = None


class BusinessRead(BusinessBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    stripe_customer_id: str | None
    stripe_subscription_id: str | None
    setup_fee_paid: bool
    owner_phone: str | None = None
    owner_email: str | None = None
    is_one_time_client: bool = False
    created_at: datetime
