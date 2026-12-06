from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    BackgroundTasks,
)
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import cloudinary.uploader

from app.db.database import get_db
from app.models.user import User

from app.schemas.user import UserCreate, UserResponse
from app.schemas.auth import LoginRequest, Token

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token,
)

from app.core.email import send_email

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

security = HTTPBearer()



@router.post("/register", response_model=UserResponse)
def register(
    user: UserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    db_user = User(
        organization_id=user.organization_id,
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
        role=user.role,
        profile_image=user.profile_image,
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    background_tasks.add_task(
        send_email,
        recipients=[db_user.email],
        subject="Welcome to Smart Learning SaaS",
        body=f"""
        <h2>Welcome {db_user.full_name}</h2>

        <p>Your account has been created successfully.</p>

        <p><b>Role:</b> {db_user.role}</p>

        <p>Happy Learning!</p>
        """
    )

    return db_user



@router.post("/login", response_model=Token)
def login(
    user: LoginRequest,
    db: Session = Depends(get_db),
):

    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        db_user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        {
            "sub": str(db_user.id),
            "role": db_user.role,
            "organization_id": db_user.organization_id,
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.get("/me", response_model=UserResponse)
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):

    payload = verify_access_token(
        credentials.credentials
    )

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    user = db.query(User).filter(
        User.id == int(payload["sub"])
    ).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user


@router.post("/upload-profile-image")
def upload_profile_image(
    file: UploadFile = File(...),
):
    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder="student_profile_images"
        )

        return {
            "message": "Profile image uploaded successfully",
            "profile_image": result["secure_url"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )