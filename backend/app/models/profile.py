from sqlalchemy import ForeignKey, JSON, String
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base

class UserLearningProfile(Base):
    __tablename__ = "user_learning_profiles"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    target_language: Mapped[str] = mapped_column(String(10), default="ja", nullable=False)
    ui_language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)
    level: Mapped[str] = mapped_column(String(20), default="beginner", nullable=False)
    completed_lessons: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    last_lesson: Mapped[str | None] = mapped_column(String(100), nullable=True)
    progress_data: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
