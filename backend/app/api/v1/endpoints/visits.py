from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select

from app.core.database import get_db, AsyncSession
from app.models.visit import Visit
from app.schemas.visit import *
from app.core.security import get_current_user

from typing import List
from datetime import datetime
from fastapi import Query


router = APIRouter()


@router.post("/", response_model=VisitOut)
async def create_visit(data: VisitBase,
                       current_user=Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):

    # check if doctor slot is free
    overlap = await db.execute(select(Visit).filter(
        # Visit.doctor_id == data.doctor_id,
        Visit.status != 'cancelled',
        Visit.start_time < data.end_time,
        Visit.end_time > data.start_time
    ))
    overlap = overlap.scalars().first()
    if overlap:
        raise HTTPException(status_code=400, detail="Time slot already taken")

    visit = Visit(**data.dict())
    db.add(visit)
    await db.commit()
    await db.refresh(visit)
    return visit


@router.post("/{visit_id}/cancel")
async def cancel_visit(visit_id: int,
                       current_user=Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):

    visit = await db.execute(select(Visit).filter(
        Visit.id == visit_id))
    visit = visit.scalars().first()
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found")

    if visit.status == "cancelled":
        raise HTTPException(status_code=400, detail="Visit already cancelled")

    visit.status = 'cancelled'
    await db.commit()
    return {"message": f"Visit {visit_id} cancelled"}


@router.get("/", response_model=List[VisitOut])
async def list_visits(
    current_user=Depends(get_current_user),
    start: datetime = Query(...),
    end: datetime = Query(...),
    db: AsyncSession = Depends(get_db),
) -> List[Visit]:

    q = await db.execute(select(Visit).filter(
        Visit.status != 'cancelled',
        Visit.start_time < end,
        Visit.end_time > start
    ))
    visits_seq = q.scalars().all()
    visits: List[Visit] = list(visits_seq)
    return visits


@router.post("/{visit_id}/edit", response_model=VisitOut)
async def update_visit(visit_id: int, data: VisitEdit,
                       current_user=Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Visit).where(Visit.id == visit_id))
    visit = result.scalars().first()

    if not visit:
        raise HTTPException(status_code=404, detail="Визит не найден")

    if data.start_time > data.end_time:
        raise HTTPException(
            status_code=400, detail="Конец визита раньше чем начало")

    for key, value in data.dict().items():
        if value is not None:
            setattr(visit, key, value)

    await db.commit()
    await db.refresh(visit)

    return visit
