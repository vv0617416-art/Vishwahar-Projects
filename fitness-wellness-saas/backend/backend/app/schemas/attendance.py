from pydantic import BaseModel


class AttendanceCreate(BaseModel):
    member_id: int
    class_id: int
    check_in_method: str


class AttendanceResponse(BaseModel):
    id: int
    member_id: int
    class_id: int
    check_in_time: object
    check_in_method: str

    class Config:
        from_attributes = True