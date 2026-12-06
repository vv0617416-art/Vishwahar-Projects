from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.user import User, Cart, CartItem, MenuItem, UserRole
from app.schemas.schemas import CartItemAdd, CartOut, CartItemOut
from typing import List

router = APIRouter(prefix="/cart", tags=["Cart"])

def get_or_create_cart(user_id: int, db: Session) -> Cart:
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart

@router.get("", response_model=CartOut)
def get_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    cart = get_or_create_cart(current_user.id, db)
    items = db.query(CartItem).options(joinedload(CartItem.menu_item)).filter(CartItem.cart_id == cart.id).all()
    total = sum(i.menu_item.price * i.quantity for i in items if i.menu_item)
    return CartOut(id=cart.id, user_id=cart.user_id, items=items, total=total)

@router.post("/items", status_code=201)
def add_item(
    data: CartItemAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    menu_item = db.query(MenuItem).filter(MenuItem.id == data.menu_item_id).first()
    if not menu_item:
        raise HTTPException(404, "Menu item not found")
    if not menu_item.is_available:
        raise HTTPException(400, "Menu item is not available")
    
    cart = get_or_create_cart(current_user.id, db)
    
    # Check if already in cart
    existing = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.menu_item_id == data.menu_item_id
    ).first()
    
    if existing:
        existing.quantity += data.quantity
    else:
        item = CartItem(cart_id=cart.id, menu_item_id=data.menu_item_id, quantity=data.quantity)
        db.add(item)
    
    db.commit()
    return {"message": "Item added to cart"}

@router.put("/items/{item_id}")
def update_item(
    item_id: int,
    data: CartItemAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    cart = get_or_create_cart(current_user.id, db)
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(404, "Cart item not found")
    if data.quantity == 0:
        db.delete(item)
    else:
        item.quantity = data.quantity
    db.commit()
    return {"message": "Cart updated"}

@router.delete("/items/{item_id}", status_code=204)
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    cart = get_or_create_cart(current_user.id, db)
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(404, "Cart item not found")
    db.delete(item)
    db.commit()

@router.delete("", status_code=204)
def clear_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    cart = get_or_create_cart(current_user.id, db)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
