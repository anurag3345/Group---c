from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_optional_user
from app.database.connection import get_db
from app.models.activity import LearningActivity
from app.schemas.learning import TranslationRequest, SUPPORTED_LANGUAGES
from app.services.ai_service import ai_service, AIServiceError
from app.services.prompt_service import translation_prompt

router = APIRouter(prefix="/translation", tags=["Multilingual Learning"])

@router.post("/")
def translate(payload: TranslationRequest, db: Session = Depends(get_db), user=Depends(get_optional_user)):
    if payload.target_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported target language")
    if payload.source_language != "auto" and payload.source_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported source language")
    try:
        result = ai_service.generate_json(translation_prompt(payload.text, payload.source_language, payload.target_language))
    except AIServiceError as exc:
        raise HTTPException(503, str(exc))
    if user:
        db.add(LearningActivity(user_id=user.id, activity_type="translation",
            source_language=payload.source_language, target_language=payload.target_language,
            input_text=payload.text, result=result))
        db.commit()
    return result
