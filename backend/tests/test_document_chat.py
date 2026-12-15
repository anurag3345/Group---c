
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.api.deps import get_optional_user
from app.database.base import Base
from app.database.connection import get_db
from app.models.activity import (
    ConversationMessage,
    DocumentChatSession,
    DocumentRecord,
)
from app.models.user import User


@pytest.fixture
def document_chat_environment(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )

    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    owner = User(
        name="Document Owner",
        email="owner@example.com",
        hashed_password="test-password",
    )
    other_user = User(
        name="Other User",
        email="other@example.com",
        hashed_password="test-password",
    )

    db.add_all([owner, other_user])
    db.commit()
    db.refresh(owner)
    db.refresh(other_user)

    document = DocumentRecord(
        user_id=owner.id,
        filename="physics-notes.pdf",
        file_type="pdf",
        file_size_bytes=100,
        storage_path="",
        processing_status="completed",
        extracted_text="Newton's second law states that force equals mass multiplied by acceleration.",
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    current_user = {"user": owner}

    def override_db():
        yield db

    def override_user():
        return current_user["user"]

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_optional_user] = override_user

    generated_prompts = []

    def fake_generate(prompt):
        generated_prompts.append(prompt)
        return "According to the document, force equals mass multiplied by acceleration."

    monkeypatch.setattr(
        "app.api.routes.conversation.ai_service.generate",
        fake_generate,
    )

    client = TestClient(app)

    yield {
        "client": client,
        "db": db,
        "owner": owner,
        "other_user": other_user,
        "document": document,
        "current_user": current_user,
        "generated_prompts": generated_prompts,
        "endpoint": str(app.url_path_for("send_message")),
    }

    app.dependency_overrides.clear()
    db.close()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def test_document_chat_requires_authentication(document_chat_environment):
    env = document_chat_environment
    env["current_user"]["user"] = None

    response = env["client"].post(
        env["endpoint"],
        json={
            "message": "What does the document say about force?",
            "language": "en",
            "mode": "conversation",
            "document_id": env["document"].id,
        },
    )

    assert response.status_code == 401
    assert "sign in" in response.json()["detail"].lower()


def test_owner_can_start_document_conversation(document_chat_environment):
    env = document_chat_environment

    response = env["client"].post(
        env["endpoint"],
        json={
            "message": "Explain the second law.",
            "language": "en",
            "mode": "conversation",
            "document_id": env["document"].id,
        },
    )

    assert response.status_code == 200

    data = response.json()
    assert data["session_id"]
    assert "force equals mass" in data["reply"].lower()

    session = env["db"].get(
        DocumentChatSession,
        data["session_id"],
    )

    assert session is not None
    assert session.user_id == env["owner"].id
    assert session.document_id == env["document"].id

    assert "Newton's second law" in env["generated_prompts"][0]


def test_other_user_cannot_access_document(document_chat_environment):
    env = document_chat_environment
    env["current_user"]["user"] = env["other_user"]

    response = env["client"].post(
        env["endpoint"],
        json={
            "message": "Summarize this document.",
            "language": "en",
            "mode": "conversation",
            "document_id": env["document"].id,
        },
    )

    assert response.status_code == 404
    assert env["generated_prompts"] == []


def test_document_session_must_match_document(document_chat_environment):
    env = document_chat_environment

    first_session = DocumentChatSession(
        session_id="existing-document-session",
        user_id=env["owner"].id,
        document_id=env["document"].id,
    )

    another_document = DocumentRecord(
        user_id=env["owner"].id,
        filename="chemistry-notes.pdf",
        file_type="pdf",
        file_size_bytes=100,
        storage_path="",
        processing_status="completed",
        extracted_text="Chemical reactions involve changes in substances.",
    )

    env["db"].add_all([first_session, another_document])
    env["db"].commit()
    env["db"].refresh(another_document)

    response = env["client"].post(
        env["endpoint"],
        json={
            "message": "Explain this document.",
            "language": "en",
            "mode": "conversation",
            "document_id": another_document.id,
            "session_id": "existing-document-session",
        },
    )

    assert response.status_code == 404
    assert env["generated_prompts"] == []


def test_follow_up_message_reuses_document_session(document_chat_environment):
    env = document_chat_environment

    first_response = env["client"].post(
        env["endpoint"],
        json={
            "message": "What is Newton's second law?",
            "language": "en",
            "mode": "conversation",
            "document_id": env["document"].id,
        },
    )

    assert first_response.status_code == 200
    session_id = first_response.json()["session_id"]

    second_response = env["client"].post(
        env["endpoint"],
        json={
            "message": "Can you explain it more simply?",
            "language": "en",
            "mode": "conversation",
            "document_id": env["document"].id,
            "session_id": session_id,
        },
    )

    assert second_response.status_code == 200
    assert second_response.json()["session_id"] == session_id

    messages = (
        env["db"].query(ConversationMessage)
        .filter_by(session_id=session_id)
        .order_by(ConversationMessage.id)
        .all()
    )

    assert len(messages) == 4
    assert messages[0].role == "user"
    assert messages[2].content == "Can you explain it more simply?"

    assert len(env["generated_prompts"]) == 2
    assert "Newton's second law" in env["generated_prompts"][1]


def test_general_conversation_still_works(document_chat_environment):
    env = document_chat_environment

    response = env["client"].post(
        env["endpoint"],
        json={
            "message": "Help me practice English.",
            "language": "en",
            "topic": "Daily conversation",
            "mode": "conversation",
        },
    )

    assert response.status_code == 200
    assert response.json()["session_id"]
    assert len(env["generated_prompts"]) == 1
    assert "<document_content>" not in env["generated_prompts"][0]

