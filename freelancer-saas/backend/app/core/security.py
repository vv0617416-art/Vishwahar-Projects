from passlib.context import CryptContext
from jose import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

SECRET_KEY = "mysecretkey"
ALGORITHM = "HS256"

security = HTTPBearer()


# Password Hash
def hash_password(password):
    return pwd_context.hash(password)


# Password Verify
def verify_password(password, hashed_password):
    return pwd_context.verify(password, hashed_password)


# Create JWT Token
def create_token(user_id, role):
    data = {
        "user_id": user_id,
        "role": role
    }

    return jwt.encode(
        data,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# Get Current User
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        data = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        return data

    except:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# Check User Role
def check_role(required_role, current_user):

    if current_user["role"] != required_role:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user