from app.db.database import SessionLocal
from app.models.user import User

ADMIN_EMAIL = "vishwa@gmail.com"

db = SessionLocal()

try:
    user = db.query(User).filter(
        User.email == ADMIN_EMAIL
    ).first()

    if user is None:
        print("User not found. No changes made.")
    else:
        print(f"Current role: {user.role}")
        confirm = input(
            f"Promote {user.email} to Admin? Type YES to confirm: "
        )

        if confirm == "YES":
            user.role = "Admin"
            db.commit()
            print("Role updated to Admin successfully.")
        else:
            print("Cancelled. No changes made.")
finally:
    db.close()
