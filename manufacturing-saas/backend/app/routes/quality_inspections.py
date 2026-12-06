from datetime import datetime
import math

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

from app.models.inspection_result import InspectionResult
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.quality_inspection import QualityInspection
from app.models.quality_parameter import QualityParameter
from app.models.product import Product
from app.models.user import User

from app.schemas.quality_inspection import QualityInspectionCreate

from app.services.email_service import send_email
from app.services.cloud_storage import upload_file
from app.services.production_status import transition_order


router = APIRouter(
    prefix="/batches",
    tags=["Quality Inspection"],
)



ALLOWED_ROLES = (
    "super_admin",
    "quality_manager",
    "production_manager",
    "operator",
)




def get_batch_for_user(
    db: Session,
    batch_id: int,
    current_user: User,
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

    # Super Admin can access batches
    # from all organizations.
    if current_user.role == "super_admin":
        return query.first()

    # Other users must belong to an organization.
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    return (
        query
        .filter(
            ProductionOrder.organization_id
            == current_user.organization_id,
        )
        .first()
    )




def get_inspection_for_user(
    db: Session,
    inspection_id: int,
    current_user: User,
):
    query = (
        db.query(QualityInspection)
        .join(
            ProductionBatch,
            QualityInspection.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            QualityInspection.id == inspection_id,
        )
    )

    # Super Admin can access inspections
    # from all organizations.
    if current_user.role == "super_admin":
        return query.first()

    # Other users must belong to an organization.
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    return (
        query
        .filter(
            ProductionOrder.organization_id
            == current_user.organization_id,
        )
        .first()
    )




@router.post(
    "/{batch_id}/inspection",
    status_code=status.HTTP_201_CREATED,
)
def create_inspection(
    batch_id: int,
    data: QualityInspectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
   

    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

 

    if batch.status != "COMPLETED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch must be COMPLETED before "
                "quality inspection"
            ),
        )



    order_query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id
            == batch.production_order_id,
        )
    )

    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        order_query = order_query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    order = order_query.first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

    
    organization_id = order.organization_id



    if order.status != "COMPLETED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Production order must be COMPLETED "
                "before quality inspection"
            ),
        )



    product = (
        db.query(Product)
        .filter(
            Product.id == order.product_id,
            Product.organization_id == organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )



    parameters = (
        db.query(QualityParameter)
        .filter(
            QualityParameter.product_id
            == product.id
        )
        .all()
    )

    if not parameters:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No quality parameters configured "
                "for this product"
            ),
        )



    if not data.results:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "At least one inspection result "
                "is required"
            ),
        )

    parameter_map = {
        parameter.id: parameter
        for parameter in parameters
    }

    submitted_ids = [
        item.parameter_id
        for item in data.results
    ]

  

    if len(submitted_ids) != len(set(submitted_ids)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Duplicate quality parameter results "
                "are not allowed"
            ),
        )



    for parameter_id in submitted_ids:

        if parameter_id not in parameter_map:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Invalid quality parameter ID: "
                    f"{parameter_id}"
                ),
            )

   

    required_ids = {
        parameter.id
        for parameter in parameters
        if parameter.is_required
    }

    if not required_ids.issubset(
        set(submitted_ids)
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "All required quality parameters "
                "must be inspected"
            ),
        )

    failed_parameters = []

    try:
        

        inspection = QualityInspection(
            production_batch_id=batch.id,
            inspector_id=current_user.id,
            inspection_type=data.inspection_type,
            status="PENDING",
            remarks=data.remarks,
            inspected_at=datetime.utcnow(),
        )

        db.add(inspection)
        db.flush()

        all_passed = True

 

        for item in data.results:

            parameter = parameter_map[
                item.parameter_id
            ]

            actual_value = float(
                item.actual_value
            )

            minimum_value = float(
                parameter.minimum_value
            )

            maximum_value = float(
                parameter.maximum_value
            )

            if not math.isfinite(actual_value):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Actual inspection values "
                        "must be finite numbers"
                    ),
                )

            if (
                not math.isfinite(minimum_value)
                or not math.isfinite(maximum_value)
                or minimum_value > maximum_value
            ):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Invalid min/max configuration "
                        f"for parameter "
                        f"{parameter.parameter_name}"
                    ),
                )

            passed = (
                minimum_value
                <= actual_value
                <= maximum_value
            )

            result_status = (
                "PASS"
                if passed
                else "FAIL"
            )

            if not passed:
                all_passed = False

                failed_parameters.append(
                    parameter.parameter_name
                )

            result = InspectionResult(
                inspection_id=inspection.id,
                parameter_id=parameter.id,
                actual_value=actual_value,
                result=result_status,
                remarks=item.remarks,
            )

            db.add(result)

   

        inspection.status = (
            "PASS"
            if all_passed
            else "FAILED"
        )

        

        transition_order(
            db=db,
            order=order,
            new_status="QUALITY_CHECK",
            user=current_user,
            remarks="Quality inspection completed",
        )


        if all_passed:

            # Approval remains a separate action.
            batch.status = "QUALITY_CHECK"

        

        else:

            batch.status = "FAILED"

            transition_order(
                db=db,
                order=order,
                new_status="FAILED",
                user=current_user,
                remarks="Quality inspection failed",
            )

            transition_order(
                db=db,
                order=order,
                new_status="REWORK_REQUIRED",
                user=current_user,
                remarks=(
                    "Failed quality inspection "
                    "requires rework"
                ),
            )

        db.add(inspection)
        db.add(batch)
        db.add(order)

        db.commit()

        db.refresh(inspection)
        db.refresh(batch)
        db.refresh(order)

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create quality inspection",
        ) from exc

   

    email_sent = False

    if inspection.status == "FAILED":

        order_creator = (
            db.query(User)
            .filter(
                User.id == order.created_by,
                User.organization_id
                == order.organization_id,
            )
            .first()
        )

        if (
            order_creator
            and order_creator.email
        ):

            email_body = f"""
Hello {order_creator.email},

Quality inspection has FAILED.

Production Order: {order.order_number}
Batch Number: {batch.batch_number}
Product: {product.name}

Inspection Status: {inspection.status}
Batch Status: {batch.status}
Production Order Status: {order.status}

Failed Quality Parameters:

{", ".join(failed_parameters)}

Please review the inspection results and
take the necessary rework action.

Regards,
Manufacturing SaaS Platform
"""

            try:
                email_sent = bool(
                    send_email(
                        to_email=order_creator.email,
                        subject=(
                            "Quality Inspection Failed - "
                            f"Batch {batch.batch_number}"
                        ),
                        body=email_body,
                    )
                )

            except Exception:
                email_sent = False

    return {
        "message": "Quality inspection completed",
        "inspection_id": inspection.id,
        "batch_id": batch.id,
        "inspection_status": inspection.status,
        "batch_status": batch.status,
        "production_order_status": order.status,
        "failed_parameters": failed_parameters,
        "email_sent": email_sent,
    }




@router.post(
    "/inspection/{inspection_id}/upload-image",
)
async def upload_inspection_image(
    inspection_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):


    inspection = get_inspection_for_user(
        db=db,
        inspection_id=inspection_id,
        current_user=current_user,
    )

    if not inspection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quality inspection not found",
        )

  

    uploaded = await upload_file(
        file=file,
        folder="manufacturing_saas/quality_inspections",
    )

    image_url = uploaded.get("url")

    if not image_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Cloudinary did not return an image URL",
        )

    try:
        inspection.image_url = image_url

        db.add(inspection)
        db.commit()
        db.refresh(inspection)

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save inspection image URL",
        ) from exc

    return {
        "message": (
            "Quality inspection image uploaded successfully"
        ),
        "inspection_id": inspection.id,
        "image_url": inspection.image_url,
        "public_id": uploaded.get("public_id"),
    }




@router.get("/{batch_id}/inspection")
def get_batch_inspections(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
   

    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )


    inspections = (
        db.query(QualityInspection)
        .filter(
            QualityInspection.production_batch_id
            == batch.id
        )
        .order_by(
            QualityInspection.inspected_at.asc(),
            QualityInspection.id.asc(),
        )
        .all()
    )

    response = []

    for inspection in inspections:

        results = (
            db.query(InspectionResult)
            .filter(
                InspectionResult.inspection_id
                == inspection.id
            )
            .all()
        )

        response.append(
            {
                "inspection_id": inspection.id,
                "inspection_type": (
                    inspection.inspection_type
                ),
                "status": inspection.status,
                "remarks": inspection.remarks,
                "image_url": inspection.image_url,
                "inspected_at": inspection.inspected_at,
                "results": [
                    {
                        "parameter_id": result.parameter_id,
                        "actual_value": float(
                            result.actual_value
                        ),
                        "result": result.result,
                        "remarks": result.remarks,
                    }
                    for result in results
                ],
            }
        )

    return response