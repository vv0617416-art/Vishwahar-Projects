from pydantic import BaseModel


class MemberCreate(BaseModel):
    user_id: int
    membership_id: int | None = None
    qr_code: str | None = None


class QRCheckIn(BaseModel):
    qr_code: str
    class_id: int


class MemberResponse(BaseModel):
    id: int
    user_id: int
    studio_id: int
    membership_id: int | None
    qr_code: str | None
    profile_image_url: str | None
    joined_at: object

    class Config:
        from_attributes = True