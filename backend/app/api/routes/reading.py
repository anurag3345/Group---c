from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.core.config import settings
from app.database.connection import get_db
from app.models.activity import DocumentRecord, LearningActivity
from app.schemas.learning import ReadingRequest, SUPPORTED_LANGUAGES
from app.services.ai_service import ai_service, AIServiceError
from app.services.document_service import extract_pdf_text
from app.services.prompt_service import reading_prompt


router = APIRouter(
    prefix="/reading",
    tags=["Reading Assistant"],
)


def analyze(
    text: str,
    output_language: str,
    explanation_language: str,
):
    try:
        return ai_service.generate_json(
            reading_prompt(
                text,
                output_language,
                explanation_language,
            )
        )
    except AIServiceError as exc:
        raise HTTPException(503, str(exc))


@router.post("/text")
def analyze_text(
    payload: ReadingRequest,
    db: Session = Depends(get_db),
    user=Depends(get_optional_user),
):
    if (
        payload.output_language not in SUPPORTED_LANGUAGES
        or payload.explanation_language not in SUPPORTED_LANGUAGES
    ):
        raise HTTPException(422, "Unsupported language")

    result = analyze(
        payload.text,
        payload.output_language,
        payload.explanation_language,
    )

    if user:
        db.add(
            LearningActivity(
                user_id=user.id,
                activity_type="reading_text",
                input_text=payload.text,
                result=result,
            )
        )
        db.commit()

    return result


@router.post("/pdf")
async def analyze_pdf(
    file: UploadFile = File(...),
    output_language: str = "en",
    explanation_language: str = "en",
    db: Session = Depends(get_db),
    user=Depends(get_optional_user),
):
    if (
        output_language not in SUPPORTED_LANGUAGES
        or explanation_language not in SUPPORTED_LANGUAGES
    ):
        raise HTTPException(422, "Unsupported language")

    filename, extracted_text, file_size_bytes = await extract_pdf_text(
        file,
        settings.max_upload_mb * 1024 * 1024,
    )

    result = analyze(
        extracted_text,
        output_language,
        explanation_language,
    )

    document_id = None

    # Persist documents for signed-in users so ownership can be verified.
    if user:
        document = DocumentRecord(
            user_id=user.id,
            filename=filename,
            file_type="pdf",
            file_size_bytes=file_size_bytes,
            storage_path="",
            processing_status="completed",
            extracted_text=extracted_text,
        )
        db.add(document)
        db.flush()
        document_id = document.id

    if user:
        db.add(
            LearningActivity(
                user_id=user.id,
                activity_type="reading_pdf",
                input_text=filename,
                result=result,
            )
        )
        db.commit()

    return {
        **result,
        "filename": filename,
        "document_id": document_id,
    }