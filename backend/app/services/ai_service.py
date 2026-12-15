import json
from google import genai
from groq import Groq
from app.core.config import settings

class AIServiceError(RuntimeError):
    pass

class AIService:
    def __init__(self):
        self.gemini = genai.Client(api_key=settings.gemini_api_key) if settings.gemini_api_key else None
        self.groq = Groq(api_key=settings.groq_api_key) if settings.groq_api_key else None

    def _call_gemini(self, prompt: str) -> str:
        if not self.gemini:
            raise AIServiceError("Gemini API key is not configured")
        response = self.gemini.models.generate_content(model=settings.gemini_model, contents=prompt)
        return response.text or ""

    def _call_groq(self, prompt: str) -> str:
        if not self.groq:
            raise AIServiceError("Groq API key is not configured")
        response = self.groq.chat.completions.create(
            model=settings.groq_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
        )
        return response.choices[0].message.content or ""

    def generate(self, prompt: str) -> str:
        providers = ["gemini", "groq"] if settings.primary_ai_provider.lower() == "gemini" else ["groq", "gemini"]
        errors = []
        for provider in providers:
            try:
                result = self._call_gemini(prompt) if provider == "gemini" else self._call_groq(prompt)
                if result.strip():
                    return result.strip()
                errors.append(f"{provider}: empty response")
            except Exception as exc:
                errors.append(f"{provider}: {str(exc)[:250]}")
        raise AIServiceError("All configured AI providers failed. " + " | ".join(errors))

    def generate_json(self, prompt: str) -> dict:
        raw = self.generate(prompt)
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
        try:
            value = json.loads(cleaned)
            if not isinstance(value, dict):
                raise ValueError("Expected a JSON object")
            return value
        except (json.JSONDecodeError, ValueError) as exc:
            raise AIServiceError(f"AI returned invalid JSON: {exc}") from exc

ai_service = AIService()
