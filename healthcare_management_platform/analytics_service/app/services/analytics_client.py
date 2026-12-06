
import httpx

from fastapi import HTTPException

from app.core.config import settings


def get_headers(token: str):
    return {
        "Authorization": f"Bearer {token}"
    }


def fetch_service_data(url: str, token: str):

    try:
        response = httpx.get(
            url,
            headers=get_headers(token),
            timeout=10.0
        )

        response.raise_for_status()

        return response.json()

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Service returned an error: {exc.response.status_code}"
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to connect to service: {url}"
        )


def get_doctors(token: str):
    return fetch_service_data(
        f"{settings.DOCTOR_SERVICE_URL}/doctors/?skip=0&limit=100",
        token
    )


def get_appointments(token: str):
    return fetch_service_data(
        f"{settings.APPOINTMENT_SERVICE_URL}/appointments/",
        token
    )


def get_medical_records(token: str):
    return fetch_service_data(
        f"{settings.PATIENT_RECORDS_SERVICE_URL}/records/",
        token
    )


def get_notifications(token: str):
    return fetch_service_data(
        f"{settings.NOTIFICATION_SERVICE_URL}/notifications/",
        token
    )
