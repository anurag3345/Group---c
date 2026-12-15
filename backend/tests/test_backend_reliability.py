import pytest
from sqlalchemy import create_engine, event, text
from sqlalchemy.pool import StaticPool

from app.api.deps import _resolve_user
from app.services.ai_service import AIService, AIServiceError
from app.services.prompt_service import conversation_prompt


def test_invalid_jwt_subject_is_rejected(monkeypatch):
    from app.api import deps

    monkeypatch.setattr(
        deps,
        "decode_access_token",
        lambda token: "not-a-number",
    )

    with pytest.raises(Exception) as exc:
        _resolve_user("valid-signature-but-invalid-subject", None)

    assert getattr(exc.value, "status_code", None) == 401


def test_expired_or_invalid_token_is_rejected(monkeypatch):
    from app.api import deps

    monkeypatch.setattr(
        deps,
        "decode_access_token",
        lambda token: None,
    )

    with pytest.raises(Exception) as exc:
        _resolve_user("invalid-token", None)

    assert getattr(exc.value, "status_code", None) == 401


def test_sqlite_foreign_key_enforcement():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, record):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    with engine.begin() as connection:
        connection.execute(
            text("CREATE TABLE users (id INTEGER PRIMARY KEY)")
        )
        connection.execute(
            text(
                "CREATE TABLE activities ("
                "id INTEGER PRIMARY KEY, "
                "user_id INTEGER REFERENCES users(id)"
                ")"
            )
        )

        with pytest.raises(Exception):
            connection.execute(
                text("INSERT INTO activities (user_id) VALUES (999)")
            )

    engine.dispose()


def test_conversation_prompt_includes_previous_messages():
    prompt = conversation_prompt(
        message="How do I say thank you?",
        language="ja",
        topic="greetings",
        mode="conversation",
        history=[
            {"role": "user", "content": "こんにちは"},
            {"role": "assistant", "content": "こんにちは！"},
        ],
    )

    assert "PREVIOUS CONVERSATION" in prompt
    assert "こんにちは" in prompt
    assert "How do I say thank you?" in prompt


def test_ai_json_parser_handles_markdown_fences():
    result = AIService._extract_json_object(
        '```json\n{"translation": "こんにちは"}\n```'
    )

    assert result == {"translation": "こんにちは"}


def test_ai_json_parser_handles_introductory_text():
    result = AIService._extract_json_object(
        'Here is the result:\n{"summary": "A short summary"}'
    )

    assert result == {"summary": "A short summary"}


def test_ai_json_parser_rejects_invalid_json():
    with pytest.raises(ValueError):
        AIService._extract_json_object("This is not JSON")