import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str | None] = mapped_column(String)
    email: Mapped[str | None] = mapped_column(String)
    language_pref: Mapped[str] = mapped_column(String, nullable=False, default="es")
    created_at: Mapped[datetime] = mapped_column(server_default=text("NOW()"))

    business: Mapped["Business"] = relationship(back_populates="customers")  # noqa: F821
    jobs: Mapped[list["Job"]] = relationship(back_populates="customer")  # noqa: F821
    messages: Mapped[list["Message"]] = relationship(back_populates="customer")  # noqa: F821
