import os
import tempfile

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from app.db.database import get_db

from app.models.customer_policy import CustomerPolicy
from app.models.premium_payment import PremiumPayment
from app.models.settlement import Settlement
from app.models.claim import Claim
from app.models.user import User
from app.models.policy_plan import PolicyPlan

from app.core.dependencies import require_roles

from app.services.cloudinary_service import upload_file


router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


PDF_FOLDER = "generated_pdfs"


@router.get("/policy/{policy_id}")
def download_policy_certificate(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer"))
):

    customer_id = current_user["user_id"]

    policy = (
        db.query(CustomerPolicy)
        .filter(
            CustomerPolicy.id == policy_id,
            CustomerPolicy.customer_id == customer_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy not found"
        )

    os.makedirs(PDF_FOLDER, exist_ok=True)

    file_path = os.path.join(
        PDF_FOLDER,
        f"policy_certificate_{policy.id}.pdf"
    )

    # Create PDF
    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawCentredString(
        width / 2,
        height - 80,
        "POLICY CERTIFICATE"
    )

    pdf.line(
        60,
        height - 100,
        width - 60,
        height - 100
    )

    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 150

    pdf.drawString(
        80,
        y,
        f"Policy ID: {policy.id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Customer ID: {policy.customer_id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Start Date: {policy.start_date}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Expiry Date: {policy.expiry_date}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Status: {policy.status}"
    )

    y -= 60

    pdf.drawString(
        80,
        y,
        "This document confirms the active insurance policy."
    )

    pdf.setFont(
        "Helvetica",
        9
    )

    pdf.drawString(
        80,
        60,
        "Insurance Policy & Claims Management SaaS"
    )

    pdf.save()

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=f"policy_certificate_{policy.id}.pdf"
    )




@router.get("/payment/{payment_id}")
def download_premium_receipt(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer"))
):

    customer_id = current_user["user_id"]

    payment = (
        db.query(PremiumPayment)
        .join(
            CustomerPolicy,
            PremiumPayment.policy_id == CustomerPolicy.id
        )
        .filter(
            PremiumPayment.id == payment_id,
            CustomerPolicy.customer_id == customer_id
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    os.makedirs(PDF_FOLDER, exist_ok=True)

    file_path = os.path.join(
        PDF_FOLDER,
        f"premium_receipt_{payment.id}.pdf"
    )

    # Create PDF
    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawCentredString(
        width / 2,
        height - 80,
        "PREMIUM PAYMENT RECEIPT"
    )

    pdf.line(
        60,
        height - 100,
        width - 60,
        height - 100
    )

    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 150

    pdf.drawString(
        80,
        y,
        f"Payment ID: {payment.id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Policy ID: {payment.policy_id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Amount: Rs. {payment.amount}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Payment Date: {payment.payment_date}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Status: {payment.status}"
    )

    y -= 60

    pdf.drawString(
        80,
        y,
        "This document confirms the premium payment."
    )

    pdf.setFont(
        "Helvetica",
        9
    )

    pdf.drawString(
        80,
        60,
        "Insurance Policy & Claims Management SaaS"
    )

    pdf.save()

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=f"premium_receipt_{payment.id}.pdf"
    )




@router.get("/settlement/{settlement_id}")
def download_settlement_letter(
    settlement_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "customer",
            "company_admin"
        )
    )
):

    settlement = (
        db.query(Settlement)
        .filter(
            Settlement.id == settlement_id
        )
        .first()
    )

    if not settlement:
        raise HTTPException(
            status_code=404,
            detail="Settlement not found"
        )

    claim = (
        db.query(Claim)
        .filter(
            Claim.id == settlement.claim_id
        )
        .first()
    )

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
        )

    # Customer check
    if current_user["role"] == "customer":

        if claim.customer_id != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="You can only download your own settlement"
            )

    # Company admin check
    if current_user["role"] == "company_admin":

        customer = (
            db.query(User)
            .filter(
                User.id == claim.customer_id
            )
            .first()
        )

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        if customer.company_id != current_user["company_id"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot access another company's settlement"
            )

    os.makedirs(
        PDF_FOLDER,
        exist_ok=True
    )

    file_path = os.path.join(
        PDF_FOLDER,
        f"claim_settlement_{settlement.id}.pdf"
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawCentredString(
        width / 2,
        height - 70,
        "SETTLEMENT LETTER"
    )

    pdf.line(
        60,
        height - 90,
        width - 60,
        height - 90
    )

    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 130

    pdf.drawString(
        80,
        y,
        f"Settlement ID: {settlement.id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Claim ID: {claim.id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Customer ID: {claim.customer_id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Claim Reason: {claim.claim_reason}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Claim Amount: Rs. {claim.claim_amount}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Settlement Amount: Rs. {settlement.settlement_amount}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Settlement Date: {settlement.settlement_date}"
    )

    y -= 60

    pdf.drawString(
        80,
        y,
        "This document confirms that the insurance"
    )

    y -= 20

    pdf.drawString(
        80,
        y,
        "claim has been reviewed and settled."
    )

    pdf.setFont(
        "Helvetica",
        9
    )

    pdf.drawString(
        80,
        60,
        "Insurance Policy & Claims Management SaaS"
    )

    pdf.save()

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=f"claim_settlement_{settlement.id}.pdf"
    )



@router.post("/identity")
async def upload_identity_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer"))
):

    customer_id = current_user["user_id"]

    customer = (
        db.query(User)
        .filter(
            User.id == customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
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
            "message": "Identity document uploaded successfully",
            "user_id": customer.id,
            "file_name": file.filename,
            "document_url": result["url"]
        }

    finally:

        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)


@router.post("/claim-evidence/{claim_id}")
async def upload_claim_evidence(
    claim_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer"))
):

    customer_id = current_user["user_id"]

    claim = (
        db.query(Claim)
        .filter(
            Claim.id == claim_id,
            Claim.customer_id == customer_id
        )
        .first()
    )

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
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
            "message": "Claim evidence uploaded successfully",
            "claim_id": claim.id,
            "file_name": file.filename,
            "evidence_url": result["url"]
        }

    finally:

        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)



@router.post("/insurance/{policy_id}")
async def upload_insurance_document(
    policy_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("company_admin"))
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )

    policy = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found"
        )

    if policy.company_id != company_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot upload a document for another company's policy"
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
            "message": "Insurance document uploaded successfully",
            "policy_id": policy.id,
            "file_name": file.filename,
            "document_url": result["url"]
        }

    finally:

        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)
            

@router.get("/payment/policy/{policy_id}")
def download_receipt_by_policy(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer"))
):

    customer_id = current_user["user_id"]

    payment = (
        db.query(PremiumPayment)
        .join(
            CustomerPolicy,
            PremiumPayment.policy_id == CustomerPolicy.id
        )
        .filter(
            PremiumPayment.policy_id == policy_id,
            CustomerPolicy.customer_id == customer_id
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found for this policy"
        )

    os.makedirs(
        PDF_FOLDER,
        exist_ok=True
    )

    file_path = os.path.join(
        PDF_FOLDER,
        f"premium_receipt_{payment.id}.pdf"
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawCentredString(
        width / 2,
        height - 80,
        "PREMIUM PAYMENT RECEIPT"
    )

    pdf.line(
        60,
        height - 100,
        width - 60,
        height - 100
    )

    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 150

    pdf.drawString(
        80,
        y,
        f"Payment ID: {payment.id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Policy ID: {payment.policy_id}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Amount: Rs. {payment.amount}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Payment Date: {payment.payment_date}"
    )

    y -= 35

    pdf.drawString(
        80,
        y,
        f"Status: {payment.status}"
    )

    y -= 60

    pdf.drawString(
        80,
        y,
        "This document confirms the premium payment."
    )

    pdf.setFont(
        "Helvetica",
        9
    )

    pdf.drawString(
        80,
        60,
        "Insurance Policy & Claims Management SaaS"
    )

    pdf.save()

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=f"premium_receipt_{payment.id}.pdf"
    )