from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from secrets import token_urlsafe
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from app.core.config import settings
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.database.connection import get_db
from app.models.profile import UserLearningProfile
from app.models.user import User
from app.schemas.auth import RegisterRequest, LoginRequest, ProfileNameUpdate, TokenResponse, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

DEMO_SEED_PROGRESS = {
    "xp": 85,
    "streak": 5,
    "daily_minutes": 13,
    "languages": {
        "ja": {
            "level": "beginner",
            "completed_lessons": ["ja-1", "ja-2"],
            "last_lesson": "ja-3",
            "last_step": 0,
            "test_history": [
                {
                    "lesson_id": "ja-1",
                    "lesson_number": 1,
                    "lesson_title": "Introduction to Japanese",
                    "score": 100,
                    "correct": 4,
                    "total": 4,
                    "duration_sec": 32,
                    "date": "2026-12-14",
                },
                {
                    "lesson_id": "ja-2",
                    "lesson_number": 2,
                    "lesson_title": "Basic Hiragana: The 5 Vowels (あいうえお)",
                    "score": 75,
                    "correct": 3,
                    "total": 4,
                    "duration_sec": 41,
                    "date": "2026-12-15",
                },
            ],
            "practiced_items": [],
        }
    },
}

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=payload.name.strip(), email=email, hashed_password=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(str(user.id)), user=user)

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")
    return TokenResponse(access_token=create_access_token(str(user.id)), user=user)

@router.post("/demo", response_model=TokenResponse)
def demo_login(db: Session = Depends(get_db)):
    email = "demo@polyglot.ai"
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        user = User(
            name="Aarav Sharma (Demo)",
            email=email,
            hashed_password=hash_password(token_urlsafe(32)),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    profile = db.get(UserLearningProfile, user.id)
    if not profile:
        profile = UserLearningProfile(
            user_id=user.id,
            target_language="ja",
            ui_language="en",
            level="beginner",
            completed_lessons=["ja:ja-1", "ja:ja-2"],
            last_lesson="ja:ja-3",
            progress_data=DEMO_SEED_PROGRESS,
        )
        db.add(profile)
        db.commit()
    return TokenResponse(access_token=create_access_token(str(user.id)), user=user)

@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=UserResponse)
def update_me(payload: ProfileNameUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    current_user.name = payload.name.strip()
    db.commit()
    db.refresh(current_user)
    return current_user


class GoogleCredential(BaseModel):
    credential: str

@router.post("/google", response_model=TokenResponse)
def google_login(payload: GoogleCredential, db: Session = Depends(get_db)):
    if not settings.google_client_id:
        raise HTTPException(status_code=503, detail="Google sign-in is not configured. Set GOOGLE_CLIENT_ID in backend/.env.")
    try:
        claims = id_token.verify_oauth2_token(payload.credential, google_requests.Request(), settings.google_client_id)
    except Exception:
        raise HTTPException(status_code=401, detail="Google credential could not be verified")
    email = str(claims.get("email", "")).lower()
    if not email or not claims.get("email_verified"):
        raise HTTPException(status_code=401, detail="A verified Google email is required")
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        user = User(name=(claims.get("name") or email.split("@")[0])[:100], email=email, hashed_password=hash_password(token_urlsafe(48)))
        db.add(user); db.commit(); db.refresh(user)
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")
    return TokenResponse(access_token=create_access_token(str(user.id)), user=user)
