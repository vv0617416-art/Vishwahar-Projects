import httpx

from fastapi import APIRouter, HTTPException

from app.core.config import settings


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


headers = {
    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
}


@router.get("/overview")
async def get_analytics_overview():

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:

            event_response = await client.get(
                f"{settings.EVENT_SERVICE_URL}/events/"
            )

            booking_response = await client.get(
                f"{settings.BOOKING_SERVICE_URL}/bookings/internal/summary",
                headers=headers
            )

            payment_response = await client.get(
                f"{settings.PAYMENT_SERVICE_URL}/payments/internal/summary",
                headers=headers
            )

            event_response.raise_for_status()
            booking_response.raise_for_status()
            payment_response.raise_for_status()

            events = event_response.json()
            bookings = booking_response.json()
            payments = payment_response.json()

            return {
                "total_events": len(events),
                "total_bookings": bookings["total_bookings"],
                "pending_bookings": bookings["pending_bookings"],
                "confirmed_bookings": bookings["confirmed_bookings"],
                "cancelled_bookings": bookings["cancelled_bookings"],
                "total_revenue": payments["total_revenue"]
            }

    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=503,
            detail=f"Analytics service communication failed: {str(error)}"
        )