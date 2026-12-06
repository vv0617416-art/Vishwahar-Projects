from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db
from app.models.bill_of_material import BillOfMaterial
from app.models.product import Product
from app.models.raw_material import RawMaterial
from app.models.user import User
from app.schemas.bill_of_material import (
    BillOfMaterialCreate,
    BillOfMaterialResponse,
)


router = APIRouter(
    prefix="/bill-of-materials",
    tags=["Bill of Materials"],
)


def get_bom_or_404(
    bom_id: int,
    db: Session,
    current_user: User,
) -> BillOfMaterial:

    query = (
        db.query(BillOfMaterial)
        .join(
            Product,
            BillOfMaterial.product_id == Product.id,
        )
        .filter(
            BillOfMaterial.id == bom_id,
        )
    )

    if current_user.role != "super_admin":
        query = query.filter(
            Product.organization_id == current_user.organization_id
        )

    bom = query.first()

    if not bom:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bill of Material not found",
        )

    return bom


def validate_product_and_material(
    product_id: int,
    material_id: int,
    db: Session,
    current_user: User,
):

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    material = (
        db.query(RawMaterial)
        .filter(RawMaterial.id == material_id)
        .first()
    )

    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Raw material not found",
        )

    if product.organization_id != material.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Product and raw material must belong "
                "to the same organization"
            ),
        )

    if current_user.role != "super_admin":
        if product.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot manage another organization's BOM",
            )

    if not product.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create BOM for an inactive product",
        )

    if not material.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot use an inactive raw material",
        )

    return product, material




@router.post(
    "",
    response_model=BillOfMaterialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_bom(
    data: BillOfMaterialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "inventory_manager",
        )
    ),
):

    if data.required_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Required quantity must be greater than zero",
        )

    validate_product_and_material(
        data.product_id,
        data.material_id,
        db,
        current_user,
    )

    existing_bom = (
        db.query(BillOfMaterial)
        .filter(
            BillOfMaterial.product_id == data.product_id,
            BillOfMaterial.material_id == data.material_id,
        )
        .first()
    )

    if existing_bom:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This material already exists in the product BOM",
        )

    bom = BillOfMaterial(
        product_id=data.product_id,
        material_id=data.material_id,
        required_quantity=data.required_quantity,
    )

    db.add(bom)
    db.commit()
    db.refresh(bom)

    return bom




@router.get(
    "",
    response_model=list[BillOfMaterialResponse],
)
def get_all_boms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    query = (
        db.query(BillOfMaterial)
        .join(
            Product,
            BillOfMaterial.product_id == Product.id,
        )
    )

    if current_user.role != "super_admin":
        query = query.filter(
            Product.organization_id == current_user.organization_id
        )

    return query.all()




@router.get(
    "/{bom_id}",
    response_model=BillOfMaterialResponse,
)
def get_bom(
    bom_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_bom_or_404(
        bom_id,
        db,
        current_user,
    )




@router.put(
    "/{bom_id}",
    response_model=BillOfMaterialResponse,
)
def update_bom(
    bom_id: int,
    data: BillOfMaterialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "inventory_manager",
        )
    ),
):

    bom = get_bom_or_404(
        bom_id,
        db,
        current_user,
    )

    if data.required_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Required quantity must be greater than zero",
        )

    validate_product_and_material(
        data.product_id,
        data.material_id,
        db,
        current_user,
    )

    duplicate = (
        db.query(BillOfMaterial)
        .filter(
            BillOfMaterial.product_id == data.product_id,
            BillOfMaterial.material_id == data.material_id,
            BillOfMaterial.id != bom_id,
        )
        .first()
    )

    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This material already exists in the product BOM",
        )

    bom.product_id = data.product_id
    bom.material_id = data.material_id
    bom.required_quantity = data.required_quantity

    db.commit()
    db.refresh(bom)

    return bom




@router.delete(
    "/{bom_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_bom(
    bom_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "inventory_manager",
        )
    ),
):

    bom = get_bom_or_404(
        bom_id,
        db,
        current_user,
    )

    db.delete(bom)
    db.commit()

    return None