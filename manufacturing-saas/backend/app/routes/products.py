from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db
from app.models.product import Product
from app.models.user import User
from app.schemas.product import (
    ProductCreate,
    ProductResponse,
    ProductUpdate,
)


router = APIRouter(
    prefix="/products",
    tags=["Products"],
)




@router.get(
    "",
    response_model=list[ProductResponse],
)
def get_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Product)

    # Super Admin can see products from all organizations
    if current_user.role == "super_admin":
        return query.all()

    # Other users can see only their organization's products
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    return query.filter(
        Product.organization_id == current_user.organization_id
    ).all()




@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin", "production_manager")
    ),
):
    

    if current_user.role == "super_admin":
        # Super Admin has no organization_id.
        # ProductCreate must contain organization_id for Super Admin.
        organization_id = getattr(data, "organization_id", None)

        if organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="organization_id is required for super_admin",
            )

    else:
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        organization_id = current_user.organization_id



    existing_product = db.query(Product).filter(
        Product.organization_id == organization_id,
        Product.sku == data.sku,
    ).first()

    if existing_product:
        raise HTTPException(
            status_code=400,
            detail="Product SKU already exists",
        )

 

    product = Product(
        organization_id=organization_id,
        name=data.name,
        sku=data.sku,
        description=data.description,
        unit=data.unit,
        standard_cost=data.standard_cost,
        is_active=True,
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product





@router.put(
    "/{product_id}",
    response_model=ProductResponse,
)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin", "production_manager")
    ),
):


    query = db.query(Product).filter(
        Product.id == product_id
    )

    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Product.organization_id == current_user.organization_id
        )

    product = query.first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )


    update_data = data.model_dump(exclude_unset=True)



    new_sku = update_data.get("sku")

    if new_sku is not None:

        existing_product = db.query(Product).filter(
            Product.organization_id == product.organization_id,
            Product.sku == new_sku,
            Product.id != product_id,
        ).first()

        if existing_product:
            raise HTTPException(
                status_code=400,
                detail="Product SKU already exists",
            )

   

    for field, value in update_data.items():

        # Don't allow organization_id to be changed accidentally
        if field == "organization_id":
            continue

        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product



@router.get(
    "/{product_id}",
    response_model=ProductResponse,
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Product).filter(
        Product.id == product_id
    )

    # Super Admin can view any organization's product
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Product.organization_id == current_user.organization_id
        )

    product = query.first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    return product




@router.delete(
    "/{product_id}",
    response_model=ProductResponse,
)
def deactivate_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin", "production_manager")
    ),
):
    query = db.query(Product).filter(
        Product.id == product_id
    )

    # Super Admin can deactivate any organization's product
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Product.organization_id == current_user.organization_id
        )

    product = query.first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    # Soft delete
    product.is_active = False

    db.commit()
    db.refresh(product)

    return product