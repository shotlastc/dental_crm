from sqlalchemy import Integer, ForeignKey, DateTime, String, Numeric, Text, CheckConstraint
from app.core.database import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship


class Visit(Base):
    __tablename__ = "visits"
    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True)
    patient_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("patients.id", ondelete="CASCADE"))
    # doctor_id: Mapped[int] = mapped_column(Integer, ForeignKey("doctors.id"))
    start_time: Mapped[DateTime] = mapped_column(DateTime)
    end_time: Mapped[DateTime] = mapped_column(DateTime)
    service: Mapped[str] = mapped_column(String)
    price: Mapped[Numeric] = mapped_column(Numeric)
    status: Mapped[str] = mapped_column(
        String,
        CheckConstraint(
            "status IN ('scheduled', 'done', 'cancelled')",
            name="status_check"),
        default='scheduled')
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    patient = relationship("Patient", back_populates="visits", lazy="selectin")
