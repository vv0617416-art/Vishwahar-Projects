import httpx
from app.core.config import settings


def get_place_details(latitude: float, longitude: float):
    if not settings.GOOGLE_MAPS_API_KEY:
        return {
            "success": False,
            "message": "Google Maps API key is not configured"
        }

    url = f"https://geocode.googleapis.com/v4/geocode/location/{latitude},{longitude}"

    headers = {
        "X-Goog-Api-Key": settings.GOOGLE_MAPS_API_KEY
    }

    try:
        response = httpx.get(
            url,
            headers=headers,
            timeout=10
        )

        response.raise_for_status()

        data = response.json()

        results = data.get("results", [])

        if not results:
            return {
                "success": False,
                "message": "Location not found"
            }

        result = results[0]

        return {
            "success": True,
            "formatted_address": result.get("formattedAddress"),
            "latitude": result.get("location", {}).get("latitude", latitude),
            "longitude": result.get("location", {}).get("longitude", longitude)
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }