from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.database.connection import get_db
from app.models.user import User
from app.models.profile import UserLearningProfile

router = APIRouter(prefix="/profile", tags=["Learning profile"])

class ProfileUpdate(BaseModel):
    target_language: str = Field(pattern="^(ja|ko|es|en|ne)$")
    ui_language: str = Field(pattern="^(en|ne)$")
    level: str = Field(pattern="^(beginner|intermediate|advanced)$")
    completed_lessons: list[str] = Field(default_factory=list, max_length=2000)
    last_lesson: str | None = Field(default=None, max_length=100)
    progress_data: dict | None = None

@router.get("/learning")
def get_learning_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.get(UserLearningProfile, user.id)
    if not profile:
        return {
            "target_language": "ja",
            "ui_language": "en",
            "level": "beginner",
            "completed_lessons": [],
            "last_lesson": None,
            "progress_data": {},
        }
    return {
        "target_language": profile.target_language,
        "ui_language": profile.ui_language,
        "level": profile.level,
        "completed_lessons": profile.completed_lessons or [],
        "last_lesson": profile.last_lesson,
        "progress_data": profile.progress_data or {},
    }

@router.put("/learning")
def update_learning_profile(payload: ProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.get(UserLearningProfile, user.id)
    if not profile:
        profile = UserLearningProfile(user_id=user.id)
        db.add(profile)
    profile.target_language = payload.target_language
    profile.ui_language = payload.ui_language
    profile.level = payload.level
    profile.completed_lessons = payload.completed_lessons
    profile.last_lesson = payload.last_lesson
    if payload.progress_data is not None:
        profile.progress_data = payload.progress_data
    db.commit()
    return {
        "target_language": profile.target_language,
        "ui_language": profile.ui_language,
        "level": profile.level,
        "completed_lessons": profile.completed_lessons,
        "last_lesson": profile.last_lesson,
        "progress_data": profile.progress_data or {},
    }
