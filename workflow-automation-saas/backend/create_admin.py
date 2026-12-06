
import getpass

from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password


def create_admin():
    db: Session = SessionLocal()

    try:
        name = input("Enter admin name: ").strip()
        email = input("Enter admin email: ").strip().lower()
        password = getpass.getpass("Enter admin password: ")

        if not name or not email or not password:
            print("Name, email, and password are required.")
            return

        if len(password) < 8:
            print("Password must contain at least 8 characters.")
            return

        existing_user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        if existing_user:
            print("A user with this email already exists.")
            print("No account was changed.")
            return

        admin = User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role="admin",
            is_active=True,
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("\nAdmin created successfully!")
        print(f"Admin ID: {admin.id}")
        print(f"Name: {admin.name}")
        print(f"Email: {admin.email}")
        print(f"Role: {admin.role}")

    except Exception as error:
        db.rollback()
        print(f"Unable to create admin: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
