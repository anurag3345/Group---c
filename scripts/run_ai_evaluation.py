
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent.parent
CASES_FILE = ROOT / "ai" / "evaluation" / "test_cases.csv"
PROMPT_DIR = ROOT / "ai" / "prompts"
OUTPUT_DIR = ROOT / "ai" / "evaluation" / "reports" / "generated"

EXPECTED_COLUMNS = {
    "case_id",
    "feature",
    "language",
    "input_text",
    "expected_behavior",
    "evaluation_criteria",
    "status",
    "reviewer",
    "notes",
}

PROMPT_FILES = {
    "translation": PROMPT_DIR / "translation" / "translation.md",
    "grammar": PROMPT_DIR / "grammar" / "grammar.md",
    "vocabulary": PROMPT_DIR / "vocabulary" / "vocabulary.md",
    "reading": PROMPT_DIR / "reading" / "reading.md",
    "conversation": PROMPT_DIR / "conversation" / "conversation.md",
}


def load_env_file(path: Path) -> None:
    """Load simple KEY=VALUE entries without overriding existing variables."""
    if not path.exists():
        return

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()

        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()

        if value.startswith(("'", '"')) and value.endswith(("'", '"')):
            value = value[1:-1]

        if key and key not in os.environ:
            os.environ[key] = value


def load_environment() -> None:
    # Environment variables already set in the terminal take priority.
    load_env_file(ROOT / ".env")
    load_env_file(ROOT / "backend" / ".env")


def load_test_cases() -> list[dict[str, str]]:
    if not CASES_FILE.exists():
        raise FileNotFoundError(f"Test-case file not found: {CASES_FILE}")

    with CASES_FILE.open("r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)

        if reader.fieldnames is None:
            raise ValueError("The test-case CSV has no header row.")

        missing = EXPECTED_COLUMNS - set(reader.fieldnames)
        if missing:
            raise ValueError(
                "Missing CSV columns: " + ", ".join(sorted(missing))
            )

        cases = list(reader)

    if not cases:
        raise ValueError("The test-case CSV contains no test cases.")

    seen_ids = set()

    for row_number, case in enumerate(cases, start=2):
        case_id = case["case_id"].strip()
        feature = case["feature"].strip().lower()

        if not case_id:
            raise ValueError(f"Missing case_id on CSV row {row_number}.")

        if case_id in seen_ids:
            raise ValueError(f"Duplicate case_id: {case_id}")

        seen_ids.add(case_id)

        if feature not in PROMPT_FILES:
            raise ValueError(
                f"Unsupported feature '{feature}' on row {row_number}."
            )

        if not case["input_text"].strip():
            raise ValueError(f"Empty input_text for {case_id}.")

    return cases


def build_variables(case: dict[str, str]) -> dict[str, str]:
    feature = case["feature"].strip().lower()
    language = case["language"].strip()

    variables = {
        "input_text": case["input_text"].strip(),
        "language": language,
        "explanation_language": "English",
        "source_language": "",
        "target_language": "",
        "practice_language": language,
        "feedback_language": "English",
        "proficiency_level": "Intermediate",
        "topic": "General conversation",
        "feedback_requested": "false",
    }

    if feature == "translation":
        parts = re.split(r"\s+to\s+", language, maxsplit=1, flags=re.IGNORECASE)

        if len(parts) != 2:
            raise ValueError(
                f"{case['case_id']}: translation language must use "
                "'Source to Target' format."
            )

        variables["source_language"] = parts[0].strip()
        variables["target_language"] = parts[1].strip()

    return variables


def build_prompt(case: dict[str, str]) -> tuple[str, str]:
    feature = case["feature"].strip().lower()
    prompt_path = PROMPT_FILES[feature]

    if not prompt_path.exists():
        raise FileNotFoundError(f"Prompt file not found: {prompt_path}")

    template = prompt_path.read_text(encoding="utf-8")

    sections = re.split(
        r"(?m)^## Input\s*$",
        template,
        maxsplit=1,
    )

    if len(sections) != 2:
        raise ValueError(
            f"{prompt_path.name} must contain a separate '## Input' section."
        )

    system_template, user_template = sections
    variables = build_variables(case)

    def replace_placeholders(text: str) -> str:
        for name, value in variables.items():
            text = text.replace("{{" + name + "}}", value)

        remaining = re.findall(r"\{\{[^{}]+\}\}", text)

        if remaining:
            raise ValueError(
                f"Unresolved placeholders in {prompt_path.name}: "
                + ", ".join(sorted(set(remaining)))
            )

        return text.strip()

    system_prompt = replace_placeholders(system_template)
    user_prompt = replace_placeholders(user_template)

    return system_prompt, user_prompt


def call_gemini(
    system_prompt: str,
    user_prompt: str,
    model: str,
    api_key: str,
    timeout: int,
) -> str:
    endpoint = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        + quote(model, safe="")
        + ":generateContent"
    )

    payload = {
        "systemInstruction": {
            "parts": [{"text": system_prompt}]
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": user_prompt}],
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
        },
    }

    request = Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    with urlopen(request, timeout=timeout) as response:
        data = json.loads(response.read().decode("utf-8"))

    candidates = data.get("candidates", [])

    if not candidates:
        raise RuntimeError("Gemini returned no response candidates.")

    parts = candidates[0].get("content", {}).get("parts", [])
    answer = "\n".join(
        part.get("text", "")
        for part in parts
        if part.get("text")
    ).strip()

    if not answer:
        raise RuntimeError("Gemini returned an empty text response.")

    return answer


def call_groq(
    system_prompt: str,
    user_prompt: str,
    model: str,
    api_key: str,
    timeout: int,
) -> str:
    endpoint = "https://api.groq.com/openai/v1/chat/completions"

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
    }

    request = Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )

    with urlopen(request, timeout=timeout) as response:
        data = json.loads(response.read().decode("utf-8"))

    choices = data.get("choices", [])

    if not choices:
        raise RuntimeError("Groq returned no response choices.")

    answer = (
        choices[0]
        .get("message", {})
        .get("content", "")
    )

    if not isinstance(answer, str) or not answer.strip():
        raise RuntimeError("Groq returned an empty text response.")

    return answer.strip()


def run_provider(
    provider: str,
    case: dict[str, str],
    system_prompt: str,
    user_prompt: str,
    timeout: int,
) -> dict[str, str]:
    provider_settings = {
        "gemini": {
            "key_name": "GEMINI_API_KEY",
            "model_name": "GEMINI_MODEL",
            "function": call_gemini,
        },
        "groq": {
            "key_name": "GROQ_API_KEY",
            "model_name": "GROQ_MODEL",
            "function": call_groq,
        },
    }

    settings = provider_settings[provider]
    api_key = os.getenv(settings["key_name"], "").strip()
    model = os.getenv(settings["model_name"], "").strip()

    result = {
        "test_case_id": case["case_id"],
        "feature": case["feature"],
        "provider": provider,
        "model": model,
        "prompt_version": "1",
        "input": case["input_text"],
        "expected_behavior": case["expected_behavior"],
        "evaluation_criteria": case["evaluation_criteria"],
        "response": "",
        "status": "",
        "error": "",
        "human_review": "pending",
        "reviewer": "",
        "notes": "",
    }

    if not api_key:
        result["status"] = "skipped_missing_key"
        result["error"] = f"{settings['key_name']} is not configured."
        return result

    if not model:
        result["status"] = "skipped_missing_model"
        result["error"] = f"{settings['model_name']} is not configured."
        return result

    try:
        answer = settings["function"](
            system_prompt,
            user_prompt,
            model,
            api_key,
            timeout,
        )

        result["response"] = answer
        result["status"] = "success"

    except HTTPError as error:
        # Do not print request URLs or credentials.
        try:
            details = error.read().decode("utf-8", errors="replace")
            details = details[:1000]
        except Exception:
            details = "No error details available."

        result["status"] = "error"
        result["error"] = f"HTTP {error.code}: {details}"

    except (URLError, TimeoutError) as error:
        result["status"] = "error"
        result["error"] = f"Connection or timeout error: {error.reason if isinstance(error, URLError) else 'request timed out'}"

    except Exception as error:
        result["status"] = "error"
        result["error"] = f"{type(error).__name__}: {error}"

    return result


def write_results(results: list[dict[str, str]], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)

    columns = [
        "test_case_id",
        "feature",
        "provider",
        "model",
        "prompt_version",
        "input",
        "expected_behavior",
        "evaluation_criteria",
        "response",
        "status",
        "error",
        "human_review",
        "reviewer",
        "notes",
    ]

    with output_path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns)
        writer.writeheader()
        writer.writerows(results)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Run Polyglot AI prompt evaluation cases."
    )

    parser.add_argument(
        "--provider",
        choices=["gemini", "groq", "both"],
        default="both",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="Run only the first N test cases. Zero means all cases.",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=60,
        help="API request timeout in seconds.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate cases and prompts without making API calls.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="Optional output CSV path.",
    )

    args = parser.parse_args()

    if args.limit < 0 or args.timeout <= 0:
        parser.error("--limit cannot be negative and --timeout must be positive.")

    load_environment()

    try:
        cases = load_test_cases()

        if args.limit:
            cases = cases[:args.limit]

        providers = (
            ["gemini", "groq"]
            if args.provider == "both"
            else [args.provider]
        )

        prepared = []

        for case in cases:
            system_prompt, user_prompt = build_prompt(case)
            prepared.append((case, system_prompt, user_prompt))

        print("\nPolyglot AI Evaluation")
        print("----------------------")
        print(f"Test cases validated: {len(prepared)}")
        print(f"Providers selected: {', '.join(providers)}")
        print(f"Prompt templates validated: {len(PROMPT_FILES)}")

        if args.dry_run:
            print("\nDry run successful.")
            print("No API requests were made.")
            print("No result CSV was generated.")
            return 0

        results = []
        total = len(prepared) * len(providers)
        completed = 0

        for case, system_prompt, user_prompt in prepared:
            for provider in providers:
                completed += 1

                print(
                    f"[{completed}/{total}] "
                    f"{case['case_id']} - {provider} ... ",
                    end="",
                    flush=True,
                )

                result = run_provider(
                    provider,
                    case,
                    system_prompt,
                    user_prompt,
                    args.timeout,
                )

                results.append(result)
                print(result["status"])

                # Small pause between requests.
                time.sleep(0.5)

        output_path = args.output

        if output_path is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            output_path = (
                OUTPUT_DIR / f"evaluation_{timestamp}.csv"
            )
        elif not output_path.is_absolute():
            output_path = ROOT / output_path

        write_results(results, output_path)

        print("\nEvaluation summary")
        print("------------------")

        for status in sorted({item["status"] for item in results}):
            count = sum(
                item["status"] == status
                for item in results
            )
            print(f"{status}: {count}")

        print(f"\nResults saved to: {output_path.relative_to(ROOT) if output_path.is_relative_to(ROOT) else output_path}")
        print("Review generated responses manually before scoring.")

        return 0

    except Exception as error:
        print(f"\nEvaluation setup failed: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
