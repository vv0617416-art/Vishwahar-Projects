import math
import os
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.category import ExpenseCategory
from app.models.expense import Expense
from app.models.receipt import Receipt
from app.models.user import User
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseListResponse,
    ExpenseResponse,
    ExpenseUpdate,
)


router = APIRouter(
    prefix="/expenses",
    tags=["Expenses"],
)


def generate_expense_number() -> str:
    return f"EXP-{uuid4().hex[:8].upper()}"




@router.post(
    "",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_expense(
    expense_data: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    category = (
        db.query(ExpenseCategory)
        .filter(
            ExpenseCategory.id == expense_data.category_id
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense category not found",
        )

    expense = Expense(
        expense_number=generate_expense_number(),
        user_id=current_user.id,
        category_id=expense_data.category_id,
        amount=expense_data.amount,
        description=expense_data.description,
        expense_date=expense_data.expense_date,
        status="DRAFT",
    )

    db.add(expense)
    db.commit()
    db.refresh(expense)

    return expense




@router.get(
    "",
    response_model=ExpenseListResponse,
)
def get_expenses(
    page: int = 1,
    limit: int = 10,
    status_filter: str | None = None,
    category_id: int | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Expense)

    if current_user.role == "employee":
        query = query.filter(
            Expense.user_id == current_user.id
        )

    if status_filter:
        query = query.filter(
            Expense.status == status_filter.upper()
        )

    if category_id:
        query = query.filter(
            Expense.category_id == category_id
        )

    if search:
        search_value = f"%{search}%"

        query = query.filter(
            Expense.expense_number.ilike(search_value)
        )

    total = query.count()

    offset = (page - 1) * limit

    expenses = (
        query
        .order_by(Expense.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    total_pages = math.ceil(total / limit) if total else 0

    return {
        "items": expenses,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
    }




@router.get(
    "/{expense_id}",
    response_model=ExpenseResponse,
)
def get_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access this expense",
        )

    return expense



@router.put(
    "/{expense_id}",
    response_model=ExpenseResponse,
)
def update_expense(
    expense_id: int,
    expense_data: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this expense",
        )

    if expense.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only DRAFT expenses can be edited",
        )

    if expense_data.category_id is not None:
        category = (
            db.query(ExpenseCategory)
            .filter(
                ExpenseCategory.id
                == expense_data.category_id
            )
            .first()
        )

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Expense category not found",
            )

        expense.category_id = expense_data.category_id

    if expense_data.amount is not None:
        expense.amount = expense_data.amount

    if expense_data.description is not None:
        expense.description = expense_data.description

    if expense_data.expense_date is not None:
        expense.expense_date = expense_data.expense_date

    db.commit()
    db.refresh(expense)

    return expense



@router.delete(
    "/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this expense",
        )

    if expense.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only DRAFT expenses can be deleted",
        )

    db.delete(expense)
    db.commit()

    return None



@router.post(
    "/{expense_id}/submit",
    response_model=ExpenseResponse,
)
def submit_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to submit this expense",
        )

    if expense.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only DRAFT expenses can be submitted",
        )

    expense.status = "SUBMITTED"

    db.commit()
    db.refresh(expense)

    return expense




@router.post(
    "/{expense_id}/receipt",
)
async def upload_receipt(
    expense_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    # Employee can upload only to own expense
    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to upload receipt",
        )

    # Receipt can be uploaded only before submission
    if expense.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Receipt can only be uploaded for DRAFT expenses",
        )

    # Allowed file types
    allowed_extensions = {
        ".jpg",
        ".jpeg",
        ".png",
        ".pdf",
    }

    file_extension = os.path.splitext(
        file.filename or ""
    )[1].lower()

    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, JPEG, PNG and PDF files are allowed",
        )

    # Create uploads directory
    upload_directory = "uploads/receipts"
    os.makedirs(
        upload_directory,
        exist_ok=True,
    )

    # Generate unique filename
    unique_filename = (
        f"{uuid4().hex}{file_extension}"
    )

    file_path = os.path.join(
        upload_directory,
        unique_filename,
    )

    # Save file
    file_content = await file.read()

    with open(file_path, "wb") as buffer:
        buffer.write(file_content)

    # Check existing receipt
    existing_receipt = (
        db.query(Receipt)
        .filter(
            Receipt.expense_id == expense_id
        )
        .first()
    )

    if existing_receipt:
        existing_receipt.file_name = file.filename
        existing_receipt.file_url = f"/uploads/receipts/{unique_filename}"
    else:
        receipt = Receipt(
            expense_id=expense_id,
            file_name=file.filename,
            file_url=f"/uploads/receipts/{unique_filename}",
        )

        db.add(receipt)

    db.commit()

    return {
        "message": "Receipt uploaded successfully",
        "expense_id": expense_id,
        "file_name": file.filename,
        "file_url": f"/uploads/receipts/{unique_filename}",
    }