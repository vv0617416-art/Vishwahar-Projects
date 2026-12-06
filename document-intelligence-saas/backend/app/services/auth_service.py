from sqlalchemy.orm import Session
from app.core.security import hash_password, verify_password
from app.models.user import User


def register_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
    role: str,
) -> User:
    normalized_email = email.strip().lower()

    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise ValueError("Email is already registered")

    user_count = db.query(User).count()
    if user_count == 0 and role != "admin":
        raise ValueError("The first registered user must be an admin")
    if user_count > 0 and role == "admin":
        raise ValueError("Only an existing admin can create additional admin accounts")

    user = User(
        full_name=full_name.strip(),
        email=normalized_email,
        hashed_password=hash_password(password),
        role=role,
        is_active=True,
    )

    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> User | None:
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if user is None or not user.is_active:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    return user
