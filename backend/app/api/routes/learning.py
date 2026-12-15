from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_optional_user
from app.database.connection import get_db
from app.models.activity import LearningActivity
from app.schemas.learning import TextRequest, SUPPORTED_LANGUAGES
from app.services.ai_service import ai_service, AIServiceError
from app.services.prompt_service import learning_prompt

router = APIRouter(prefix="/learning", tags=["Multilingual Learning"])

@router.post("/{task}")
def learning_task(task: str, payload: TextRequest, db: Session = Depends(get_db), user=Depends(get_optional_user)):
    if task not in {"vocabulary", "grammar", "correction", "quiz"}:
        raise HTTPException(404, "Unknown learning task")
    if payload.language not in SUPPORTED_LANGUAGES or payload.explanation_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported language")
    if payload.difficulty.lower() not in {"easy", "medium", "hard"}:
        raise HTTPException(422, "Difficulty must be easy, medium or hard")
    try:
        result = ai_service.generate_json(learning_prompt(task, payload.text, payload.language, payload.explanation_language, payload.difficulty.lower()))
    except AIServiceError as exc:
        raise HTTPException(503, str(exc))
    if user:
        db.add(LearningActivity(user_id=user.id, activity_type=task,
            source_language=payload.language, input_text=payload.text, result=result))
        db.commit()
    return result
