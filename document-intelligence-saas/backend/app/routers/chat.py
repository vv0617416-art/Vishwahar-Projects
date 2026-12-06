
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from openai import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    RateLimitError,
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.chat import (
    ChatAnswer,
    ChatMessageResponse,
    ChatQuestion,
    ChatSessionCreate,
)
from app.services.chat_service import (
    AIConfigurationError,
    answer_question,
    create_chat_session,
    get_chat_messages,
)
from app.services.workspace_service import get_workspace_for_user

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"],
)


@router.post(
    "/sessions",
    status_code=status.HTTP_201_CREATED,
)
def create_session(
    request: ChatSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workspace = get_workspace_for_user(
        db,
        request.workspace_id,
        current_user.id,
    )

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found",
        )

    try:
        session = create_chat_session(
            db=db,
            workspace_id=request.workspace_id,
            user_id=current_user.id,
            title=request.title,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    return {
        "id": session.id,
        "workspace_id": session.workspace_id,
        "title": session.title,
        "created_at": session.created_at,
    }


@router.post(
    "/sessions/{session_id}/messages",
    response_model=ChatAnswer,
)
def ask_question(
    session_id: int,
    request: ChatQuestion,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return answer_question(
            db=db,
            session_id=session_id,
            user_id=current_user.id,
            question=request.question,
            document_ids=request.document_ids,
            collection_id=request.collection_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except AIConfigurationError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is not configured",
        )

    except RateLimitError as exc:
        print('OpenAI RateLimitError details:', str(exc))
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="AI request limit reached. Please try again later.",
        )

    except APITimeoutError:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="AI request timed out. Please try again.",
        )

    except APIConnectionError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not connect to the AI provider",
        )

    except APIStatusError:
        logger.exception("AI provider returned an API status error")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI provider could not complete the request",
        )

    except Exception:
        logger.exception(
            "Unexpected AI question-answering failure"
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI service failed. Please try again later.",
        )


@router.get(
    "/sessions/{session_id}/messages",
    response_model=list[ChatMessageResponse],
)
def get_session_messages(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_chat_messages(
            db=db,
            session_id=session_id,
            user_id=current_user.id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

