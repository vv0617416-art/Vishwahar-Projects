from fastapi import Depends, HTTPException, status

from app.routes.auth import get_current_user


def require_role(roles):
    """
    Usage:

    current_user = Depends(require_role(["admin"]))

    current_user = Depends(require_role(["admin", "instructor"]))

    current_user = Depends(require_role(["student"]))
    """

    def role_checker(current_user=Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Permission denied",
            )
        return current_user

    return role_checker