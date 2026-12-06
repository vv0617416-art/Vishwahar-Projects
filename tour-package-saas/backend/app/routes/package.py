from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.package import (
    PackageCreate,
    PackageUpdate,
    PackageResponse,
)
from app.services.package_service import (
    create_package,
    get_all_packages,
    get_package_by_id,
    update_package,
    delete_package,
)
from app.core.dependencies import (
    get_current_admin,
    get_current_user,
)
from app.models.user import User

router = APIRouter()


@router.post(
    "/",
    response_model=PackageResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_package(
    package: PackageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return create_package(package, db)


@router.get(
    "/",
    response_model=list[PackageResponse]
)
def get_packages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_all_packages(db)


@router.get(
    "/{package_id}",
    response_model=PackageResponse
)
def get_package(
    package_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    package = get_package_by_id(package_id, db)

    if package is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Package not found"
        )

    return package


@router.put(
    "/{package_id}",
    response_model=PackageResponse
)
def update_package_details(
    package_id: int,
    package: PackageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    updated_package = update_package(
        package_id,
        package,
        db
    )

    if updated_package is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Package not found"
        )

    return updated_package


@router.delete(
    "/{package_id}"
)
def delete_package_details(
    package_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    deleted = delete_package(package_id, db)

    if deleted is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Package not found"
        )

    return {
        "message": "Package deleted successfully"
    }