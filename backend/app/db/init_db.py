
"""Initialize database tables."""

from app.db.base import Base
from app.db.session import engine
from app import models  # noqa: F401


def create_tables():
    """Create all registered database tables."""
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    create_tables()
    print("Database tables created successfully.")
