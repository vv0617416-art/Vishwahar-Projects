from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db

from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.branch import Branch
from app.models.menu_category import MenuCategory
from app.models.menu_item import MenuItem

from app.schemas.menu import (
    MenuCategoryCreate,
    MenuItemCreate
)

router = APIRouter(
    prefix="/menu",
    tags=["Menu"]
)



@router.post("/category/create")
def create_category(
    category: MenuCategoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["branch_manager"]
    )

    branch = db.query(Branch).filter(
        Branch.id == category.branch_id
    ).first()

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found"
        )

    new_category = MenuCategory(
        branch_id=category.branch_id,
        name=category.name
    )

    db.add(new_category)
    db.commit()
    db.refresh(new_category)

    return {
        "message": "Category created successfully",
        "data": new_category
    }


@router.get("/category/all")
def get_all_categories(
    db: Session = Depends(get_db)
):

    return db.query(
        MenuCategory
    ).all()


@router.get("/category/{category_id}")
def get_category(
    category_id: int,
    db: Session = Depends(get_db)
):

    category = db.query(
        MenuCategory
    ).filter(
        MenuCategory.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category



@router.post("/item/create")
def create_menu_item(
    item: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["branch_manager"]
    )

    category = db.query(
        MenuCategory
    ).filter(
        MenuCategory.id == item.category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    new_item = MenuItem(
        category_id=item.category_id,
        name=item.name,
        description=item.description,
        price=item.price,
        image_url=item.image_url,
        is_available=True
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "message": "Menu item created successfully",
        "data": new_item
    }


@router.get("/item/all")
def get_all_menu_items(
    db: Session = Depends(get_db)
):

    return db.query(
        MenuItem
    ).all()


@router.get("/item/{item_id}")
def get_menu_item(
    item_id: int,
    db: Session = Depends(get_db)
):

    item = db.query(
        MenuItem
    ).filter(
        MenuItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    return item


@router.put("/item/{item_id}/availability")
def update_availability(
    item_id: int,
    is_available: bool,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["branch_manager"]
    )

    item = db.query(
        MenuItem
    ).filter(
        MenuItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    item.is_available = is_available

    db.commit()
    db.refresh(item)

    return {
        "message": "Availability updated",
        "data": item
    }


@router.delete("/item/{item_id}")
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["branch_manager"]
    )

    item = db.query(
        MenuItem
    ).filter(
        MenuItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Menu item deleted successfully"
    }