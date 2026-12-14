
"""Base class for all SQLAlchemy database models."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base for database models."""

    pass
