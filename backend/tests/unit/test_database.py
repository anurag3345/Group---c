
"""Tests for Polyglot AI database models and relationships."""

import pytest

from sqlalchemy import create_engine, event, inspect
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.models import (
    User,
    LearningActivity,
    Document,
    ConversationSession,
    ConversationMessage,
)


@pytest.fixture
def db_session():
    """Create an isolated in-memory SQLite database for each test."""

    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(test_engine, "connect")
    def enable_foreign_keys(connection, record):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=test_engine)

    TestingSessionLocal = sessionmaker(
        bind=test_engine,
        autoflush=False,
        expire_on_commit=False,
    )

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=test_engine)
        test_engine.dispose()


def test_all_database_tables_exist(db_session):
    """Verify that all five database tables are registered."""

    table_names = inspect(db_session.bind).get_table_names()

    expected_tables = {
        "users",
        "learning_activities",
        "documents",
        "conversation_sessions",
        "conversation_messages",
    }

    assert set(table_names) == expected_tables


def test_create_and_retrieve_user(db_session):
    """Verify that a user can be created and retrieved."""

    user = User(
        full_name="Test Student",
        email="student@example.com",
        password_hash="test_hashed_password",
    )

    db_session.add(user)
    db_session.commit()

    retrieved_user = db_session.query(User).filter_by(
        email="student@example.com"
    ).first()

    assert retrieved_user is not None
    assert retrieved_user.full_name == "Test Student"
    assert retrieved_user.is_active is True
    assert retrieved_user.password_hash == "test_hashed_password"


def test_save_related_records(db_session):
    """Verify that learning, documents, and conversations
    are correctly associated with a user.
    """

    user = User(
        full_name="Learning Student",
        email="learning@example.com",
        password_hash="test_hash",
    )

    db_session.add(user)
    db_session.flush()

    activity = LearningActivity(
        user_id=user.id,
        activity_type="translation",
        source_language="English",
        target_language="Nepali",
        input_text="Good morning",
        output_text="शुभ प्रभात",
    )

    document = Document(
        user_id=user.id,
        filename="lesson.pdf",
        file_type="pdf",
        file_size_bytes=1024,
        storage_path="storage/uploads/lesson.pdf",
        extracted_text="Sample lesson content",
    )

    conversation = ConversationSession(
        user_id=user.id,
        topic="Daily conversation",
        practice_type="general",
        language="English",
        difficulty_level="beginner",
    )

    db_session.add_all([activity, document, conversation])
    db_session.flush()

    message = ConversationMessage(
        session_id=conversation.id,
        role="user",
        content="Hello!",
    )

    assistant_message = ConversationMessage(
        session_id=conversation.id,
        role="assistant",
        content="Hello! How are you?",
    )

    db_session.add_all([message, assistant_message])
    db_session.commit()

    saved_user = db_session.query(User).filter_by(
        email="learning@example.com"
    ).first()

    assert len(saved_user.learning_activities) == 1
    assert len(saved_user.documents) == 1
    assert len(saved_user.conversation_sessions) == 1

    saved_conversation = saved_user.conversation_sessions[0]

    assert len(saved_conversation.messages) == 2
    assert saved_conversation.messages[0].role == "user"
    assert saved_conversation.messages[1].role == "assistant"


def test_user_deletion_removes_related_records(db_session):
    """Verify that deleting a user cascades to related records."""

    user = User(
        full_name="Delete Test",
        email="delete@example.com",
        password_hash="test_hash",
    )

    db_session.add(user)
    db_session.flush()

    activity = LearningActivity(
        user_id=user.id,
        activity_type="grammar",
        input_text="I am learning.",
        output_text="Grammar explanation",
    )

    conversation = ConversationSession(
        user_id=user.id,
        practice_type="interview",
        language="English",
        difficulty_level="intermediate",
    )

    db_session.add_all([activity, conversation])
    db_session.flush()

    message = ConversationMessage(
        session_id=conversation.id,
        role="user",
        content="Tell me about yourself.",
    )

    db_session.add(message)
    db_session.commit()

    db_session.delete(user)
    db_session.commit()

    assert db_session.query(User).count() == 0
    assert db_session.query(LearningActivity).count() == 0
    assert db_session.query(ConversationSession).count() == 0
    assert db_session.query(ConversationMessage).count() == 0


def test_duplicate_email_is_rejected(db_session):
    """Verify that duplicate email addresses are not allowed."""

    first_user = User(
        email="duplicate@example.com",
        password_hash="hash_one",
    )

    second_user = User(
        email="duplicate@example.com",
        password_hash="hash_two",
    )

    db_session.add(first_user)
    db_session.commit()

    db_session.add(second_user)

    with pytest.raises(IntegrityError):
        db_session.commit()

    db_session.rollback()

    assert db_session.query(User).count() == 1
