from typing import Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models.user import User




security = HTTPBearer()



def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:

    token = credentials.credentials

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError):
        raise credentials_exception

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise credentials_exception

    return user




def require_roles(*allowed_roles: str) -> Callable:

    def role_checker(
        current_user: User = Depends(get_current_user)
    ) -> User:

        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action"
            )

        return current_user

    return role_checker




organization_admin_only = require_roles(
    "organization_admin"
)


admin_only = organization_admin_only

admin_or_warehouse_manager = require_roles(
    "organization_admin",
    "warehouse_manager"
)

admin_or_sales_executive = require_roles(
    "organization_admin",
    "sales_executive"
)


admin_or_sales_or_warehouse_manager = require_roles(
    "organization_admin",
    "sales_executive",
    "warehouse_manager"
)

purchase_order_roles = require_roles(
    "organization_admin",
    "warehouse_manager",
    "supplier",
)


admin_or_supplier = require_roles(
    "organization_admin",
    "supplier",
)


purchase_order_receive_roles = require_roles(
    "organization_admin",
    "warehouse_manager",
)




def ensure_warehouse_access(
    warehouse_id: int,
    current_user: User
) -> None:

   
    if current_user.role == "organization_admin":
        return

   
    if current_user.role == "warehouse_manager":

        if current_user.warehouse_id != warehouse_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage your assigned warehouse"
            )

        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have warehouse management permission"
    )