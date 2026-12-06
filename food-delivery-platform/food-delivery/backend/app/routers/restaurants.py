from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.user import User, Restaurant, MenuItem, UserRole
from app.schemas.schemas import (
    RestaurantCreate, RestaurantUpdate, RestaurantOut,
    MenuItemCreate, MenuItemUpdate, MenuItemOut
)

router = APIRouter(prefix="/restaurants", tags=["Restaurants"])

# ─── Public ───────────────────────────────────────────────────────────────────
@router.get("", response_model=List[RestaurantOut])
def list_restaurants(db: Session = Depends(get_db)):
    return db.query(Restaurant).filter(Restaurant.is_active == True).all()

@router.get("/{restaurant_id}", response_model=RestaurantOut)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not r:
        raise HTTPException(404, "Restaurant not found")
    return r

@router.get("/{restaurant_id}/menu", response_model=List[MenuItemOut])
def get_menu(restaurant_id: int, db: Session = Depends(get_db)):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not r:
        raise HTTPException(404, "Restaurant not found")
    return db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id, MenuItem.is_available == True).all()

# ─── Owner ────────────────────────────────────────────────────────────────────
@router.post("", response_model=RestaurantOut, status_code=201)
def create_restaurant(
    data: RestaurantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    r = Restaurant(**data.model_dump(), owner_id=current_user.id)
    db.add(r)
    db.commit()
    db.refresh(r)
    return r

@router.put("/{restaurant_id}", response_model=RestaurantOut)
def update_restaurant(
    restaurant_id: int,
    data: RestaurantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not r:
        raise HTTPException(404, "Restaurant not found")
    if r.owner_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(403, "Not authorized")
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(r, k, v)
    db.commit()
    db.refresh(r)
    return r

@router.get("/my/restaurants", response_model=List[RestaurantOut])
def my_restaurants(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    return db.query(Restaurant).filter(Restaurant.owner_id == current_user.id).all()

# ─── Menu Management ──────────────────────────────────────────────────────────
@router.post("/{restaurant_id}/menu", response_model=MenuItemOut, status_code=201)
def add_menu_item(
    restaurant_id: int,
    data: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not r:
        raise HTTPException(404, "Restaurant not found")
    if r.owner_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(403, "Not authorized")
    item = MenuItem(**data.model_dump(), restaurant_id=restaurant_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{restaurant_id}/menu/{item_id}", response_model=MenuItemOut)
def update_menu_item(
    restaurant_id: int,
    item_id: int,
    data: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not r or (r.owner_id != current_user.id and current_user.role != UserRole.admin):
        raise HTTPException(403, "Not authorized")
    item = db.query(MenuItem).filter(MenuItem.id == item_id, MenuItem.restaurant_id == restaurant_id).first()
    if not item:
        raise HTTPException(404, "Menu item not found")
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{restaurant_id}/menu/{item_id}", status_code=204)
def delete_menu_item(
    restaurant_id: int,
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    r = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not r or (r.owner_id != current_user.id and current_user.role != UserRole.admin):
        raise HTTPException(403, "Not authorized")
    item = db.query(MenuItem).filter(MenuItem.id == item_id, MenuItem.restaurant_id == restaurant_id).first()
    if not item:
        raise HTTPException(404, "Menu item not found")
    db.delete(item)
    db.commit()
