from pydantic import BaseModel, Field

SUPPORTED_LANGUAGES = {"en", "ja", "ko", "es", "ne"}

class TranslationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=8000)
    source_language: str = "auto"
    target_language: str

class TextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=8000)
    language: str = "en"
    explanation_language: str = "en"
    difficulty: str = "medium"

class ConversationRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)
    language: str = "en"
    topic: str = "everyday conversation"
    mode: str = "conversation"
    session_id: str | None = None

class ReadingRequest(BaseModel):
    text: str = Field(min_length=30, max_length=30000)
    output_language: str = "en"
    explanation_language: str = "en"
