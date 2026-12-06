from sqlalchemy.orm import Session

from app.core.database import Base, engine, SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole


Base.metadata.create_all(bind=engine)

db: Session = SessionLocal()

try:

    email = input("Enter Admin Email: ").strip().lower()

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        print("Admin email already exists")

    else:

        full_name = input("Enter Admin Name: ").strip()

        password = "123456"

        admin = User(
            full_name=full_name,
            email=email,
            hashed_password=hash_password(password),
            role=UserRole.ADMIN
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully")
        print("Email:", email)
        print("Password:", password)

finally:
    db.close()