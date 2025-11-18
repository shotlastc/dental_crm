from fastapi import APIRouter
from app.api.v1.endpoints import users
from app.api.v1.endpoints import patients
from app.api.v1.endpoints import visits


api_router = APIRouter()


# include patient and visit routers
api_router.include_router(
    users.router, prefix="/users", tags=["Users"])
api_router.include_router(
    patients.router, prefix="/patients", tags=["Patients"])
api_router.include_router(
    visits.router, prefix="/visits", tags=["Visits"])
