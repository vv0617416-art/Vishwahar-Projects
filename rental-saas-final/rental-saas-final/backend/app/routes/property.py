from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.property import Property
from app.schemas.property import PropertyCreate, PropertyOut
from app.core.deps import require_admin, get_current_user
from app.models.user import User

router = APIRouter(prefix="/properties", tags=["Properties"])


# 🏠 CREATE (Admin மட்டும்)
@router.post("/", response_model=PropertyOut)
def create_property(
    property: PropertyCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)  # 🔐 admin only
):
    new_property = Property(**property.dict())  # tenant_id இல்லாம் save பண்றோம்
    db.add(new_property)
    db.commit()
    db.refresh(new_property)
    return new_property


# 👀 LIST — admin & tenant இருவரும் எல்லா properties-உம் பார்க்கலாம்
@router.get("/", response_model=list[PropertyOut])
def get_properties(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(Property).all()


# 🔍 GET SINGLE PROPERTY — admin & tenant இருவரும் பார்க்கலாம்
@router.get("/{property_id}", response_model=PropertyOut)
def get_property(
    property_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    property = db.query(Property).filter(Property.id == property_id).first()

    if not property:
        raise HTTPException(status_code=404, detail="Property not found")

    return property
