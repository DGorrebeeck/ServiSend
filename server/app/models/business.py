import uuid
from datetime import date, datetime
from typing import Any

from sqlalchemy import Boolean, Date, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Business(Base):
    __tablename__ = "businesses"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String, nullable=False)
    trade_type: Mapped[str] = mapped_column(String, nullable=False)
    slug: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    custom_domain: Mapped[str | None] = mapped_column(String, unique=True)
    plan: Mapped[str] = mapped_column(String, nullable=False, default="starter")
    stripe_customer_id: Mapped[str | None] = mapped_column(String)
    stripe_subscription_id: Mapped[str | None] = mapped_column(String)
    google_place_id: Mapped[str | None] = mapped_column(String)
    language_pref: Mapped[str] = mapped_column(String, nullable=False, default="es")
    setup_fee_paid: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    contract_end_date: Mapped[date | None] = mapped_column(Date)
    # Website / billing
    website_tier: Mapped[str | None] = mapped_column(String)
    is_one_time_client: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    # AI chatbot
    has_chatbot: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    working_hours: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    owner_phone: Mapped[str | None] = mapped_column(String)
    owner_email: Mapped[str | None] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(server_default=text("NOW()"))

    users: Mapped[list["User"]] = relationship(back_populates="business", cascade="all, delete-orphan")  # noqa: F821
    customers: Mapped[list["Customer"]] = relationship(back_populates="business", cascade="all, delete-orphan")  # noqa: F821
    jobs: Mapped[list["Job"]] = relationship(back_populates="business", cascade="all, delete-orphan")  # noqa: F821
    website_content: Mapped["WebsiteContent | None"] = relationship(back_populates="business", cascade="all, delete-orphan", uselist=False)  # noqa: F821
    subscriptions: Mapped[list["Subscription"]] = relationship(back_populates="business", cascade="all, delete-orphan")  # noqa: F821
