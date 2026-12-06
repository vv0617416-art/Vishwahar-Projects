from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate
from app.core.dependencies import admin_required
from fastapi import UploadFile, File
import shutil
import os
from fastapi import Query

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

@router.get("/")
def get_products(
    db: Session = Depends(get_db)
):
    return db.query(Product).all()


@router.get("/{product_id}")
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    return db.query(Product).filter(
        Product.id == product_id
    ).first()


@router.post("/")
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):
    product = Product(**data.dict())

    db.add(product)
    db.commit()
    db.refresh(product)
    product = Product(
    name=data.name,
    description=data.description,
    rental_price=data.rental_price,
    quantity_available=data.quantity_available,
    image_url=data.image_url
)

    return product

from fastapi import HTTPException

@router.put("/{product_id}")
def update_product(
    product_id: int,
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.name = data.name
    product.category = data.category
    product.description = data.description
    product.rental_price = data.rental_price
    product.quantity_available = data.quantity_available
    product.image_url = data.image_url

    db.commit()
    db.refresh(product)

    return product

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully"
    }
    
@router.post("/upload-image")
def upload_product_image(
    file: UploadFile = File(...)
):

    upload_dir = "uploads/products"

    os.makedirs(
        upload_dir,
        exist_ok=True
    )

    file_path = os.path.join(
        upload_dir,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "filename": file.filename,
        "image_url": f"/uploads/products/{file.filename}"
    }
@router.get("/")
def get_products(
    search: str = Query(None),
    min_price: float = Query(None),
    max_price: float = Query(None),
    sort: str = Query(None),
    skip: int = Query(0),
    limit: int = Query(10),
    db: Session = Depends(get_db)
):

    query = db.query(Product)

    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%")
        )

    if min_price is not None:
        query = query.filter(
            Product.rental_price >= min_price
        )

    if max_price is not None:
        query = query.filter(
            Product.rental_price <= max_price
        )

    if sort == "price_asc":
        query = query.order_by(
            Product.rental_price.asc()
        )

    elif sort == "price_desc":
        query = query.order_by(
            Product.rental_price.desc()
        )

    elif sort == "newest":
        query = query.order_by(
            Product.id.desc()
        )

    return query.offset(skip).limit(limit).all()