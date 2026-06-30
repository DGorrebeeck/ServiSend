import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Integer, Numeric, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    plan: Mapped[str] = mapped_column(String, nullable=False)
    seat_limit: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    monthly_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    setup_fee: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False, default=Decimal("0"))
    contract_months: Mapped[int] = mapped_column(Integer, nullable=False, default=12)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    early_termination_fee: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    status: Mapped[str] = mapped_column(String, nullable=False, default="active")
    created_at: Mapped[datetime] = mapped_column(server_default=text("NOW()"))

    business: Mapped["Business"] = relationship(back_populates="subscriptions")  # noqa: F821
