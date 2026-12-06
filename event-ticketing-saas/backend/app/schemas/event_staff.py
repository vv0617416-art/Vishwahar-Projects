from pydantic import BaseModel


class EventStaffCreate(BaseModel):
    organization_id: int
    event_id: int
    user_id: int
    designation: str


class EventStaffUpdate(BaseModel):
    organization_id: int
    event_id: int
    user_id: int
    designation: str


class EventStaffResponse(BaseModel):
    id: int
    organization_id: int
    event_id: int
    user_id: int
    designation: str

    class Config:
        from_attributes = True