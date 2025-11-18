from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional, List
from datetime import date
from app.schemas.visit import *


class PatientBase(BaseModel):
    first_name: str
    last_name: str
    phone: str
    email: Optional[EmailStr] = None
    birth_date: Optional[date] = None


class PatientOut(PatientBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class PatientsOut(BaseModel):
    total: int
    patients: List[PatientOut]


class PatientVisitsOut(BaseModel):
    patient_id: int
    visits: VisitsOut
