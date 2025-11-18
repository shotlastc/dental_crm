import os
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.future import select
from sqlalchemy import func, or_

from app.core.database import get_db, AsyncSession
from app.core.security import get_current_user
from app.models.patient import Patient, PatientPhoto
from app.models.visit import Visit
from app.schemas.patient import *


router = APIRouter()


@router.get("/", response_model=PatientsOut)
async def get_patients(
        current_user: dict = Depends(get_current_user),
        db: AsyncSession = Depends(get_db),
        skip: int = Query(0, ge=0),
        limit: int = Query(20, ge=1, le=100),
        search: str = Query("", description="Search by name or phone")):

    base_query = select(Patient)
    if search:
        pattern = f"%{search.lower()}%"
        base_query = base_query.where(
            or_(
                func.lower(Patient.first_name).like(pattern),
                func.lower(Patient.last_name).like(pattern),
                func.lower(Patient.phone).like(pattern)
            )
        )

    count_query = select(func.count()).select_from(base_query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    result = await db.execute(base_query.offset(skip).limit(limit))
    patients = result.scalars().all()
    return {"total": total, "patients": patients}


@router.get("/{patient_id}", response_model=PatientOut)
async def get_patient(
        patient_id: int,
        current_user=Depends(get_current_user),
        db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Patient).where(Patient.id == patient_id)
    )
    patient = result.scalar_one_or_none()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.delete("/{patient_id}")
async def delete_patient(
        patient_id: int,
        current_user=Depends(get_current_user),
        db: AsyncSession = Depends(get_db)):
    patient = await db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Пациент не найден")
    await db.delete(patient)
    await db.commit()
    return {"detail": "Пациент удалён"}


@router.get("/{patient_id}/visits", response_model=PatientVisitsOut)
async def get_patient_visits(
        patient_id: int,
        current_user=Depends(get_current_user),
        skip: int = Query(0, ge=0),
        limit: int = Query(20, ge=1, le=100),
        db: AsyncSession = Depends(get_db)):

    result = await db.execute(
        select(Patient).where(Patient.id == patient_id)
    )
    patient = result.scalar_one_or_none()

    base_query = select(Visit)
    count_result = await db.execute(
        select(func.count(Visit.id)).where(Visit.patient_id == patient_id)
    )
    total = count_result.scalar() or 0
    visits_result = await db.execute(
        select(Visit)
        .where(Visit.patient_id == patient_id)
        .order_by(Visit.start_time.desc())
        .offset(skip)
        .limit(limit)
    )
    visits = visits_result.scalars().all()
    visits = VisitsOut(total=total, visits=visits)

    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    patient_visits_out = PatientVisitsOut(patient_id=patient.id, visits=visits)

    return patient_visits_out


@router.post("/create", response_model=PatientOut)
async def create_patient(
        patient: PatientBase,
        current_user=Depends(get_current_user),
        db: AsyncSession = Depends(get_db)):
    new_patient = Patient(**patient.dict())
    db.add(new_patient)
    await db.commit()
    await db.refresh(new_patient)
    return new_patient


@router.post("/{patient_id}/edit", response_model=PatientOut)
async def update_patient(patient_id: int, data: PatientBase,
                         current_user=Depends(get_current_user),
                         db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Patient).where(Patient.id == patient_id))
    patient = result.scalars().first()

    if not patient:
        raise HTTPException(status_code=404, detail="Пациент не найден")

    for key, value in data.dict().items():
        setattr(patient, key, value)

    await db.commit()
    await db.refresh(patient)

    return patient


@router.post("/{patient_id}/photos")
async def upload_patient_photo(
    patient_id: int,
    current_user=Depends(get_current_user),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    patient = await db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Пациент не найден")

    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(status_code=400, detail="Недопустимый тип файла")

    # Создаём каталог
    upload_dir = f"uploads/patients/{patient_id}/"
    os.makedirs(upload_dir, exist_ok=True)

    # Расширение файла
    ext = os.path.splitext(file.filename)[1].lower() or ".jpg"

    # Уникальное имя файла
    filename = f"{
        datetime.now().strftime('%Y%m%d_%H%M%S')}_{
        uuid.uuid4().hex}{ext}"
    file_path = os.path.join(upload_dir, filename)

    # Сохраняем файл
    with open(file_path, "wb") as f:
        f.write(await file.read())

    new_photo = PatientPhoto(
        patient_id=patient_id,
        file_path=file_path
    )
    db.add(new_photo)
    await db.commit()

    return {"message": "Фото загружено", "filename": filename}


@router.get("/{patient_id}/photos")
async def list_patient_photos(
    patient_id: int,
    current_user=Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    patient = await db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Пациент не найден")

    base_query = select(PatientPhoto).where(
        PatientPhoto.patient_id == patient_id)

    # total count
    count_result = await db.execute(
        select(func.count(PatientPhoto.id)).where(PatientPhoto.patient_id == patient_id)
    )
    total = count_result.scalar() or 0

    photos_result = await db.execute(
        base_query.order_by(PatientPhoto.created_at.desc()).offset(skip).limit(limit)
    )
    photos = photos_result.scalars().all()

    # Convert stored file_path to a web-accessible URL (normalize separators)
    out = []
    for p in photos:
        path = p.file_path.replace('\\', '/')
        if not path.startswith('/'):
            path = '/' + path
        out.append({"id": p.id, "file_path": p.file_path,
                   "url": path, "created_at": p.created_at})

    return {"total": total, "photos": out}


@router.delete("/{patient_id}/photos/{photo_id}")
async def delete_patient_photo(
    patient_id: int,
    photo_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # find photo
    photo = await db.get(PatientPhoto, photo_id)
    if not photo or photo.patient_id != patient_id:
        raise HTTPException(status_code=404, detail="Фото не найдено")

    # try to remove file from disk
    try:
        if photo.file_path and os.path.exists(photo.file_path):
            os.remove(photo.file_path)
    except Exception as e:
        # log error but proceed to delete DB record
        print("Ошибка при удалении файла фото:", e)

    await db.delete(photo)
    await db.commit()

    return {"detail": "Фото удалено"}
