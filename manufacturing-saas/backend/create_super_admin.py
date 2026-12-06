from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models import User
from app.core.security import hash_password


def create_super_admin():
    db: Session = SessionLocal()

    try:
        email = input("Super Admin email: ").strip().lower()
        name = input("Super Admin name: ").strip()
        password = input("Super Admin password: ")

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("Email already exists. Use another email.")
            return

        user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role="super_admin",
            organization_id=None,
            is_active=True,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        print(f"Super Admin created successfully. User ID: {user.id}")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")

    finally:
        db.close()


if __name__ == "__main__":
    create_super_admin()
