from fastapi import HTTPException

def require_host(user):

    if user.role != "host":
        raise HTTPException(
            status_code=403,
            detail="Only hosts allowed"
        )