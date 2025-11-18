from sqlalchemy import Integer, String, Date, Text, DateTime, ForeignKey
from datetime import datetime
from app.core.database import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship


class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True)
    first_name: Mapped[str] = mapped_column(String)
    last_name: Mapped[str] = mapped_column(String)
    phone: Mapped[str] = mapped_column(String)
    email: Mapped[str] = mapped_column(String, nullable=True)
    birth_date: Mapped[Date | None] = mapped_column(Date, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    visits = relationship(
        "Visit", back_populates="patient", lazy="selectin",
        cascade="all, delete")

    photos = relationship(
        "PatientPhoto", back_populates="patient", cascade="all, delete-orphan")


class PatientPhoto(Base):
    __tablename__ = "patient_photos"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True)
    patient_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("patients.id", ondelete="CASCADE"))
    file_path: Mapped[str] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="photos")
