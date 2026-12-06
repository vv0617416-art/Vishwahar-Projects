from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.insurance_company import InsuranceCompany

from app.schemas.user import (
    UserCreate,
    UserResponse,
    CustomerCreate,
    CustomerResponse
)

from app.core.dependencies import require_roles
from app.core.security import hash_password


router = APIRouter(
    prefix="/users",
    tags=["User Management"]
)



@router.post(
    "/company-user",
    response_model=UserResponse
)
def create_company_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):



    allowed_roles = {
        "customer",
        "agent",
        "surveyor"
    }

    if data.role not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail="Only customer, agent or surveyor can be created"
        )


    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )


    existing_user = (
        db.query(User)
        .filter(
            User.email == data.email
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )


    user = User(
        company_id=company_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role
    )

    db.add(user)

    try:

        db.commit()

        db.refresh(user)



        saved_user = (
            db.query(User)
            .filter(
                User.id == user.id
            )
            .first()
        )

        if not saved_user:
            raise HTTPException(
                status_code=500,
                detail="User commit completed but user was not found in database"
            )

        print("========================================")
        print("USER CREATED SUCCESSFULLY")
        print("ID:", saved_user.id)
        print("NAME:", saved_user.full_name)
        print("EMAIL:", saved_user.email)
        print("ROLE:", saved_user.role)
        print("COMPANY ID:", saved_user.company_id)
        print("========================================")

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:

        db.rollback()

        print("========================================")
        print("USER CREATION FAILED")
        print("ERROR:", str(e))
        print("========================================")

        raise HTTPException(
            status_code=500,
            detail=f"Failed to create user: {str(e)}"
        )

    return user



@router.post(
    "/company-admin",
    response_model=UserResponse
)
def create_company_admin(
    company_id: int,
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("super_admin")
    )
):



    if data.role != "company_admin":
        raise HTTPException(
            status_code=400,
            detail="Role must be company_admin"
        )



    company = (
        db.query(InsuranceCompany)
        .filter(
            InsuranceCompany.id == company_id
        )
        .first()
    )

    if not company:
        raise HTTPException(
            status_code=404,
            detail="Insurance company not found"
        )



    existing_user = (
        db.query(User)
        .filter(
            User.email == data.email
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )



    user = User(
        company_id=company_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role="company_admin"
    )

    db.add(user)

    try:

        db.commit()
        db.refresh(user)

        saved_user = (
            db.query(User)
            .filter(
                User.id == user.id
            )
            .first()
        )

        if not saved_user:
            raise HTTPException(
                status_code=500,
                detail="Company admin was not found after commit"
            )

        print("========================================")
        print("COMPANY ADMIN CREATED")
        print("ID:", saved_user.id)
        print("NAME:", saved_user.full_name)
        print("EMAIL:", saved_user.email)
        print("ROLE:", saved_user.role)
        print("COMPANY ID:", saved_user.company_id)
        print("========================================")

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:

        db.rollback()

        print("========================================")
        print("COMPANY ADMIN CREATION FAILED")
        print("ERROR:", str(e))
        print("========================================")

        raise HTTPException(
            status_code=500,
            detail=f"Failed to create company admin: {str(e)}"
        )

    return user



@router.post(
    "/customer",
    response_model=CustomerResponse
)
def create_customer(
    data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "company_admin",
            "agent"
        )
    )
):


    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to a company"
        )



    existing_user = (
        db.query(User)
        .filter(
            User.email == data.email
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )


    customer = User(
        company_id=company_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role="customer"
    )

    db.add(customer)

    try:

        db.commit()
        db.refresh(customer)

        saved_customer = (
            db.query(User)
            .filter(
                User.id == customer.id
            )
            .first()
        )

        if not saved_customer:
            raise HTTPException(
                status_code=500,
                detail="Customer was not found after commit"
            )

        print("========================================")
        print("CUSTOMER CREATED")
        print("ID:", saved_customer.id)
        print("NAME:", saved_customer.full_name)
        print("EMAIL:", saved_customer.email)
        print("ROLE:", saved_customer.role)
        print("COMPANY ID:", saved_customer.company_id)
        print("========================================")

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:

        db.rollback()

        print("========================================")
        print("CUSTOMER CREATION FAILED")
        print("ERROR:", str(e))
        print("========================================")

        raise HTTPException(
            status_code=500,
            detail=f"Failed to create customer: {str(e)}"
        )

    return customer




@router.get(
    "/company-users",
    response_model=list[UserResponse]
)
def get_company_users(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )



    users = (
        db.query(User)
        .filter(
            User.company_id == company_id,
            User.role.in_([
                "customer",
                "agent",
                "surveyor"
            ])
        )
        .order_by(
            User.id.desc()
        )
        .all()
    )

    print("========================================")
    print("COMPANY USERS")
    print("COMPANY ID:", company_id)
    print("TOTAL USERS:", len(users))

    for user in users:
        print(
            user.id,
            user.full_name,
            user.email,
            user.role,
            user.company_id
        )

    print("========================================")

    return users




@router.get(
    "/surveyors",
    response_model=list[UserResponse]
)
def get_company_surveyors(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):



    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )


  

    surveyors = (
        db.query(User)
        .filter(
            User.company_id == company_id,
            User.role == "surveyor"
        )
        .order_by(
            User.id.desc()
        )
        .all()
    )

    print("========================================")
    print("COMPANY SURVEYORS")
    print("COMPANY ID:", company_id)
    print("TOTAL SURVEYORS:", len(surveyors))

    for surveyor in surveyors:
        print(
            surveyor.id,
            surveyor.full_name,
            surveyor.email,
            surveyor.role,
            surveyor.company_id
        )

    print("========================================")

    return surveyors