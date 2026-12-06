import os
import tempfile

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.claim import Claim
from app.models.policy_plan import PolicyPlan

from app.core.dependencies import require_roles

from app.services.cloudinary_service import upload_file


router = APIRouter(
    prefix="/agent-documents",
    tags=["Agent Documents"]
)


# ============================================================
# UPLOAD IDENTITY DOCUMENT
# ============================================================

@router.post(
    "/identity/{customer_id}"
)
async def agent_upload_identity_document(
    customer_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )


    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.company_id == company_id,
            User.role == "customer"
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found in your company"
        )

  

    allowed_extensions = {
        ".pdf",
        ".jpg",
        ".jpeg",
        ".png"
    }

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed"
        )

    temp_file_path = None

    try:

       

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            content = await file.read()

            temp_file.write(content)

            temp_file_path = temp_file.name

      

        result = upload_file(
            file_path=temp_file_path,
            folder="insurance_saas/identity_documents"
        )

    

        customer.identity_document_url = result["url"]

        db.commit()
        db.refresh(customer)

        return {
            "message": "Identity document uploaded successfully by agent",
            "customer_id": customer.id,
            "file_name": file.filename,
            "document_url": result["url"]
        }

    finally:

        if (
            temp_file_path
            and os.path.exists(temp_file_path)
        ):
            os.remove(temp_file_path)



@router.post(
    "/claim-evidence/{claim_id}"
)
async def agent_upload_claim_evidence(
    claim_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )


    claim = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            Claim.id == claim_id,
            User.company_id == company_id
        )
        .first()
    )

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found in your company"
        )

 

    allowed_extensions = {
        ".pdf",
        ".jpg",
        ".jpeg",
        ".png"
    }

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed"
        )

    temp_file_path = None

    try:

     

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            content = await file.read()

            temp_file.write(content)

            temp_file_path = temp_file.name



        result = upload_file(
            file_path=temp_file_path,
            folder="insurance_saas/claim_evidence"
        )

        

        claim.evidence_url = result["url"]

        db.commit()
        db.refresh(claim)

        return {
            "message": "Claim evidence uploaded successfully by agent",
            "claim_id": claim.id,
            "file_name": file.filename,
            "evidence_url": result["url"]
        }

    finally:

        if (
            temp_file_path
            and os.path.exists(temp_file_path)
        ):
            os.remove(temp_file_path)




@router.post(
    "/insurance/{policy_id}"
)
async def agent_upload_insurance_document(
    policy_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )



    policy = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_id,
            PolicyPlan.company_id == company_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found in your company"
        )


    allowed_extensions = {
        ".pdf",
        ".jpg",
        ".jpeg",
        ".png"
    }

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed"
        )

    temp_file_path = None

    try:

       

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            content = await file.read()

            temp_file.write(content)

            temp_file_path = temp_file.name

    

        result = upload_file(
            file_path=temp_file_path,
            folder="insurance_saas/insurance_documents"
        )

        
        policy.insurance_document_url = result["url"]

        db.commit()
        db.refresh(policy)

        return {
            "message": "Insurance document uploaded successfully by agent",
            "policy_id": policy.id,
            "file_name": file.filename,
            "document_url": result["url"]
        }

    finally:

        if (
            temp_file_path
            and os.path.exists(temp_file_path)
        ):
            os.remove(temp_file_path)