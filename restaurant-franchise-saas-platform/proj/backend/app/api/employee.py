from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db

from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.employee import Employee
from app.models.franchise import Franchise
from app.models.branch import Branch
from app.models.user import User

from app.schemas.employee import EmployeeCreate

router = APIRouter(
    prefix="/employee",
    tags=["Employee"]
)


def get_franchise_for_user(current_user, db: Session):
    """
    Returns the Franchise for the current user.
    - franchise_owner  → find franchise by owner_id
    - branch_manager   → find the branch they manage, then the franchise
    """
    role = current_user["role"]
    user_id = current_user["user_id"]

    if role == "franchise_owner":
        franchise = db.query(Franchise).filter(
            Franchise.owner_id == user_id
        ).first()
        if not franchise:
            raise HTTPException(
                status_code=404,
                detail="Franchise not found for this owner"
            )
        return franchise

    elif role == "branch_manager":
        
        employee_record = db.query(Employee).filter(
            Employee.user_id == user_id
        ).first()
        if not employee_record:
            raise HTTPException(
                status_code=404,
                detail="No branch assignment found for this manager"
            )
        branch = db.query(Branch).filter(
            Branch.id == employee_record.branch_id
        ).first()
        if not branch:
            raise HTTPException(
                status_code=404,
                detail="Branch not found for this manager"
            )
        franchise = db.query(Franchise).filter(
            Franchise.id == branch.franchise_id
        ).first()
        if not franchise:
            raise HTTPException(
                status_code=404,
                detail="Franchise not found for this branch"
            )
        return franchise

    else:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


@router.post("/create")
def create_employee(
    employee: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        [
            "franchise_owner",
            "branch_manager"
        ]
    )

    franchise = get_franchise_for_user(current_user, db)

    branch = db.query(Branch).filter(
        Branch.id == employee.branch_id,
        Branch.franchise_id == franchise.id
    ).first()

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found or does not belong to your franchise"
        )

    if current_user["role"] == "branch_manager":
        manager_record = db.query(Employee).filter(
            Employee.user_id == current_user["user_id"]
        ).first()
        if manager_record and manager_record.branch_id != employee.branch_id:
            raise HTTPException(
                status_code=403,
                detail="Branch managers can only add employees to their own branch"
            )

    employee_count = db.query(Employee).filter(
        Employee.branch_id == employee.branch_id
    ).count()

    if (
        franchise.subscription_plan == "basic"
        and employee_count >= 10
    ):
        raise HTTPException(
            status_code=400,
            detail="Employee limit reached for Basic Plan (max 10 per branch)"
        )

    user = db.query(User).filter(User.id == employee.user_id).first()
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    existing = db.query(Employee).filter(
        Employee.user_id == employee.user_id,
        Employee.branch_id == employee.branch_id
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="This user is already an employee in this branch"
        )

    new_employee = Employee(
        user_id=employee.user_id,
        branch_id=employee.branch_id,
        designation=employee.designation,
        salary=employee.salary
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)

    return {
        "message": "Employee created successfully",
        "data": new_employee
    }


@router.get("/all")
def get_all_employees(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        [
            "franchise_owner",
            "branch_manager"
        ]
    )

    franchise = get_franchise_for_user(current_user, db)

    branches = db.query(Branch.id).filter(
        Branch.franchise_id == franchise.id
    ).all()

    branch_ids = [b.id for b in branches]

    if current_user["role"] == "branch_manager":
        manager_record = db.query(Employee).filter(
            Employee.user_id == current_user["user_id"]
        ).first()
        if manager_record:
            branch_ids = [manager_record.branch_id]

    employees = db.query(
        Employee.id,
        Employee.user_id,
        Employee.branch_id,
        Employee.designation,
        Employee.salary,
        User.name.label("user_name"),
        User.email.label("user_email"),
        Branch.branch_name
    ).join(
        User, User.id == Employee.user_id
    ).join(
        Branch, Branch.id == Employee.branch_id
    ).filter(
        Employee.branch_id.in_(branch_ids)
    ).all()

    return [
        {
            "id": e.id,
            "user_id": e.user_id,
            "user_name": e.user_name,
            "user_email": e.user_email,
            "branch_id": e.branch_id,
            "branch_name": e.branch_name,
            "designation": e.designation,
            "salary": e.salary
        }
        for e in employees
    ]


@router.get("/users/available")
def get_available_users(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Returns users with role 'employee' or 'branch_manager'
    who can be assigned as employees.
    """
    require_role(
        current_user,
        ["franchise_owner", "branch_manager"]
    )

    users = db.query(User).filter(
        User.role.in_(["employee", "branch_manager"])
    ).all()

    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role
        }
        for u in users
    ]
