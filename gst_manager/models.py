from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, Index, String, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import Uuid


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class GSTR1Form3B(Base):
    __tablename__ = "gstr1_form3b"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    gst_no: Mapped[str] = mapped_column(String(50), nullable=False)
    user_id: Mapped[str] = mapped_column(String(100), nullable=False)
    password: Mapped[str] = mapped_column(String(100), nullable=False)
    concern_person: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_no: Mapped[str] = mapped_column(String(50), nullable=False)
    email_id: Mapped[str] = mapped_column(String(255), nullable=False)
    periodicity: Mapped[str] = mapped_column(String(50), nullable=False, default="Monthly")
    month: Mapped[str] = mapped_column(String(50), nullable=False)
    gstr1_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    gstr1_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    form3b_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    form3b_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    __table_args__ = (
        Index("idx_gstr1_form3b_gst_no", "gst_no"),
        Index("idx_gstr1_form3b_month", "month"),
    )


class GSTR99C(Base):
    __tablename__ = "gstr9_9c"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    gst_no: Mapped[str] = mapped_column(String(50), nullable=False)
    user_id: Mapped[str] = mapped_column(String(100), nullable=False)
    password: Mapped[str] = mapped_column(String(100), nullable=False)
    concern_person: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_no: Mapped[str] = mapped_column(String(50), nullable=False)
    email_id: Mapped[str] = mapped_column(String(255), nullable=False)
    periodicity: Mapped[str] = mapped_column(String(50), nullable=False, default="Monthly")
    gstr9_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    gstr9_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gstr9c_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    gstr9c_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    __table_args__ = (
        UniqueConstraint("gst_no", name="uq_gstr9_9c_gst_no"),
        Index("idx_gstr9_9c_gst_no", "gst_no"),
    )


class CMP08(Base):
    __tablename__ = "cmp08"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    gst_no: Mapped[str] = mapped_column(String(50), nullable=False)
    user_id: Mapped[str] = mapped_column(String(100), nullable=False)
    password: Mapped[str] = mapped_column(String(100), nullable=False)
    concern_person: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_no: Mapped[str] = mapped_column(String(50), nullable=False)
    email_id: Mapped[str] = mapped_column(String(255), nullable=False)
    periodicity: Mapped[str] = mapped_column(String(50), nullable=False, default="Quarterly")
    quarter: Mapped[str] = mapped_column(String(50), nullable=False)
    cmp08_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    cmp08_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    __table_args__ = (
        Index("idx_cmp08_gst_no", "gst_no"),
        Index("idx_cmp08_quarter", "quarter"),
    )


class GSTR4(Base):
    __tablename__ = "gstr4"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    gst_no: Mapped[str] = mapped_column(String(50), nullable=False)
    user_id: Mapped[str] = mapped_column(String(100), nullable=False)
    password: Mapped[str] = mapped_column(String(100), nullable=False)
    concern_person: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_no: Mapped[str] = mapped_column(String(50), nullable=False)
    email_id: Mapped[str] = mapped_column(String(255), nullable=False)
    periodicity: Mapped[str] = mapped_column(String(50), nullable=False, default="Quarterly")
    gstr4_arn_no: Mapped[str | None] = mapped_column(String(100), nullable=True)
    gstr4_filing_date: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    __table_args__ = (
        UniqueConstraint("gst_no", name="uq_gstr4_gst_no"),
        Index("idx_gstr4_gst_no", "gst_no"),
    )
