from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.organization import Organization
from app.models.user import User

from app.schemas.organization import OrganizationCreate

from app.core.deps import (
    get_current_user,
    require_role
)

from app.core.security import hash_password


router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"]
)




@router.get("/my-organization")
def get_my_organization(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        current_user.organization_id
    ).first()

    if not organization:

        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    return {
        "id": organization.id,
        "name": organization.name,
        "subscription_plan":
            organization.subscription_plan
    }



@router.post("/")
def create_organization(
    data: OrganizationCreate,
    current_user: User = Depends(
        require_role("super_admin")
    ),
    db: Session = Depends(get_db)
):



    existing_organization = db.query(
        Organization
    ).filter(
        Organization.name ==
        data.organization_name
    ).first()

    if existing_organization:

        raise HTTPException(
            status_code=400,
            detail="Organization name already exists"
        )




    existing_user = db.query(
        User
    ).filter(
        User.email ==
        data.admin_email
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Admin email already registered"
        )



    organization = Organization(

        name=data.organization_name,

        subscription_plan=
            data.subscription_plan

    )

    db.add(organization)

    db.commit()

    db.refresh(organization)




    admin_user = User(

        organization_id=
            organization.id,

        full_name=
            data.admin_full_name,

        email=
            data.admin_email,

        hashed_password=
            hash_password(
                data.admin_password
            ),

        role=
            "organization_admin",

        is_active=True

    )

    db.add(admin_user)

    db.commit()

    db.refresh(admin_user)




    return {

        "message":
            "Organization and admin created successfully",

        "organization": {

            "id":
                organization.id,

            "name":
                organization.name,

            "subscription_plan":
                organization.subscription_plan,

            "stripe_customer_id":
                organization.stripe_customer_id,

            "created_at":
                organization.created_at

        },

        "admin": {

            "id":
                admin_user.id,

            "full_name":
                admin_user.full_name,

            "email":
                admin_user.email,

            "role":
                admin_user.role,

            "organization_id":
                admin_user.organization_id

        }

    }




@router.get("/")
def get_all_organizations(
    current_user: User = Depends(
        require_role("super_admin")
    ),
    db: Session = Depends(get_db)
):

    organizations = db.query(
        Organization
    ).all()

    result = []

    for organization in organizations:

        user_count = db.query(
            User
        ).filter(
            User.organization_id ==
            organization.id
        ).count()

        result.append({

            "id":
                organization.id,

            "name":
                organization.name,

            "subscription_plan":
                organization.subscription_plan,

            "user_count":
                user_count,

            "stripe_customer_id":
                organization.stripe_customer_id,

            "created_at":
                organization.created_at

        })

    return result




@router.get("/{organization_id}")
def get_organization(
    organization_id: int,
    current_user: User = Depends(
        require_role("super_admin")
    ),
    db: Session = Depends(get_db)
):

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        organization_id
    ).first()

    if not organization:

        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )



    user_count = db.query(
        User
    ).filter(
        User.organization_id ==
        organization.id
    ).count()


    return {

        "id":
            organization.id,

        "name":
            organization.name,

        "subscription_plan":
            organization.subscription_plan,

        "user_count":
            user_count,

        "stripe_customer_id":
            organization.stripe_customer_id,

        "created_at":
            organization.created_at

    }