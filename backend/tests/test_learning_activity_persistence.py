from datetime import datetime, timedelta, timezone

import pytest
import fitz
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user, get_optional_user
from app.database.base import Base
from app.database.connection import get_db
from app.main import app
from app.models.activity import DocumentRecord, LearningActivity
from app.models.user import User
from app.services.ai_service import AIService, AIServiceError


@pytest.fixture
def activity_environment(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = session_factory()
    user = User(
        name="Activity Test User",
        email="activity-test@example.com",
        hashed_password="test-password",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    current_user = {"user": None}

    def override_db():
        yield db

    def override_user():
        return current_user["user"]

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_optional_user] = override_user
    app.dependency_overrides[get_current_user] = override_user
    monkeypatch.setattr(
        "app.services.ai_service.ai_service.generate_json",
        lambda prompt: {"generated": "test response"},
    )
    monkeypatch.setattr(
        "app.api.routes.dataset.get_examples",
        lambda language, limit=6: [
            {
                "source_text": "Good morning.",
                "target_text": "おはようございます。",
            }
        ],
    )

    yield {
        "client": TestClient(app),
        "db": db,
        "engine": engine,
        "session_factory": session_factory,
        "user": user,
        "current_user": current_user,
    }

    app.dependency_overrides.clear()
    db.close()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.mark.parametrize(
    ("value", "stored"),
    [
        ({"translation": "こんにちは"}, '{"translation": "こんにちは"}'),
        ([{"term": "こんにちは"}], '[{"term": "こんにちは"}]'),
        ("true", '__polyglot_result_v1__:string:"true"'),
        ("123", '__polyglot_result_v1__:string:"123"'),
        ("null", '__polyglot_result_v1__:string:"null"'),
        (None, "__polyglot_result_v1__:null"),
    ],
)
def test_result_serializes_and_round_trips_through_sqlite(
    activity_environment,
    value,
    stored,
):
    env = activity_environment
    activity = LearningActivity(
        user_id=env["user"].id,
        activity_type="test",
        input_text="input",
        result=value,
    )
    env["db"].add(activity)
    env["db"].commit()
    activity_id = activity.id
    env["db"].expunge_all()

    loaded = env["db"].get(LearningActivity, activity_id)
    assert loaded.output_text == stored
    assert loaded.result == value


@pytest.mark.parametrize("legacy_text", ["ordinary legacy output", "true", "123", "null"])
def test_legacy_text_is_returned_without_scalar_coercion(
    activity_environment,
    legacy_text,
):
    env = activity_environment
    activity = LearningActivity(
        user_id=env["user"].id,
        activity_type="legacy",
        input_text="input",
        output_text=legacy_text,
    )
    env["db"].add(activity)
    env["db"].commit()
    activity_id = activity.id
    env["db"].expunge_all()

    loaded = env["db"].get(LearningActivity, activity_id)
    assert loaded.output_text == legacy_text
    assert loaded.result == legacy_text


def test_history_endpoint_returns_structured_and_legacy_results(activity_environment):
    env = activity_environment
    results = [
        {"answer": "yes"},
        ["one", "two"],
        "plain response",
        None,
        "legacy text",
    ]
    base_time = datetime.now(timezone.utc)
    for index, result in enumerate(results):
        activity = LearningActivity(
            user_id=env["user"].id,
            activity_type=f"result_{index}",
            input_text=f"input_{index}",
            result=result,
            created_at=base_time + timedelta(seconds=index),
        )
        env["db"].add(activity)
    env["db"].add(
        LearningActivity(
            user_id=env["user"].id,
            activity_type="legacy",
            input_text="legacy input",
            output_text="ordinary legacy output",
            created_at=base_time + timedelta(seconds=10),
        )
    )
    env["db"].commit()
    env["current_user"]["user"] = env["user"]

    response = env["client"].get("/api/v1/history/learning")

    assert response.status_code == 200
    records = response.json()
    by_type = {record["type"]: record for record in records}
    for index, result in enumerate(results):
        record = by_type[f"result_{index}"]
        assert record["input"] == f"input_{index}"
        assert record["result"] == result
    assert by_type["legacy"]["result"] == "ordinary legacy output"


@pytest.mark.parametrize(
    ("path", "payload", "activity_type"),
    [
        (
            "/api/v1/translation/",
            {"text": "Good morning", "source_language": "en", "target_language": "ja"},
            "translation",
        ),
        (
            "/api/v1/learning/vocabulary",
            {"text": "Good morning", "language": "ja", "explanation_language": "en"},
            "vocabulary",
        ),
        (
            "/api/v1/reading/text",
            {
                "text": "This is a sufficiently long passage for reading analysis.",
                "output_language": "en",
                "explanation_language": "en",
            },
            "reading_text",
        ),
        (
            "/api/v1/dataset/lesson",
            {"language": "ja", "explanation_language": "en", "difficulty": "easy"},
            "dataset_lesson",
        ),
    ],
)
@pytest.mark.parametrize("authenticated", [True, False])
def test_ai_routes_persist_only_for_authenticated_users(
    activity_environment,
    path,
    payload,
    activity_type,
    authenticated,
):
    env = activity_environment
    env["current_user"]["user"] = env["user"] if authenticated else None

    response = env["client"].post(path, json=payload)

    assert response.status_code == 200, response.text
    assert response.json()["generated"] == "test response"
    records = env["db"].scalars(select(LearningActivity)).all()
    if authenticated:
        assert len(records) == 1
        assert records[0].user_id == env["user"].id
        assert records[0].activity_type == activity_type
        assert records[0].result == {"generated": "test response"}
    else:
        assert records == []


@pytest.mark.parametrize("authenticated", [True, False])
def test_pdf_route_persists_only_for_authenticated_users(
    activity_environment,
    authenticated,
):
    env = activity_environment
    env["current_user"]["user"] = env["user"] if authenticated else None
    pdf = fitz.open()
    page = pdf.new_page()
    page.insert_text(
        (72, 72),
        "Plants use sunlight to make food. Water and carbon dioxide support this process.",
    )
    pdf_bytes = pdf.tobytes()
    pdf.close()

    response = env["client"].post(
        "/api/v1/reading/pdf",
        params={"output_language": "en", "explanation_language": "en"},
        files={"file": ("lesson.pdf", pdf_bytes, "application/pdf")},
    )

    assert response.status_code == 200, response.text
    assert response.json()["generated"] == "test response"
    assert response.json()["filename"] == "lesson.pdf"
    activities = env["db"].scalars(select(LearningActivity)).all()
    documents = env["db"].scalars(select(DocumentRecord)).all()
    if authenticated:
        assert response.json()["document_id"] == documents[0].id
        assert len(documents) == 1
        assert documents[0].user_id == env["user"].id
        assert documents[0].file_type == "pdf"
        assert documents[0].file_size_bytes == len(pdf_bytes)
        assert documents[0].storage_path == ""
        assert documents[0].processing_status == "completed"
        assert documents[0].extracted_text.startswith("Plants use sunlight")
        assert len(activities) == 1
        assert activities[0].activity_type == "reading_pdf"
    else:
        assert response.json()["document_id"] is None
        assert documents == []
        assert activities == []


def test_ai_service_uses_primary_provider_then_falls_back(monkeypatch):
    service = AIService.__new__(AIService)
    calls = []

    def failed_groq(prompt):
        calls.append("groq")
        raise RuntimeError("provider unavailable")

    monkeypatch.setattr(
        "app.services.ai_service.settings.primary_ai_provider",
        "groq",
    )
    monkeypatch.setattr(service, "_call_groq", failed_groq)
    monkeypatch.setattr(
        service,
        "_call_gemini",
        lambda prompt: calls.append("gemini") or "fallback response",
    )

    assert service.generate("prompt") == "fallback response"
    assert calls == ["groq", "gemini"]


def test_ai_service_reports_unavailable_when_both_providers_fail(monkeypatch):
    service = AIService.__new__(AIService)

    def fail_provider(message):
        raise RuntimeError(message)

    monkeypatch.setattr(
        "app.services.ai_service.settings.primary_ai_provider",
        "gemini",
    )
    monkeypatch.setattr(
        service,
        "_call_gemini",
        lambda prompt: fail_provider("Gemini failed"),
    )
    monkeypatch.setattr(
        service,
        "_call_groq",
        lambda prompt: fail_provider("Groq failed"),
    )

    with pytest.raises(AIServiceError, match="temporarily unavailable"):
        service.generate("prompt")


def test_groq_request_uses_configured_model_and_token_limit(monkeypatch):
    from types import SimpleNamespace

    service = AIService.__new__(AIService)
    captured = {}
    service.groq = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(
                create=lambda **kwargs: (
                    captured.update(kwargs)
                    or SimpleNamespace(
                        choices=[
                            SimpleNamespace(
                                message=SimpleNamespace(content="response")
                            )
                        ]
                    )
                )
            )
        )
    )

    assert service._call_groq("prompt") == "response"
    assert captured["model"] == "qwen/qwen3.8-27b"
    assert captured["max_tokens"] == 1200
