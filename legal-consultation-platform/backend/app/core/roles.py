from fastapi import Depends
from fastapi import HTTPException

from app.core.auth import get_current_user


def role_required(required_role: str):

    def checker(current_user=Depends(get_current_user)):

        if current_user.role != required_role:

            raise HTTPException(
                status_code=403,
                detail="Permission denied"
            )

        return current_user

    return checker