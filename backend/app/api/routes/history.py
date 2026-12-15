from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.database.connection import get_db
from app.models.activity import LearningActivity, ConversationMessage, DocumentRecord
from app.models.user import User

router = APIRouter(prefix="/history", tags=["Learning History"])

@router.get("/learning")
def learning_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(select(LearningActivity).where(LearningActivity.user_id == user.id).order_by(LearningActivity.created_at.desc()).limit(100)).all()
    return [{"id": x.id, "type": x.activity_type, "input": x.input_text, "result": x.result, "created_at": x.created_at} for x in rows]

@router.get("/conversations/{session_id}")
def conversation_history(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(select(ConversationMessage).where(ConversationMessage.user_id == user.id, ConversationMessage.session_id == session_id).order_by(ConversationMessage.created_at)).all()
    return [{"role": x.role, "content": x.content, "created_at": x.created_at} for x in rows]

@router.get("/documents")
def document_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(select(DocumentRecord).where(DocumentRecord.user_id == user.id).order_by(DocumentRecord.created_at.desc()).limit(100)).all()
    return [{"id": x.id, "filename": x.filename, "created_at": x.created_at} for x in rows]
