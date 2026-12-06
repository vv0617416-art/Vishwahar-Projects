
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.dependencies import get_db, get_current_user

from app.models.user import User
from app.models.organization import Organization
from app.models.organization_member import OrganizationMember

from app.schemas.organization import (
    OrganizationCreate,
    OrganizationResponse,
    MemberAdd,
    MemberRoleUpdate,
    OrganizationMemberResponse
)

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"]
)


# Check Organization Admin
def check_admin(
    organization_id: int,
    user: User,
    db: Session
):
    member = db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id,
        OrganizationMember.user_id == user.id
    ).first()

    if not member or member.role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Only organization Admin can perform this action"
        )


# Create Organization - Admin Only
@router.post(
    "/",
    response_model=OrganizationResponse
)
def create_organization(
    request: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Global Admin role check
    if current_user.role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Admin can create an organization"
        )

    organization = Organization(
        name=request.name,
        description=request.description,
        created_by=current_user.id
    )

    db.add(organization)
    db.flush()

    # Automatically add creator as Organization Admin
    admin_member = OrganizationMember(
        organization_id=organization.id,
        user_id=current_user.id,
        role="Admin"
    )

    db.add(admin_member)

    db.commit()
    db.refresh(organization)

    return organization


# Get My Organizations
@router.get(
    "/",
    response_model=list[OrganizationResponse]
)
def get_my_organizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    organizations = (
        db.query(Organization)
        .join(
            OrganizationMember,
            Organization.id == OrganizationMember.organization_id
        )
        .filter(
            OrganizationMember.user_id == current_user.id
        )
        .all()
    )

    return organizations


# Get Organization Details
@router.get(
    "/{organization_id}",
    response_model=OrganizationResponse
)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    organization = db.query(Organization).filter(
        Organization.id == organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    member = db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id,
        OrganizationMember.user_id == current_user.id
    ).first()

    if not member:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this organization"
        )

    return organization


# Add Organization Member - Admin Only
@router.post(
    "/{organization_id}/members"
)
def add_member(
    organization_id: int,
    request: MemberAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(
        organization_id,
        current_user,
        db
    )

    if request.role not in [
        "Project Manager",
        "Team Member"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid member role"
        )

    organization = db.query(Organization).filter(
        Organization.id == organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found. User must register first."
        )

    existing_member = db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id,
        OrganizationMember.user_id == user.id
    ).first()

    if existing_member:
        raise HTTPException(
            status_code=400,
            detail="User is already a member"
        )

    member = OrganizationMember(
        organization_id=organization_id,
        user_id=user.id,
        role=request.role
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return {
        "message": "Member added successfully",
        "member_id": member.id,
        "user_id": member.user_id,
        "role": member.role
    }


# Get Organization Members
@router.get(
    "/{organization_id}/members",
    response_model=list[OrganizationMemberResponse]
)
def get_members(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    organization = db.query(Organization).filter(
        Organization.id == organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    membership = db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id,
        OrganizationMember.user_id == current_user.id
    ).first()

    if not membership:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id
    ).all()


# Update Member Role - Admin Only
@router.patch(
    "/{organization_id}/members/{user_id}",
    response_model=OrganizationMemberResponse
)
def update_member_role(
    organization_id: int,
    user_id: int,
    request: MemberRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(
        organization_id,
        current_user,
        db
    )

    if request.role not in [
        "Project Manager",
        "Team Member"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid member role"
        )

    member = db.query(OrganizationMember).filter(
        OrganizationMember.organization_id == organization_id,
        OrganizationMember.user_id == user_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    member.role = request.role

    db.commit()
    db.refresh(member)

    return member
