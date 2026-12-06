from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.profile import Profile
from app.models.address import Address

from app.schemas.address import (
    AddressCreate,
    AddressUpdate,
    AddressResponse
)


router = APIRouter(
    prefix="/addresses",
    tags=["Address Management"]
)


def get_user_profile(db, user_id):

    profile = db.query(Profile).filter(
        Profile.user_id == user_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile


@router.post("/", response_model=AddressResponse)
def create_address(
    address_data: AddressCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_user_profile(
        db,
        current_user["id"]
    )

    new_address = Address(
        profile_id=profile.id,
        **address_data.model_dump()
    )

    db.add(new_address)
    db.commit()
    db.refresh(new_address)

    return new_address


@router.get("/", response_model=list[AddressResponse])
def get_my_addresses(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_user_profile(
        db,
        current_user["id"]
    )

    addresses = db.query(Address).filter(
        Address.profile_id == profile.id
    ).all()

    return addresses


@router.put("/{address_id}", response_model=AddressResponse)
def update_address(
    address_id: int,
    address_data: AddressUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_user_profile(
        db,
        current_user["id"]
    )

    address = db.query(Address).filter(
        Address.id == address_id,
        Address.profile_id == profile.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=404,
            detail="Address not found"
        )

    update_data = address_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(address, key, value)

    db.commit()
    db.refresh(address)

    return address


@router.delete("/{address_id}")
def delete_address(
    address_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_user_profile(
        db,
        current_user["id"]
    )

    address = db.query(Address).filter(
        Address.id == address_id,
        Address.profile_id == profile.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=404,
            detail="Address not found"
        )

    db.delete(address)
    db.commit()

    return {
        "message": "Address deleted successfully"
    }