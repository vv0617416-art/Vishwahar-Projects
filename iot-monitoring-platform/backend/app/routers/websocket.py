from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.websocket_manager import manager


router = APIRouter(
    tags=["WebSocket"],
)


@router.websocket("/ws/monitor")
async def monitor_devices(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            # Keep the connection open and receive client messages.
            message = await websocket.receive_text()

            if message == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(websocket)