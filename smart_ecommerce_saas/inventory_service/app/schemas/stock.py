from pydantic import BaseModel, Field


class StockReservation(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class StockRelease(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)