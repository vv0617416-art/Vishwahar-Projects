
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import uuid

from fastapi import UploadFile, File
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.product import Product
from app.models.category import Category

from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)


router = APIRouter(
    prefix="/products",
    tags=["Product Management"]
)


# Create Product
@router.post("/", response_model=ProductResponse)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    category = db.query(Category).filter(
        Category.id == product_data.category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    new_product = Product(
        name=product_data.name,
        description=product_data.description,
        price=product_data.price,
        category_id=product_data.category_id,
        seller_id=current_user["id"]
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product


# Get Products with Search, Filter, Sorting and Pagination
@router.get("/", response_model=list[ProductResponse])
def get_products(
    search: str | None = None,
    category_id: int | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    sort_by: str = "id",
    sort_order: str = "desc",
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(Product).filter(
        Product.is_active == True
    )

    # Search by product name
    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%")
        )

    # Filter by category
    if category_id is not None:
        query = query.filter(
            Product.category_id == category_id
        )

    # Minimum price
    if min_price is not None:
        query = query.filter(
            Product.price >= min_price
        )

    # Maximum price
    if max_price is not None:
        query = query.filter(
            Product.price <= max_price
        )

    # Validate price range
    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=400,
                detail="Minimum price cannot exceed maximum price"
            )

    # Sorting
    if sort_by not in ["id", "price"]:
        raise HTTPException(
            status_code=400,
            detail="sort_by must be id or price"
        )

    if sort_order not in ["asc", "desc"]:
        raise HTTPException(
            status_code=400,
            detail="sort_order must be asc or desc"
        )

    sort_column = Product.price if sort_by == "price" else Product.id

    if sort_order == "asc":
        query = query.order_by(sort_column.asc())
    else:
        query = query.order_by(sort_column.desc())

    # Pagination
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Invalid pagination values"
        )

    products = query.offset(skip).limit(limit).all()

    return products


# Get Product By ID
@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


# Update Product
@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if (
        current_user["role"] == "Seller"
        and product.seller_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You can update only your own products"
        )

    update_data = product_data.model_dump(exclude_unset=True)

    if "category_id" in update_data:
        category = db.query(Category).filter(
            Category.id == update_data["category_id"]
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found"
            )

    for key, value in update_data.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)

    return product


# Delete Product
@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if (
        current_user["role"] == "Seller"
        and product.seller_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You can delete only your own products"
        )

    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully"
    }
# Upload Product Image
@router.post("/{product_id}/image")
def upload_product_image(
    product_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if (
        current_user["role"] == "Seller"
        and product.seller_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You can upload images only for your own products"
        )

    allowed_extensions = [".jpg", ".jpeg", ".png", ".webp"]

    file_extension = os.path.splitext(image.filename)[1].lower()

    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed"
        )

    filename = f"{uuid.uuid4()}{file_extension}"

    os.makedirs("uploads", exist_ok=True)

    file_path = os.path.join("uploads", filename)

    try:
        with open(file_path, "wb") as file:
            file.write(image.file.read())

        product.image_url = f"/uploads/{filename}"

        db.commit()
        db.refresh(product)

        return {
            "message": "Product image uploaded successfully",
            "image_url": product.image_url
        }

    except Exception:
        db.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=500,
            detail="Image upload failed"
        )

    finally:
        image.file.close()