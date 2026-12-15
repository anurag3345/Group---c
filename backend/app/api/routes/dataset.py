from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.api.deps import get_optional_user
from app.database.connection import get_db
from app.models.activity import LearningActivity
from app.schemas.learning import SUPPORTED_LANGUAGES
from app.services.ai_service import ai_service, AIServiceError
from app.services.dataset_service import (
    dataset_stats,
    get_examples,
    DatasetUnavailableError,
)

router = APIRouter(prefix="/dataset", tags=["Dataset-powered Learning"])


class DatasetLessonRequest(BaseModel):
    language: str = Field(pattern="^(es|ja|ko|ne)$")
    explanation_language: str = Field(default="en", pattern="^(en|ja|ko|es|ne)$")
    difficulty: str = Field(default="easy", pattern="^(easy|medium|hard)$")


@router.get("/stats")
def stats():
    try:
        return dataset_stats()
    except DatasetUnavailableError as exc:
        raise HTTPException(503, str(exc)) from exc


@router.get("/examples")
def examples(
    language: str = Query(..., pattern="^(es|ja|ko|ne)$"),
    limit: int = Query(6, ge=1, le=20),
    query: str | None = None,
):
    try:
        return {
            "examples": get_examples(language, limit, query),
            "source": "User-provided Tatoeba sentence-pair exports",
        }
    except DatasetUnavailableError as exc:
        raise HTTPException(503, str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc


@router.post("/lesson")
def generate_dataset_lesson(
    payload: DatasetLessonRequest,
    db: Session = Depends(get_db),
    user=Depends(get_optional_user),
):
    if payload.explanation_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(422, "Unsupported explanation language")

    try:
        examples = get_examples(payload.language, limit=6)
    except DatasetUnavailableError as exc:
        raise HTTPException(503, str(exc)) from exc

    prompt = f'''You are Polyglot AI, a careful language teacher.
Build a practical mini-lesson using ONLY the supplied sentence pairs
as the sentence source.

Learning language code: {payload.language}.
Explain in language code: {payload.explanation_language}.
Level: {payload.difficulty}.

Return valid JSON only with this schema:
{{"lesson_title":"...","learning_objectives":["..."],"sentence_walkthroughs":[{{"original":"exact source sentence","translation":"exact paired translation","pronunciation_or_reading":"...","grammar_point":"...","explanation":"..."}}],"vocabulary":[{{"term":"...","meaning":"...","example":"..."}}],"practice_questions":[{{"question":"...","options":["...","...","...","..."],"answer_index":0,"explanation":"..."}}],"study_tip":"..."}}

Use 3 walkthroughs, 5 vocabulary items and 3 questions.
Keep explanations appropriate to the level.
Write explanations in the requested explanation language and avoid generic
introductions. Ground each question in the supplied sentence pairs, use exactly
one correct option, and ensure answer_index identifies that option.
Do not claim the dataset contains grammar labels or proficiency levels.
Preserve supplied sentences exactly.
If a sentence is too short or ambiguous, say so rather than inventing a grammar rule.

DATASET SENTENCE PAIRS:
{examples}'''

    try:
        result = ai_service.generate_json(prompt)
    except AIServiceError as exc:
        raise HTTPException(503, str(exc)) from exc

    if user:
        db.add(
            LearningActivity(
                user_id=user.id,
                activity_type="dataset_lesson",
                source_language=payload.language,
                input_text="Dataset-powered mini lesson",
                result=result,
            )
        )
        db.commit()

    return {
        **result,
        "dataset_examples_used": len(examples),
        "dataset_source": "User-provided Tatoeba sentence-pair exports",
    }


# Structured A0 curriculum complements the sentence-pair corpus.
import json
from pathlib import Path

CURRICULUM_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "beginner_curriculum.json"
)


@router.get("/curriculum/{language}")
def beginner_curriculum(language: str):
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            404, "No beginner curriculum is available for this language"
        )

    try:
        with CURRICULUM_PATH.open("r", encoding="utf-8") as curriculum_file:
            curricula = json.load(curriculum_file)
    except (OSError, json.JSONDecodeError) as exc:
        raise HTTPException(
            500, "Beginner curriculum data could not be loaded"
        ) from exc

    curriculum = curricula.get(language)

    if not curriculum:
        raise HTTPException(
            404, "No beginner curriculum is available for this language"
        )

    return curriculum
