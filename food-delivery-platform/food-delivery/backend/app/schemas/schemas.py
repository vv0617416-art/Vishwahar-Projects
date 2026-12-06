from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime
from app.models.user import UserRole, OrderStatus, PaymentStatus

# ─── Auth ────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: UserRole = UserRole.customer

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# ─── Restaurant ───────────────────────────────────────────────────────────────
class RestaurantCreate(BaseModel):
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    cuisine_type: Optional[str] = None

class RestaurantUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    cuisine_type: Optional[str] = None
    is_active: Optional[bool] = None

class RestaurantOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    address: Optional[str]
    cuisine_type: Optional[str]
    owner_id: int
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ─── Menu Item ────────────────────────────────────────────────────────────────
class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category: Optional[str] = None
    is_available: bool = True

    @field_validator("price")
    @classmethod
    def price_positive(cls, v):
        if v <= 0:
            raise ValueError("Price must be positive")
        return v

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    is_available: Optional[bool] = None

class MenuItemOut(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: Optional[str]
    price: float
    category: Optional[str]
    is_available: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ─── Cart ─────────────────────────────────────────────────────────────────────
class CartItemAdd(BaseModel):
    menu_item_id: int
    quantity: int = 1

    @field_validator("quantity")
    @classmethod
    def qty_positive(cls, v):
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v

class CartItemOut(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    menu_item: MenuItemOut
    class Config:
        from_attributes = True

class CartOut(BaseModel):
    id: int
    user_id: int
    items: List[CartItemOut]
    total: float = 0.0
    class Config:
        from_attributes = True

# ─── Order ────────────────────────────────────────────────────────────────────
class OrderItemOut(BaseModel):
    id: int
    menu_item_id: int
    item_name: str
    quantity: int
    price: float
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    delivery_address: Optional[str] = None
    notes: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: OrderStatus

class PaymentOut(BaseModel):
    id: int
    stripe_payment_intent_id: str
    client_secret: Optional[str]
    status: str
    amount: float
    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    user_id: int
    restaurant_id: int
    total_amount: float
    status: OrderStatus
    payment_status: PaymentStatus
    delivery_address: Optional[str]
    notes: Optional[str]
    created_at: datetime
    items: List[OrderItemOut] = []
    payment: Optional[PaymentOut] = None
    class Config:
        from_attributes = True

class CreatePaymentIntent(BaseModel):
    order_id: int

class PaymentIntentOut(BaseModel):
    client_secret: str
    payment_intent_id: str
    amount: float

class ConfirmPayment(BaseModel):
    payment_intent_id: str
