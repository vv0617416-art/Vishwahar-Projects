from fastapi import APIRouter
from fastapi import Depends
from fastapi import UploadFile
from fastapi import File
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.auth import get_current_user

from app.models.case import Case
from app.models.document import CaseDocument

from app.services.cloudinary_service import upload_file

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)
@router.post("/{case_id}")
def upload_document(
    case_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    case = db.query(
        Case
    ).filter(
        Case.id == case_id
    ).first()

    if not case:
        raise HTTPException(
            status_code=404,
            detail="Case not found"
        )

    if current_user.id not in [
        case.client_id,
        case.lawyer_id
    ]:
        raise HTTPException(
            status_code=403,
            detail="Permission denied"
        )

    file_url = upload_file(file)

    document = CaseDocument(
        case_id=case.id,
        uploaded_by=current_user.id,
        file_url=file_url,
        file_name=file.filename
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return document
@router.get("/{case_id}")
def get_documents(
    case_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    case = db.query(
        Case
    ).filter(
        Case.id == case_id
    ).first()

    if not case:
        raise HTTPException(
            status_code=404,
            detail="Case not found"
        )

    if current_user.id not in [
        case.client_id,
        case.lawyer_id
    ]:
        raise HTTPException(
            status_code=403,
            detail="Permission denied"
        )

    return db.query(
        CaseDocument
    ).filter(
        CaseDocument.case_id == case_id
    ).all()