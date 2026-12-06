from fastapi import APIRouter
from fastapi import Depends

from app.core.dependencies import (
    require_admin,
    require_doctor,
    require_patient
)

router = APIRouter(
    prefix="/test",
    tags=["RBAC Test"]
)


@router.get("/admin")
def admin_route(
    user=Depends(require_admin)
):
    return {
        "message": "Admin Access Granted"
    }


@router.get("/doctor")
def doctor_route(
    user=Depends(require_doctor)
):
    return {
        "message": "Doctor Access Granted"
    }


@router.get("/patient")
def patient_route(
    user=Depends(require_patient)
):
    return {
        "message": "Patient Access Granted"
    }