from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.database.base import Base
from app.database.connection import engine
from app.models import user, activity, profile  # noqa: F401 - register SQLAlchemy models
from app.api.routes import auth, translation, learning, conversation, reading, history, health, dataset, profile
from app.services.dataset_service import build_dataset_index
from sqlalchemy import inspect, text

# Starter convenience only. For team/production work, use Alembic migrations.
Base.metadata.create_all(bind=engine)

# SQLite create_all does not alter existing tables. Add the resume column for
# installations created before last_lesson was introduced.
if settings.database_url.startswith("sqlite"):
    inspector = inspect(engine)
    if "user_learning_profiles" in inspector.get_table_names():
        columns = {column["name"] for column in inspector.get_columns("user_learning_profiles")}
        with engine.begin() as connection:
            if "last_lesson" not in columns:
                connection.execute(text("ALTER TABLE user_learning_profiles ADD COLUMN last_lesson VARCHAR(100)"))
            if "progress_data" not in columns:
                connection.execute(text("ALTER TABLE user_learning_profiles ADD COLUMN progress_data JSON DEFAULT '{}'"))

build_dataset_index()

app = FastAPI(title=settings.app_name, version="0.1.0", description="Multilingual learning and reading assistant API")
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
prefix = settings.api_v1_prefix
for router in [auth.router, translation.router, learning.router, conversation.router,
               reading.router, history.router, dataset.router, profile.router]:
    app.include_router(router, prefix=prefix)
app.include_router(health.router)

@app.get("/")
def root():
    return {"message": "Welcome to Polyglot AI API", "docs": "/docs", "health": "/health"}
