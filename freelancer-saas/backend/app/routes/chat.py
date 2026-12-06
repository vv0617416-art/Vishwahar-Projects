from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import SessionLocal
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.project import Project
from app.models.contract import Contract
from app.core.security import SECRET_KEY, ALGORITHM

from jose import jwt


router = APIRouter(tags=["Chat"])


# =========================
# CONNECTION MANAGER
# =========================

class ConnectionManager:

    def __init__(self):
        self.connections = {}

    async def connect(self, project_id, websocket):

        await websocket.accept()

        if project_id not in self.connections:
            self.connections[project_id] = []

        self.connections[project_id].append(websocket)

    def disconnect(self, project_id, websocket):

        if project_id in self.connections:

            if websocket in self.connections[project_id]:
                self.connections[project_id].remove(websocket)

            if not self.connections[project_id]:
                del self.connections[project_id]

    async def broadcast(self, project_id, data):

        if project_id not in self.connections:
            return

        disconnected = []

        for connection in self.connections[project_id]:

            try:
                await connection.send_json(data)

            except:
                disconnected.append(connection)

        for connection in disconnected:

            if connection in self.connections[project_id]:
                self.connections[project_id].remove(connection)


manager = ConnectionManager()


# =========================
# MARK MESSAGE AS READ
# =========================

@router.put("/messages/{message_id}/read")
def mark_message_read(message_id: int):

    db = SessionLocal()

    try:

        message = db.query(Message).filter(
            Message.id == message_id
        ).first()

        if not message:

            raise HTTPException(
                status_code=404,
                detail="Message not found"
            )

        message.is_read = True

        db.commit()
        db.refresh(message)

        return {
            "message_id": message.id,
            "is_read": True
        }

    finally:

        db.close()


# =========================
# GET UNREAD MESSAGES
# =========================

@router.get("/conversations/{conversation_id}/unread")
def get_unread_messages(conversation_id: int):

    db = SessionLocal()

    try:

        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id,
            Message.is_read == False
        ).order_by(Message.id).all()

        return [
            {
                "id": message.id,
                "conversation_id": message.conversation_id,
                "sender_id": message.sender_id,
                "message": message.message,
                "is_read": message.is_read,
                "created_at": message.created_at
            }
            for message in messages
        ]

    finally:

        db.close()


# =========================
# WEBSOCKET CHAT
# =========================

@router.websocket("/ws/projects/{project_id}")
async def project_chat(
    websocket: WebSocket,
    project_id: int
):

    # =========================
    # GET TOKEN
    # =========================

    token = websocket.query_params.get("token")

    if not token:

        await websocket.close(code=1008)
        return

    # =========================
    # VERIFY TOKEN
    # =========================

    try:

        current_user = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

    except:

        await websocket.close(code=1008)
        return

    user_id = current_user["user_id"]

    db: Session = SessionLocal()

    try:

        # =========================
        # GET PROJECT
        # =========================

        project = db.query(Project).filter(
            Project.id == project_id
        ).first()

        if not project:

            await websocket.close(code=1008)
            return

        # =========================
        # GET ACTIVE CONTRACT
        # =========================

        contract = db.query(Contract).filter(
            Contract.project_id == project_id,
            Contract.status == "Active"
        ).first()

        # =========================
        # AUTHORIZATION
        # =========================

        # Client
        if project.client_id != user_id:

            # Freelancer
            if not contract or contract.freelancer_id != user_id:

                await websocket.close(code=1008)
                return

        # =========================
        # GET CONVERSATION
        # =========================

        conversation = db.query(Conversation).filter(
            Conversation.project_id == project_id
        ).first()

        # =========================
        # CREATE CONVERSATION
        # =========================

        if not conversation:

            if not contract:

                await websocket.close(code=1008)
                return

            conversation = Conversation(
                project_id=project_id,
                client_id=project.client_id,
                freelancer_id=contract.freelancer_id
            )

            db.add(conversation)

            db.commit()

            db.refresh(conversation)

        # =========================
        # CONNECT USER
        # =========================

        await manager.connect(
            project_id,
            websocket
        )

        # =========================
        # SEND MESSAGE HISTORY
        # =========================

        messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.id).all()

        for msg in messages:

            await websocket.send_json({

                "type": "message",

                "id": msg.id,

                "sender_id": msg.sender_id,

                "message": msg.message,

                "is_read": msg.is_read,

                "created_at": msg.created_at
            })

        # =========================
        # ONLINE NOTIFICATION
        # =========================

        await manager.broadcast(
            project_id,
            {
                "type": "online",
                "user_id": user_id
            }
        )

        # =========================
        # CHAT LOOP
        # =========================

        while True:

            data = await websocket.receive_json()

            # =========================
            # TYPING
            # =========================

            if data.get("type") == "typing":

                await manager.broadcast(
                    project_id,
                    {
                        "type": "typing",
                        "user_id": user_id
                    }
                )

                continue

            # =========================
            # READ MESSAGE
            # =========================

            if data.get("type") == "read":

                message_id = data.get("message_id")

                message = db.query(Message).filter(
                    Message.id == message_id,
                    Message.conversation_id == conversation.id
                ).first()

                if message:

                    message.is_read = True

                    db.commit()

                    await manager.broadcast(
                        project_id,
                        {
                            "type": "read",
                            "message_id": message.id,
                            "read_by": user_id,
                            "is_read": True
                        }
                    )

                continue

            # =========================
            # NORMAL MESSAGE
            # =========================

            message_text = data.get("message")

            if not message_text:

                continue

            # =========================
            # SAVE MESSAGE
            # =========================

            new_message = Message(

                conversation_id=conversation.id,

                sender_id=user_id,

                message=message_text,

                is_read=False,

                created_at=datetime.utcnow().isoformat()
            )

            db.add(new_message)

            db.commit()

            db.refresh(new_message)

            # =========================
            # BROADCAST MESSAGE
            # =========================

            await manager.broadcast(
                project_id,
                {
                    "type": "message",

                    "id": new_message.id,

                    "sender_id": new_message.sender_id,

                    "message": new_message.message,

                    "is_read": new_message.is_read,

                    "created_at": new_message.created_at
                }
            )

    # =========================
    # DISCONNECT
    # =========================

    except WebSocketDisconnect:

        manager.disconnect(
            project_id,
            websocket
        )

        await manager.broadcast(
            project_id,
            {
                "type": "offline",
                "user_id": user_id
            }
        )

    finally:

        db.close()  