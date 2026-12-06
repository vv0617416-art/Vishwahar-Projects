from pydantic import BaseModel
from datetime import date

class RentalCreate(BaseModel):
    product_id: int
    rental_start_date: date
    rental_end_date: date