from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    WebSocket,
    WebSocketDisconnect,
)
from jose import JWTError, jwt
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal, get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.services.websocket_service import manager


router = APIRouter(tags=["WebSocket Notifications"])


class WebSocketTestMessage(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=500,
    )


def authenticate_websocket(
    token: str,
    db: Session,
) -> User | None:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )

        user_id = payload.get("sub")

        if user_id is None:
            return None

        user = (
            db.query(User)
            .filter(
                User.id == int(user_id),
                User.is_active.is_(True),
            )
            .first()
        )

        return user

    except (JWTError, ValueError, TypeError):
        return None


@router.websocket("/ws/notifications")
async def notification_websocket(websocket: WebSocket):
    token = websocket.query_params.get("token")

    if not token:
        await websocket.close(code=1008)
        return

    db: Session = SessionLocal()

    try:
        user = authenticate_websocket(token, db)

        if user is None:
            await websocket.close(code=1008)
            return

        user_id = user.id

        await manager.connect(user_id, websocket)

        try:
            while True:
                await websocket.receive_text()

        except WebSocketDisconnect:
            manager.disconnect(user_id, websocket)

    finally:
        db.close()


@router.get("/ws/notifications/status")
def websocket_status(
    current_user: User = Depends(get_current_user),
):
    active = bool(
        manager.active_connections.get(current_user.id)
    )

    return {
        "user_id": current_user.id,
        "connected": active,
        "message": (
            "WebSocket is connected"
            if active
            else "No active WebSocket connection"
        ),
    }


@router.post("/ws/notifications/test")
async def send_test_notification(
    payload: WebSocketTestMessage,
    current_user: User = Depends(get_current_user),
):
    connections = manager.active_connections.get(
        current_user.id,
        [],
    )

    if not connections:
        raise HTTPException(
            status_code=409,
            detail=(
                "No active WebSocket connection for this user. "
                "Connect to /ws/notifications first."
            ),
        )

    message = {
        "type": "TEST_NOTIFICATION",
        "user_id": current_user.id,
        "message": payload.message,
    }

    await manager.send_to_user(
        current_user.id,
        message,
    )

    return {
        "message": "Test notification sent",
        "user_id": current_user.id,
        "connections": len(
            manager.active_connections.get(
                current_user.id,
                [],
            )
        ),
    }