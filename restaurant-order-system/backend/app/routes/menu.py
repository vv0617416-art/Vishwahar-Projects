from math import ceil

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models.menu import Category, MenuItem
from app.models.user import User
from app.schemas.menu import (
    CategoryCreate,
    CategoryResponse,
    MenuItemCreate,
    MenuItemResponse,
    MenuItemUpdate,
    MenuListResponse,
)
from app.services.cloudinary_service import upload_image


router = APIRouter(
    prefix="/menu",
    tags=["Menu"],
)




@router.post(
    "/categories",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    existing_category = (
        db.query(Category)
        .filter(Category.name == category_data.name)
        .first()
    )

    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category already exists",
        )

    category = Category(
        name=category_data.name
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category



@router.get(
    "",
    response_model=MenuListResponse,
)
def get_menu_items(
    page: int = Query(
        1,
        ge=1,
    ),
    limit: int = Query(
        10,
        ge=1,
        le=100,
    ),
    search: str | None = None,
    category: str | None = None,
    min_price: float | None = Query(
        None,
        ge=0,
    ),
    max_price: float | None = Query(
        None,
        ge=0,
    ),
    is_available: bool | None = None,
    db: Session = Depends(get_db),
):
    query = (
        db.query(MenuItem)
        .join(Category)
    )

    # Search by food name
    if search:
        query = query.filter(
            MenuItem.name.ilike(
                f"%{search}%"
            )
        )

    # Filter by category name
    if category:
        query = query.filter(
            Category.name.ilike(
                category
            )
        )

    # Minimum price
    if min_price is not None:
        query = query.filter(
            MenuItem.price >= min_price
        )

    # Maximum price
    if max_price is not None:
        query = query.filter(
            MenuItem.price <= max_price
        )

    # Availability filter
    if is_available is not None:
        query = query.filter(
            MenuItem.is_available == is_available
        )

    # Validate price range
    if (
        min_price is not None
        and max_price is not None
        and min_price > max_price
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="min_price cannot be greater than max_price",
        )

    # Total items
    total = query.count()

    # Total pages
    total_pages = (
        ceil(total / limit)
        if total > 0
        else 0
    )

    # Pagination offset
    offset = (page - 1) * limit

    # Get items
    items = (
        query
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "items": items,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
    }



@router.post(
    "",
    response_model=MenuItemResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_menu_item(
    menu_data: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    # Check category
    category = (
        db.query(Category)
        .filter(
            Category.id == menu_data.category_id
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    # Check price
    if menu_data.price < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Price cannot be negative",
        )

    menu_item = MenuItem(
        name=menu_data.name,
        description=menu_data.description,
        category_id=menu_data.category_id,
        price=menu_data.price,
        image_url=menu_data.image_url,
        is_available=menu_data.is_available,
    )

    db.add(menu_item)
    db.commit()
    db.refresh(menu_item)

    return menu_item




@router.post(
    "/{menu_item_id}/image",
)
async def upload_menu_image(
    menu_item_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    # Check menu item
    menu_item = (
        db.query(MenuItem)
        .filter(
            MenuItem.id == menu_item_id
        )
        .first()
    )

    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    # Read uploaded file
    file_data = await file.read()

    # Upload image to Cloudinary
    image_url = upload_image(
        file_data
    )

    # Save Cloudinary URL
    menu_item.image_url = image_url

    db.commit()
    db.refresh(menu_item)

    return {
        "message": "Menu image uploaded successfully",
        "menu_item_id": menu_item.id,
        "image_url": menu_item.image_url,
    }



@router.get(
    "/{menu_id}",
    response_model=MenuItemResponse,
)
def get_menu_item(
    menu_id: int,
    db: Session = Depends(get_db),
):
    menu_item = (
        db.query(MenuItem)
        .filter(
            MenuItem.id == menu_id
        )
        .first()
    )

    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    return menu_item



@router.put(
    "/{menu_id}",
    response_model=MenuItemResponse,
)
def update_menu_item(
    menu_id: int,
    menu_data: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    menu_item = (
        db.query(MenuItem)
        .filter(
            MenuItem.id == menu_id
        )
        .first()
    )

    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    # Check category if category_id is updated
    if menu_data.category_id is not None:

        category = (
            db.query(Category)
            .filter(
                Category.id == menu_data.category_id
            )
            .first()
        )

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )

    # Check price
    if (
        menu_data.price is not None
        and menu_data.price < 0
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Price cannot be negative",
        )

    update_data = menu_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(
            menu_item,
            field,
            value,
        )

    db.commit()
    db.refresh(menu_item)

    return menu_item



@router.delete(
    "/{menu_id}",
    status_code=status.HTTP_200_OK,
)
def delete_menu_item(
    menu_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    menu_item = (
        db.query(MenuItem)
        .filter(
            MenuItem.id == menu_id
        )
        .first()
    )

    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    db.delete(menu_item)
    db.commit()

    return {
        "message": "Menu item deleted successfully"
    }