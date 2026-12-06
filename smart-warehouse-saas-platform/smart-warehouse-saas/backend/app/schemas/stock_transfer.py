from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field




class StockTransferCreate(BaseModel):
    from_warehouse: int
    to_warehouse: int
    product_id: int

    quantity: int = Field(
        gt=0
    )




class StockTransferUpdate(BaseModel):
    from_warehouse: int | None = None

    to_warehouse: int | None = None

    product_id: int | None = None

    quantity: int | None = Field(
        default=None,
        gt=0
    )

    status: str | None = Field(
        default=None,
        pattern="^(Requested|Approved|Dispatched|Received|Cancelled)$"
    )




class StockTransferApprove(BaseModel):
    status: str = Field(
        pattern="^(Approved)$"
    )



class StockTransferDispatch(BaseModel):
    status: str = Field(
        pattern="^(Dispatched)$"
    )




class StockTransferReceive(BaseModel):
    status: str = Field(
        pattern="^(Received)$"
    )




class StockTransferResponse(BaseModel):
    id: int
    organization_id: int

    from_warehouse: int
    to_warehouse: int

    product_id: int
    quantity: int

    status: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)