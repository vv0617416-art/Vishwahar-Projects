import requests


def publish_facebook_post(
    page_id: str,
    access_token: str,
    message: str
):
    url = f"https://graph.facebook.com/v23.0/{page_id}/feed"

    data = {
        "message": message,
        "access_token": access_token
    }

    try:
        response = requests.post(
            url,
            data=data,
            timeout=30
        )

        print(
            "Facebook Status:",
            response.status_code
        )

        print(
            "Facebook Response:",
            response.text
        )

        # Facebook API failed
        if response.status_code != 200:
            return {
                "success": False,
                "error": response.text
            }

        # Facebook API success
        result = response.json()

        return {
            "success": True,
            "post_id": result.get("id")
        }

    except requests.RequestException as e:

        print(
            "Facebook Request Error:",
            str(e)
        )

        return {
            "success": False,
            "error": str(e)
        }