from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.database.connection import get_db
from app.models.activity import (
    ConversationMessage,
    DocumentChatSession,
    DocumentRecord,
)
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

    uid = user.id if user else None
    document = None

    if payload.document_id is not None:
        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Please sign in to chat about your PDF.",
            )

        document = db.get(DocumentRecord, payload.document_id)

        if document is None or document.user_id != user.id:
            raise HTTPException(
                status_code=404,
                detail="Document not found.",
            )

        if payload.session_id:
            session = db.get(
                DocumentChatSession,
                payload.session_id,
            )

            if (
                session is None
                or session.user_id != user.id
                or session.document_id != document.id
            ):
                raise HTTPException(
                    status_code=404,
                    detail="Document conversation not found.",
                )

            session_id = session.session_id
        else:
            session_id = str(uuid4())

            db.add(
                DocumentChatSession(
                    session_id=session_id,
                    user_id=user.id,
                    document_id=document.id,
                )
            )
            db.flush()

    else:
        session_id = payload.session_id or str(uuid4())

        # A document session must always be used with its document ID.
        if db.get(DocumentChatSession, session_id):
            raise HTTPException(
                status_code=400,
                detail="This conversation belongs to a PDF. Please include its document ID.",
            )

    history_query = (
        select(ConversationMessage)
        .where(
            ConversationMessage.session_id == session_id,
            ConversationMessage.user_id == uid,
        )
        .order_by(
            ConversationMessage.created_at.desc(),
            ConversationMessage.id.desc(),
        )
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
        prompt = conversation_prompt(
            payload.message,
            payload.language,
            (
                f"Questions about the PDF: {document.filename}"
                if document
                else payload.topic
            ),
            payload.mode,
            history,
            document_text=document.extracted_text if document else None,
            document_filename=document.filename if document else None,
        )

        reply = ai_service.generate(prompt)

    except AIServiceError:
        db.rollback()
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