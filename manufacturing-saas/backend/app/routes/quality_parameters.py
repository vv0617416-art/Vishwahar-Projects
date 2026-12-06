from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.product import Product
from app.models.quality_parameter import QualityParameter
from app.models.user import User

from app.schemas.quality_parameter import (
    QualityParameterCreate,
    QualityParameterResponse,
)


router = APIRouter(
    prefix="/quality-parameters",
    tags=["Quality Parameters"],
)




@router.post(
    "",
    response_model=QualityParameterResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_quality_parameter(
    data: QualityParameterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "quality_manager",
        )
    ),
):
    

    product_query = (
        db.query(Product)
        .filter(
            Product.id == data.product_id,
            Product.is_active.is_(True),
        )
    )

  
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        product_query = product_query.filter(
            Product.organization_id
            == current_user.organization_id
        )

    product = product_query.first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )


    if data.minimum_value > data.maximum_value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum value cannot exceed maximum value",
        )

 

    parameter = QualityParameter(
        product_id=data.product_id,
        parameter_name=data.parameter_name,
        minimum_value=data.minimum_value,
        maximum_value=data.maximum_value,
        unit=data.unit,
        is_required=data.is_required,
    )

    db.add(parameter)
    db.commit()
    db.refresh(parameter)

    return parameter




@router.get(
    "",
    response_model=list[QualityParameterResponse],
)
def list_quality_parameters(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "quality_manager",
            "production_manager",
        )
    ),
):
    

    product_query = (
        db.query(Product)
        .filter(
            Product.id == product_id,
            Product.is_active.is_(True),
        )
    )

    
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        product_query = product_query.filter(
            Product.organization_id
            == current_user.organization_id
        )

    product = product_query.first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )



    return (
        db.query(QualityParameter)
        .filter(
            QualityParameter.product_id
            == product_id
        )
        .all()
    )