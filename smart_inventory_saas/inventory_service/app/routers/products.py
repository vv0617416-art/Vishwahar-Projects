
import os
import logging
import secrets

import httpx
from dotenv import load_dotenv
from jose import JWTError, jwt
from fastapi import (
    APIRouter,
    Depends,
    Header,
    HTTPException,
    Query,
    status,
)
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.dependencies import (
    SECRET_KEY,
    ALGORITHM,
    get_current_user,
    require_admin,
)
from app.db.database import get_db
from app.models.product import Product
from app.models.stock_movement import StockMovement
from app.schemas.product import (
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    StockAdjustment,
)

# Load environment variables
load_dotenv()

router = APIRouter(prefix="/products", tags=["Inventory"])
logger = logging.getLogger(__name__)


async def send_low_stock_notification(product: Product) -> None:
    notification_url = os.getenv(
        "NOTIFICATION_SERVICE_URL",
        "http://127.0.0.1:8004",
    ).rstrip("/")

    alert_email = os.getenv("LOW_STOCK_ALERT_EMAIL")

    payload = {
        "user_id": None,
        "notification_type": "low_stock",
        "title": "Low Stock Alert",
        "message": (
            f"{product.name} (SKU: {product.sku}) has only "
            f"{product.available_stock} units remaining. "
            f"Reorder threshold: {product.reorder_threshold}."
        ),
        "reference_id": product.id,
        "to_email": alert_email,
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{notification_url}/notifications/",
                json=payload,
            )
            response.raise_for_status()

        logger.info(
            "Low-stock notification created for product %s",
            product.id,
        )

    except Exception:
        logger.exception(
            "Failed to send low-stock notification for product %s",
            product.id,
        )


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    admin: dict = Depends(require_admin),
):
    if db.scalar(select(Product.id).where(Product.sku == data.sku)):
        raise HTTPException(409, "SKU already exists")

    product = Product(**data.model_dump())

    try:
        db.add(product)
        db.flush()

        if product.available_stock > 0:
            db.add(
                StockMovement(
                    product_id=product.id,
                    quantity_change=product.available_stock,
                    reason="Initial stock",
                )
            )

        db.commit()
        db.refresh(product)
        return product

    except Exception:
        db.rollback()
        raise


@router.get("", response_model=list[ProductResponse])
def list_products(
    search: str | None = None,
    category: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    stmt = select(Product).where(Product.is_deleted.is_(False))

    if search:
        stmt = stmt.where(
            Product.name.ilike(f"%{search}%")
            | Product.sku.ilike(f"%{search}%")
        )

    if category:
        stmt = stmt.where(Product.category == category)

    stmt = (
        stmt.order_by(Product.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    return list(db.scalars(stmt).all())


@router.get("/low-stock", response_model=list[ProductResponse])
def low_stock_products(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    stmt = select(Product).where(
        Product.is_deleted.is_(False),
        Product.available_stock <= Product.reorder_threshold,
    )
    return list(db.scalars(stmt).all())


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    product = db.get(Product, product_id)

    if not product or product.is_deleted:
        raise HTTPException(404, "Product not found")

    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    admin: dict = Depends(require_admin),
):
    product = db.get(Product, product_id)

    if not product or product.is_deleted:
        raise HTTPException(404, "Product not found")

    changes = data.model_dump(exclude_unset=True)

    for field, value in changes.items():
        if value is not None:
            setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin: dict = Depends(require_admin),
):
    product = db.get(Product, product_id)

    if not product or product.is_deleted:
        raise HTTPException(404, "Product not found")

    product.is_deleted = True
    db.commit()

    return {"message": "Product soft-deleted successfully"}


@router.post("/{product_id}/stock")
async def adjust_stock(
    product_id: int,
    data: StockAdjustment,
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
    x_internal_service_token: str | None = Header(
        default=None,
        alias="X-Internal-Service-Token",
    ),
):
    # Allow Admin JWT OR the internal Order Service token.
    admin_authorized = False

    if authorization and authorization.startswith("Bearer "):
        raw_token = authorization.removeprefix("Bearer ").strip()

        try:
            payload = jwt.decode(
                raw_token,
                SECRET_KEY,
                algorithms=[ALGORITHM],
            )
            admin_authorized = payload.get("role") == "Admin"
        except (JWTError, ValueError, TypeError):
            admin_authorized = False

    expected_token = os.getenv("INTERNAL_SERVICE_TOKEN", "")
    internal_authorized = bool(
        expected_token
        and x_internal_service_token
        and secrets.compare_digest(
            x_internal_service_token,
            expected_token,
        )
    )

    if not admin_authorized and not internal_authorized:
        raise HTTPException(
            status_code=403,
            detail="Admin access or valid internal service token required",
        )

    if data.quantity_change == 0:
        raise HTTPException(
            status_code=422,
            detail="Quantity change cannot be zero",
        )

    try:
        stmt = (
            update(Product)
            .where(
                Product.id == product_id,
                Product.is_deleted.is_(False),
            )
            .where(
                Product.available_stock + data.quantity_change >= 0
            )
            .values(
                available_stock=(
                    Product.available_stock + data.quantity_change
                )
            )
        )

        result = db.execute(stmt)

        if result.rowcount == 0:
            exists = db.scalar(
                select(Product.id).where(
                    Product.id == product_id,
                    Product.is_deleted.is_(False),
                )
            )

            if not exists:
                raise HTTPException(404, "Product not found")

            raise HTTPException(409, "Insufficient stock")

        db.add(
            StockMovement(
                product_id=product_id,
                quantity_change=data.quantity_change,
                reason=data.reason,
            )
        )

        db.commit()
        db.expire_all()

        product = db.get(Product, product_id)

        if product.available_stock <= product.reorder_threshold:
            await send_low_stock_notification(product)

        return {
            "message": "Stock adjusted successfully",
            "product_id": product_id,
            "available_stock": product.available_stock,
            "low_stock": (
                product.available_stock <= product.reorder_threshold
            ),
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        logger.exception(
            "Stock adjustment failed for product %s",
            product_id,
        )
        raise
