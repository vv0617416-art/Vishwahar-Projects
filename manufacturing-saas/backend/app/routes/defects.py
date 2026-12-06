from datetime import datetime

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.defect import Defect
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.user import User

from app.schemas.defect import DefectCreate
from app.services.cloud_storage import upload_file


router = APIRouter(
    prefix="/batches",
    tags=["Defects"],
)




ALLOWED_ROLES = (
    "super_admin",
    "quality_manager",
    "production_manager",
    "operator",
)




def get_batch_for_user(
    batch_id: int,
    current_user: User,
    db: Session,
):
    query = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
        )
    )

    

    if current_user.role == "super_admin":
        batch = query.first()

    else:
       

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        batch = (
            query
            .filter(
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

    return batch




def get_defect_for_user(
    defect_id: int,
    current_user: User,
    db: Session,
):
    query = (
        db.query(Defect)
        .join(
            ProductionBatch,
            Defect.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            Defect.id == defect_id,
        )
    )

    

    if current_user.role == "super_admin":
        defect = query.first()

    else:
    

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        defect = (
            query
            .filter(
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

    if not defect:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Defect not found",
        )

    return defect




@router.post(
    "/{batch_id}/defects",
    status_code=status.HTTP_201_CREATED,
)
def create_defect(
    batch_id: int,
    data: DefectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
 

    batch = get_batch_for_user(
        batch_id=batch_id,
        current_user=current_user,
        db=db,
    )

    

    if data.quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Defect quantity must be greater than zero",
        )

    if data.quantity > batch.produced_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Defect quantity cannot exceed "
                "produced quantity"
            ),
        )

    

    defect = Defect(
        production_batch_id=batch.id,
        defect_type=data.defect_type,
        description=data.description,
        quantity=data.quantity,
        severity=data.severity,
        status="OPEN",
        created_at=datetime.utcnow(),
    )

    try:
        db.add(defect)
        db.commit()
        db.refresh(defect)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Defect recorded successfully",
        "defect_id": defect.id,
        "batch_id": batch.id,
        "defect_type": defect.defect_type,
        "quantity": defect.quantity,
        "severity": defect.severity,
        "status": defect.status,
    }




@router.get("/{batch_id}/defects")
def get_batch_defects(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
   

    batch = get_batch_for_user(
        batch_id=batch_id,
        current_user=current_user,
        db=db,
    )

   

    defects = (
        db.query(Defect)
        .filter(
            Defect.production_batch_id == batch.id
        )
        .order_by(
            Defect.created_at.desc()
        )
        .all()
    )

    return defects




@router.post(
    "/defects/{defect_id}/upload-image",
)
async def upload_defect_image(
    defect_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    

    defect = get_defect_for_user(
        defect_id=defect_id,
        current_user=current_user,
        db=db,
    )

 

    uploaded = await upload_file(
        file=file,
        folder="manufacturing_saas/defects",
    )

    image_url = uploaded.get("url")

    if not image_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Cloudinary did not return an image URL",
        )

  

    defect.image_url = image_url

    try:
        db.commit()
        db.refresh(defect)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Defect image uploaded successfully",
        "defect_id": defect.id,
        "image_url": defect.image_url,
        "public_id": uploaded.get("public_id"),
    }