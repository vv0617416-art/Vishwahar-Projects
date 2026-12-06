from app.db.database import SessionLocal
from app.models.user import User

VALID_ROLES = {
    "Admin",
    "Sales Manager",
    "Sales Representative",
}

email = input("Enter registered email: ").strip().lower()
role = input(
    "Enter role (Admin / Sales Manager / Sales Representative): "
).strip()

if role not in VALID_ROLES:
    raise SystemExit("Invalid role. No changes made.")

db = SessionLocal()

try:
    user = db.query(User).filter(User.email == email).first()

    if user is None:
        print("User not found. No changes made.")
    else:
        print(f"Current role: {user.role}")
        print(f"New role: {role}")
        confirm = input("Type YES to confirm: ")

        if confirm == "YES":
            user.role = role
            db.commit()
            print("Role updated successfully.")
        else:
            print("Cancelled. No changes made.")
finally:
    db.close()
