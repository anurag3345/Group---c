from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.database.connection import get_db
from app.models.activity import ConversationMessage
from app.schemas.learning import ConversationRequest, SUPPORTED_LANGUAGES
from app.services.ai_service import ai_service, AIServiceError
from app.services.prompt_service import conversation_prompt


router = APIRouter(
    prefix="/conversation",
    tags=["Conversation Practice"],
)


@router.post("/message")
def send_message(
    payload: ConversationRequest,
    db: Session = Depends(get_db),
    user=Depends(get_optional_user),
):
    if payload.language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported language")

    if payload.mode not in {"conversation", "interview"}:
        raise HTTPException(
            422,
            "Mode must be conversation or interview",
        )

    session_id = payload.session_id or str(uuid4())
    uid = user.id if user else None

    history_query = (
        select(ConversationMessage)
        .where(
            ConversationMessage.session_id == session_id,
            ConversationMessage.user_id == uid,
        )
        .order_by(ConversationMessage.created_at.desc(), ConversationMessage.id.desc())
        .limit(10)
    )

    previous_messages = list(db.scalars(history_query))
    previous_messages.reverse()

    history = [
        {
            "role": item.role,
            "content": item.content,
        }
        for item in previous_messages
    ]

    try:
        reply = ai_service.generate(
            conversation_prompt(
                payload.message,
                payload.language,
                payload.topic,
                payload.mode,
                history,
            )
        )
    except AIServiceError:
        raise HTTPException(
            status_code=503,
            detail="The AI service is temporarily unavailable. Please try again.",
        )

    db.add_all(
        [
            ConversationMessage(
                user_id=uid,
                session_id=session_id,
                role="user",
                content=payload.message,
            ),
            ConversationMessage(
                user_id=uid,
                session_id=session_id,
                role="assistant",
                content=reply,
            ),
        ]
    )

    db.commit()

    return {
        "session_id": session_id,
        "reply": reply,
    }