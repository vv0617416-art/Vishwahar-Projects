import os
import requests
from urllib.parse import urlencode


CLIENT_ID = os.getenv("INSTAGRAM_CLIENT_ID")
CLIENT_SECRET = os.getenv("INSTAGRAM_CLIENT_SECRET")

REDIRECT_URI = os.getenv(
    "INSTAGRAM_REDIRECT_URI",
    "http://localhost:8000/auth/instagram/callback"
)




def get_instagram_authorization_url():

    params = {
        "client_id": CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": "instagram_business_basic,instagram_business_content_publish"
    }

    return (
        "https://www.instagram.com/oauth/authorize?"
        + urlencode(params)
    )



def exchange_code_for_token(code: str):

    url = "https://api.instagram.com/oauth/access_token"

    data = {
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET,
        "grant_type": "authorization_code",
        "redirect_uri": REDIRECT_URI,
        "code": code
    }

    try:

        response = requests.post(
            url,
            data=data,
            timeout=30
        )

        print(
            "Instagram Token Status:",
            response.status_code
        )

        print(
            "Instagram Token Response:",
            response.text
        )

        if response.status_code != 200:

            return {
                "success": False,
                "error": response.text
            }

        return {
            "success": True,
            "data": response.json()
        }

    except requests.RequestException as e:

        return {
            "success": False,
            "error": str(e)
        }