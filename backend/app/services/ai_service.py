import json
import logging

from google import genai
from groq import Groq

from app.core.config import settings


logger = logging.getLogger(__name__)


class AIServiceError(RuntimeError):
    pass


class AIService:
    def __init__(self):
        self.gemini = (
            genai.Client(api_key=settings.gemini_api_key)
            if settings.gemini_api_key else None
        )

        self.groq = (
            Groq(api_key=settings.groq_api_key)
            if settings.groq_api_key else None
        )

    def _call_gemini(self, prompt: str) -> str:
        if not self.gemini:
            raise AIServiceError("Gemini is not configured")

        response = self.gemini.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
        )

        return response.text or ""

    def _call_groq(self, prompt: str) -> str:
        if not self.groq:
            raise AIServiceError("Groq is not configured")

        response = self.groq.chat.completions.create(
            model=settings.groq_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=1200,
        )

        return response.choices[0].message.content or ""

    def generate(self, prompt: str) -> str:
        primary = settings.primary_ai_provider.lower().strip()
        if primary not in {"gemini", "groq"}:
            logger.warning(
                "Invalid primary AI provider %r; using gemini",
                primary,
            )
            primary = "gemini"

        providers = (
            ["gemini", "groq"]
            if primary == "gemini"
            else ["groq", "gemini"]
        )

        for provider in providers:
            try:
                result = (
                    self._call_gemini(prompt)
                    if provider == "gemini"
                    else self._call_groq(prompt)
                )

                if result.strip():
                    return result.strip()

                logger.warning("%s returned an empty response", provider)

            except Exception:
                logger.exception("%s provider request failed", provider)

        raise AIServiceError(
            "AI services are temporarily unavailable. Please try again."
        )

    @staticmethod
    def _extract_json_object(raw: str) -> dict:
        cleaned = raw.strip()

        if cleaned.startswith("```"):
            lines = cleaned.splitlines()

            if lines and lines[0].startswith("```"):
                lines = lines[1:]

            if lines and lines[-1].strip() == "```":
                lines = lines[:-1]

            cleaned = "\n".join(lines).strip()

        decoder = json.JSONDecoder()

        # Allow harmless introductory text before a JSON object.
        start = cleaned.find("{")

        while start != -1:
            try:
                value, _ = decoder.raw_decode(cleaned[start:])

                if isinstance(value, dict):
                    return value

            except json.JSONDecodeError:
                pass

            start = cleaned.find("{", start + 1)

        raise ValueError("No valid JSON object was found")

    def generate_json(self, prompt: str) -> dict:
        raw = self.generate(prompt)

        try:
            return self._extract_json_object(raw)
        except ValueError as exc:
            logger.warning("AI returned an invalid JSON response")
            raise AIServiceError(
                "The AI returned an unreadable response. Please try again."
            ) from exc


ai_service = AIService()