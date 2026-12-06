from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.insurance_company import InsuranceCompany
from app.schemas.company import (
    CompanyCreate,
    CompanyUpdate,
    CompanyResponse
)
from app.core.dependencies import require_roles


router = APIRouter(
    prefix="/companies",
    tags=["Insurance Companies"]
)


@router.post(
    "/",
    response_model=CompanyResponse
)
def create_company(
    data: CompanyCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("super_admin")
    )
):

    existing_company = (
        db.query(InsuranceCompany)
        .filter(
            InsuranceCompany.company_name
            == data.company_name
        )
        .first()
    )

    if existing_company:
        raise HTTPException(
            status_code=400,
            detail="Insurance company already exists"
        )

    company = InsuranceCompany(
        company_name=data.company_name,
        subscription_plan=data.subscription_plan
    )

    db.add(company)
    db.commit()
    db.refresh(company)

    return company


@router.get(
    "/",
    response_model=list[CompanyResponse]
)
def get_companies(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("super_admin")
    )
):

    return (
        db.query(InsuranceCompany)
        .order_by(InsuranceCompany.id.desc())
        .all()
    )


@router.put(
    "/{company_id}",
    response_model=CompanyResponse
)
def update_company(
    company_id: int,
    data: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("super_admin")
    )
):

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

    if data.company_name is not None:
        company.company_name = data.company_name

    if data.subscription_plan is not None:
        company.subscription_plan = data.subscription_plan

    db.commit()
    db.refresh(company)

    return company