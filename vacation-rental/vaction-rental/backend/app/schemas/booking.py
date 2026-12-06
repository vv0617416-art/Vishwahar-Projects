from pydantic import BaseModel
from datetime import date
from typing import Optional

class BookingCreate(BaseModel):
    property_id: int
    check_in_date: date
    check_out_date: date
    guest_count: Optional[int] = 1
