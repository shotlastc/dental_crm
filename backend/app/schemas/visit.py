from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime


class VisitBase(BaseModel):
    start_time: datetime
    end_time: datetime
    patient_id: int
    service: Optional[str] = None
    price: float


class VisitOut(VisitBase):
    id: int
    status: str
    patient_id: int

    model_config = ConfigDict(from_attributes=True)


class VisitEdit(BaseModel):
    start_time: datetime
    end_time: datetime
    price: Optional[float] = None
    service: Optional[str] = None
    status: Optional[str] = None


class VisitsOut(BaseModel):
    total: int
    visits: List[VisitOut]
