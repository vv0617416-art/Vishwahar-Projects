from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db
from app.models.inventory_transaction import InventoryTransaction
from app.models.raw_material import RawMaterial
from app.models.user import User
from app.schemas.raw_material import (
    RawMaterialCreate,
    RawMaterialUpdate,
    RawMaterialResponse,
    StockReceiveRequest,
)


router = APIRouter(
    prefix="/materials",
    tags=["Raw Materials"],
)




def is_super_admin(current_user: User) -> bool:
    return current_user.role == "super_admin"




def get_material_or_404(
    material_id: int,
    db: Session,
    current_user: User,
) -> RawMaterial:

    query = db.query(RawMaterial).filter(
        RawMaterial.id == material_id
    )

  

    if is_super_admin(current_user):
        material = query.first()

 

    else:

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        material = query.filter(
            RawMaterial.organization_id
            == current_user.organization_id
        ).first()



    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Raw material not found",
        )

    return material




@router.get(
    "",
    response_model=list[RawMaterialResponse],
)
def get_materials(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):



    if is_super_admin(current_user):

        return (
            db.query(RawMaterial)
            .all()
        )

    

    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to an organization",
        )

    materials = (
        db.query(RawMaterial)
        .filter(
            RawMaterial.organization_id
            == current_user.organization_id
        )
        .all()
    )

    return materials




@router.get(
    "/{material_id}",
    response_model=RawMaterialResponse,
)
def get_material(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_material_or_404(
        material_id=material_id,
        db=db,
        current_user=current_user,
    )




@router.post(
    "",
    response_model=RawMaterialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_material(
    data: RawMaterialCreate,
    organization_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "inventory_manager",
            "production_manager",
        )
    ),
):



    if is_super_admin(current_user):

        if organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Super Admin must provide organization_id",
            )

        target_organization_id = organization_id

    else:

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User must be assigned to an organization",
            )

        target_organization_id = current_user.organization_id

  

    if data.minimum_stock < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum stock cannot be negative",
        )

    if data.current_stock < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current stock cannot be negative",
        )

    if data.cost_per_unit < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cost per unit cannot be negative",
        )



    existing_material = (
        db.query(RawMaterial)
        .filter(
            RawMaterial.organization_id
            == target_organization_id,
            RawMaterial.material_code
            == data.material_code,
        )
        .first()
    )

    if existing_material:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Material code already exists",
        )

   

    material = RawMaterial(
        organization_id=target_organization_id,
        name=data.name,
        material_code=data.material_code,
        unit=data.unit,
        minimum_stock=data.minimum_stock,
        current_stock=data.current_stock,
        cost_per_unit=data.cost_per_unit,
        is_active=True,
    )

    db.add(material)
    db.commit()
    db.refresh(material)

    return material




@router.put(
    "/{material_id}",
    response_model=RawMaterialResponse,
)
def update_material(
    material_id: int,
    data: RawMaterialUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "inventory_manager",
            "production_manager",
        )
    ),
):

    material = get_material_or_404(
        material_id=material_id,
        db=db,
        current_user=current_user,
    )

    update_data = data.model_dump(
        exclude_unset=True
    )

  

    if (
        "minimum_stock" in update_data
        and update_data["minimum_stock"] is not None
        and update_data["minimum_stock"] < 0
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum stock cannot be negative",
        )

    

    if (
        "cost_per_unit" in update_data
        and update_data["cost_per_unit"] is not None
        and update_data["cost_per_unit"] < 0
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cost per unit cannot be negative",
        )


    if "material_code" in update_data:

        new_code = update_data["material_code"]

        if new_code is not None:

            existing_material = (
                db.query(RawMaterial)
                .filter(
                    RawMaterial.organization_id
                    == material.organization_id,
                    RawMaterial.material_code
                    == new_code,
                    RawMaterial.id != material_id,
                )
                .first()
            )

            if existing_material:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Material code already exists",
                )

   

    for field, value in update_data.items():
        setattr(material, field, value)

    db.commit()
    db.refresh(material)

    return material




@router.delete(
    "/{material_id}",
    status_code=status.HTTP_200_OK,
)
def delete_material(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "inventory_manager",
            "production_manager",
        )
    ),
):

    material = get_material_or_404(
        material_id=material_id,
        db=db,
        current_user=current_user,
    )

    material.is_active = False

    db.commit()

    return {
        "message": "Raw material deactivated successfully",
        "material_id": material.id,
    }




@router.post(
    "/{material_id}/receive",
    response_model=RawMaterialResponse,
)
def receive_material(
    material_id: int,
    data: StockReceiveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "inventory_manager",
            "production_manager",
        )
    ),
):

   

    if data.quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Receive quantity must be greater than zero",
        )



    material = get_material_or_404(
        material_id=material_id,
        db=db,
        current_user=current_user,
    )

    

    if not material.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot receive stock for an inactive material",
        )

  

    material.current_stock += Decimal(
        str(data.quantity)
    )

   

    transaction = InventoryTransaction(
        material_id=material.id,
        transaction_type="RECEIPT",
        quantity=data.quantity,
        reference_type="MATERIAL_RECEIPT",
        reference_id=material.id,
        created_by=current_user.id,
    )

    db.add(transaction)

    db.commit()
    db.refresh(material)

    return material