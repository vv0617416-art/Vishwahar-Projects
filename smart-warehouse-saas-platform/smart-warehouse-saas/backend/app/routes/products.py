from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    BackgroundTasks,
)
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.product import Product
from app.models.warehouse import Warehouse

from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
)

from app.core.dependencies import (
    admin_or_warehouse_manager,
    ensure_warehouse_access,
)

from app.services.barcode_service import (
    generate_barcode,
    generate_qrcode,
)
from fastapi.responses import FileResponse
import os

from app.services.email_service import (
    send_low_stock_email,
)

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)



@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == data.warehouse_id,
            Warehouse.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not warehouse:
        raise HTTPException(
            status_code=404,
            detail="Warehouse not found",
        )

    ensure_warehouse_access(
        data.warehouse_id,
        current_user,
    )

    existing_product = (
        db.query(Product)
        .filter(Product.sku == data.sku)
        .first()
    )

    if existing_product:
        raise HTTPException(
            status_code=400,
            detail="SKU already exists",
        )

    barcode_file = generate_barcode(data.sku)

    qr_code_file = generate_qrcode(data.sku)

    product = Product(
        organization_id=current_user.organization_id,
        warehouse_id=data.warehouse_id,
        name=data.name,
        sku=data.sku,
        barcode=barcode_file,
        qr_code=qr_code_file,
        description=data.description,
        price=data.price,
        stock_quantity=data.stock_quantity,
        minimum_stock=data.minimum_stock,
        image_url=data.image_url,
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product




@router.get(
    "",
    response_model=List[ProductResponse],
)
def get_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    query = db.query(Product).filter(
        Product.organization_id == current_user.organization_id
    )

    if current_user.role == "warehouse_manager":
        query = query.filter(
            Product.warehouse_id == current_user.warehouse_id
        )

    return query.all()




@router.get(
    "/low-stock",
    response_model=List[ProductResponse],
)
def get_low_stock_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    query = (
        db.query(Product)
        .filter(
            Product.organization_id == current_user.organization_id,
            Product.stock_quantity <= Product.minimum_stock,
        )
    )

    if current_user.role == "warehouse_manager":
        query = query.filter(
            Product.warehouse_id == current_user.warehouse_id
        )

    return query.all()




@router.get(
    "/{product_id}",
    response_model=ProductResponse,
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    ensure_warehouse_access(
        product.warehouse_id,
        current_user,
    )

    return product



@router.put(
    "/{product_id}",
    response_model=ProductResponse,
)
def update_product(
    product_id: int,
    data: ProductUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    ensure_warehouse_access(
        product.warehouse_id,
        current_user,
    )

    update_data = data.model_dump(exclude_unset=True)

    if "sku" in update_data:

        existing = (
            db.query(Product)
            .filter(
                Product.sku == update_data["sku"],
                Product.id != product.id,
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="SKU already exists",
            )

    if "warehouse_id" in update_data:

        warehouse = (
            db.query(Warehouse)
            .filter(
                Warehouse.id == update_data["warehouse_id"],
                Warehouse.organization_id == current_user.organization_id,
            )
            .first()
        )

        if not warehouse:
            raise HTTPException(
                status_code=404,
                detail="Warehouse not found",
            )

        ensure_warehouse_access(
            update_data["warehouse_id"],
            current_user,
        )

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    if product.stock_quantity <= 10:

        background_tasks.add_task(
            send_low_stock_email,
            current_user.email,
            product.name,
            product.stock_quantity,
        )

    return product




@router.delete(
    "/{product_id}",
    status_code=status.HTTP_200_OK,
)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    ensure_warehouse_access(
        product.warehouse_id,
        current_user,
    )

    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully"
    }




@router.get("/{product_id}/barcode")
def view_barcode(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    file_path = os.path.join(
        "static",
        "barcodes",
        product.barcode,
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Barcode image not found",
        )

    return FileResponse(file_path)




@router.get("/{product_id}/qrcode")
def view_qrcode(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    file_path = os.path.join(
        "static",
        "qrcodes",
        product.qr_code,
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="QR Code image not found",
        )

    return FileResponse(file_path)




@router.get("/{product_id}/barcode/download")
def download_barcode(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    file_path = os.path.join(
        "static",
        "barcodes",
        product.barcode,
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Barcode not found",
        )

    return FileResponse(
        path=file_path,
        media_type="image/png",
        filename=product.barcode,
    )




@router.get("/{product_id}/qrcode/download")
def download_qrcode(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    product = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    file_path = os.path.join(
        "static",
        "qrcodes",
        product.qr_code,
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="QR Code not found",
        )

    return FileResponse(
        path=file_path,
        media_type="image/png",
        filename=product.qr_code,
    )