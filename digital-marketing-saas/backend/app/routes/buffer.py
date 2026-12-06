from fastapi import APIRouter

from app.services.buffer import (
    get_buffer_organizations,
    get_buffer_channels,
    publish_buffer_post
)


router = APIRouter(
    prefix="/buffer",
    tags=["Buffer"]
)


@router.get("/organizations")
def get_organizations():

    return get_buffer_organizations()


@router.get("/channels")
def get_channels():

    organization_id = "6a86a4dd25bcb8d39b1866fe"

    return get_buffer_channels(
        organization_id
    )


@router.post("/test-publish")
def test_publish():

    channel_id = "6a86a8a2ccaf649a67df70a0"

    # Instagram-compatible image
    image_url = (
        "https://images.unsplash.com/"
        "photo-1497250681960-ef046c08a56e"
        "?w=1080"
    )

    return publish_buffer_post(
        channel_id=channel_id,
        text="Hello from Vishwa Digital Marketing SaaS 🚀",
        image_url=image_url
    )