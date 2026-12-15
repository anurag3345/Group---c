import json
from app.services.dataset_service import load_examples

def examples_block(task: str, source: str | None = None, target: str | None = None) -> str:
    examples = load_examples(task, source, target)
    return json.dumps(examples, ensure_ascii=False, indent=2) if examples else "No seed examples available."

def translation_prompt(text: str, source: str, target: str) -> str:
    examples = examples_block("translation", source if source != "auto" else None, target)
    return f"""You are a careful multilingual language tutor. Translate the user's text.
Source language: {source}. Target language: {target}.
Preserve meaning, tone, names and formatting. If source is auto, identify it.
Return JSON only: {{\"detected_language\":\"code\",\"translation\":\"...\",\"notes\":\"brief note\"}}.
Reference sentence pairs from the project corpus (use as examples, not as a guarantee of perfect translations):
{examples}
Text to translate:
{text}"""

def learning_prompt(task: str, text: str, language: str, explanation_language: str, difficulty: str) -> str:
    examples = examples_block("vocabulary", target=language) if task == "vocabulary" else "Use natural, level-appropriate examples."
    instructions = {
        "vocabulary": "Return JSON with items array. Each item has term, meaning, example, translation.",
        "grammar": "Explain grammar, identify issues if any, provide corrected_text and explanation, then two examples. Return JSON.",
        "correction": "Correct the text while preserving intended meaning. Return JSON with corrected_text, issues array and explanation.",
        "quiz": "Create five multiple-choice questions. Return JSON with questions array; each question has question, options (four strings), answer_index (0-3), explanation."
    }
    return f"""You are Polyglot AI, a supportive language teacher.
Task: {task}. Learning language: {language}. Explain in: {explanation_language}.
Difficulty: {difficulty}. Use Unicode correctly. Avoid inventing facts.
{instructions.get(task, "Return a useful structured JSON response.")}
Reference examples from the imported multilingual sentence-pair corpus: {examples}
User content: {text}"""

def conversation_prompt(message: str, language: str, topic: str, mode: str) -> str:
    mode_instruction = "Act as an interviewer. Ask one question at a time and give constructive feedback on the user's answer." if mode == "interview" else "Have a natural, friendly conversation and gently correct important language mistakes."
    return f"""You are Polyglot AI, a patient language conversation partner.
Respond in {language}. Topic: {topic}. Mode: {mode}.
{mode_instruction}
Keep the response useful and appropriately concise. At the end, include a short correction tip when helpful.
User: {message}"""

def reading_prompt(text: str, output_language: str, explanation_language: str) -> str:
    return f"""Analyze the supplied reading material. Respond in {output_language}; explain vocabulary in {explanation_language}.
Return JSON only with keys: summary (string), vocabulary (array of exactly five objects with term, meaning, example), questions (array of exactly five objects with question, options (four strings), answer_index (0-3), explanation), difficult_topics (array of strings).
Only use information supported by the text. If information is missing, say so.
TEXT:
{text}"""
