import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class UserBase(BaseModel):
    name: str
    phone: str | None = None
    email: EmailStr
    role: str = "owner"
    language_pref: str = "es"


class UserCreate(UserBase):
    business_id: uuid.UUID


class UserUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    role: str | None = None
    language_pref: str | None = None


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    invited_at: datetime | None
    joined_at: datetime | None
    created_at: datetime
