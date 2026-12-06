
import httpx

from datetime import date, time

from fastapi import HTTPException

from app.core.config import settings


def get_doctor_headers(token: str):
    return {
        "Authorization": f"Bearer {token}"
    }


# Get doctor details from Doctor Service
def get_doctor(doctor_id: int, token: str):
    url = f"{settings.DOCTOR_SERVICE_URL}/doctors/{doctor_id}"

    try:
        response = httpx.get(
            url,
            headers=get_doctor_headers(token),
            timeout=10
        )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Doctor not found"
            )

        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="Authentication failed with Doctor Service"
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=f"Unable to verify doctor details: {response.text}"
            )

        doctor = response.json()

        if doctor.get("id") != doctor_id:
            raise HTTPException(
                status_code=502,
                detail="Invalid doctor information received"
            )

        if not doctor.get("is_active"):
            raise HTTPException(
                status_code=400,
                detail="Doctor is currently inactive"
            )

        return doctor

    except httpx.RequestError as exc:
        print("DOCTOR SERVICE CONNECTION ERROR:", str(exc))

        raise HTTPException(
            status_code=503,
            detail="Doctor Service is unavailable"
        )


# Get doctor availability from Doctor Service
def get_doctor_availability(doctor_id: int, token: str):
    url = (
        f"{settings.DOCTOR_SERVICE_URL}"
        f"/doctors/{doctor_id}/availability"
    )

    try:
        response = httpx.get(
            url,
            headers=get_doctor_headers(token),
            timeout=10
        )

        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="Authentication failed with Doctor Service"
            )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Doctor availability not found"
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=f"Unable to retrieve doctor availability: {response.text}"
            )

        return response.json()

    except httpx.RequestError as exc:
        print("DOCTOR SERVICE CONNECTION ERROR:", str(exc))

        raise HTTPException(
            status_code=503,
            detail="Doctor Service is unavailable"
        )


# Validate doctor working day and appointment time
def validate_doctor_schedule(
    doctor_id: int,
    appointment_date: date,
    appointment_time: time,
    token: str
):
    doctor = get_doctor(
        doctor_id,
        token
    )

    availability_list = get_doctor_availability(
        doctor_id,
        token
    )

    day_of_week = appointment_date.weekday()

    matching_schedule = None

    for schedule in availability_list:
        if (
            schedule["day_of_week"] == day_of_week
            and schedule["is_available"] is True
        ):
            matching_schedule = schedule
            break

    if not matching_schedule:
        raise HTTPException(
            status_code=400,
            detail="Doctor is not available on the selected day"
        )

    start_time = time.fromisoformat(
        matching_schedule["start_time"]
    )

    end_time = time.fromisoformat(
        matching_schedule["end_time"]
    )

    slot_duration = matching_schedule["slot_duration_minutes"]

    if not (start_time <= appointment_time < end_time):
        raise HTTPException(
            status_code=400,
            detail="Selected time is outside doctor working hours"
        )

    appointment_minutes = (
        appointment_time.hour * 60
        + appointment_time.minute
    )

    start_minutes = (
        start_time.hour * 60
        + start_time.minute
    )

    difference = appointment_minutes - start_minutes

    if difference % slot_duration != 0:
        raise HTTPException(
            status_code=400,
            detail=f"Appointment time must follow {slot_duration}-minute slots"
        )

    return doctor


# Get doctor profile using Auth Service user ID
def get_doctor_profile_by_user(user_id: int, token: str):
    url = f"{settings.DOCTOR_SERVICE_URL}/doctors/"

    try:
        response = httpx.get(
            url,
            headers=get_doctor_headers(token),
            params={
                "skip": 0,
                "limit": 100
            },
            timeout=10
        )

        print("DOCTOR SERVICE URL:", url)
        print("DOCTOR SERVICE STATUS:", response.status_code)
        print("DOCTOR SERVICE RESPONSE:", response.text)

        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="Authentication failed with Doctor Service"
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=f"Doctor Service Error: {response.text}"
            )

        doctors = response.json()

        if not isinstance(doctors, list):
            raise HTTPException(
                status_code=502,
                detail="Invalid doctor profiles response"
            )

        for doctor in doctors:
            if int(doctor["user_id"]) == user_id:
                return doctor

        raise HTTPException(
            status_code=404,
            detail="Doctor profile not found for this user"
        )

    except httpx.RequestError as exc:
        print("DOCTOR SERVICE CONNECTION ERROR:", str(exc))

        raise HTTPException(
            status_code=503,
            detail="Doctor Service is unavailable"
        )
