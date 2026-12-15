"""Index and query the team's original Tatoeba sentence-pair exports."""

import csv
import random
import sqlite3
from contextlib import closing
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent
DATA_DIR = BACKEND_DIR / "data"
DB_PATH = DATA_DIR / "sentence_pairs.sqlite3"
RAW_DIR = PROJECT_ROOT / "datasets" / "raw" / "tatoeba"

LANGUAGE_PAIRS = {
    "ja": {"source": "en", "target": "ja", "label": "English → Japanese"},
    "ko": {"source": "en", "target": "ko", "label": "English → Korean"},
    "es": {"source": "en", "target": "es", "label": "English → Spanish"},
    "ne": {"source": "en", "target": "ne", "label": "English → Nepali"},
}

CORPUS_FILES = {
    "ja": "Sentence pairs in English-Japanese - 2026-12-15.tsv",
    "ko": "Sentence pairs in English-Korean - 2026-12-15.tsv",
    "ne": "Sentence pairs in English-Nepali - 2026-12-15.tsv",
    "es": "Sentence pairs in English-Spanish - 2026-12-15.tsv",
}


class DatasetUnavailableError(RuntimeError):
    """Raised when the original dataset files cannot be accessed."""


def build_dataset_index(force: bool = False) -> int:
    """Build the local SQLite cache from the original TSV exports."""

    if DB_PATH.exists() and not force:
        return 0

    missing = [
        RAW_DIR / filename
        for filename in CORPUS_FILES.values()
        if not (RAW_DIR / filename).is_file()
    ]

    if missing:
        paths = ", ".join(str(path) for path in missing)
        raise DatasetUnavailableError(
            f"Required Tatoeba dataset files are missing: {paths}"
        )

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    temporary = DATA_DIR / "sentence_pairs.building.sqlite3"
    temporary.unlink(missing_ok=True)

    inserted = 0

    try:
        with closing(sqlite3.connect(temporary)) as con, con:
            con.execute("""
                CREATE TABLE sentence_pairs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    language TEXT NOT NULL,
                    source_language TEXT NOT NULL,
                    target_language TEXT NOT NULL,
                    source_id TEXT NOT NULL,
                    source_text TEXT NOT NULL,
                    target_id TEXT NOT NULL,
                    target_text TEXT NOT NULL
                )
            """)

            for language, filename in CORPUS_FILES.items():
                source_file = RAW_DIR / filename
                batch = []

                with source_file.open(
                    "r", encoding="utf-8-sig", newline=""
                ) as stream:
                    reader = csv.reader(stream, delimiter="\t")

                    for row in reader:
                        if len(row) < 4:
                            continue

                        source_id, source_text, target_id, target_text = row[:4]
                        source_text = source_text.strip()
                        target_text = target_text.strip()

                        if not source_text or not target_text:
                            continue

                        batch.append((
                            language,
                            "en",
                            language,
                            source_id,
                            source_text,
                            target_id,
                            target_text,
                        ))

                        if len(batch) >= 5000:
                            con.executemany("""
                                INSERT INTO sentence_pairs (
                                    language, source_language,
                                    target_language, source_id,
                                    source_text, target_id, target_text
                                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                            """, batch)

                            inserted += len(batch)
                            batch.clear()

                if batch:
                    con.executemany("""
                        INSERT INTO sentence_pairs (
                            language, source_language,
                            target_language, source_id,
                            source_text, target_id, target_text
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """, batch)

                    inserted += len(batch)

            con.execute(
                "CREATE INDEX idx_pairs_language "
                "ON sentence_pairs(language)"
            )
            con.execute(
                "CREATE INDEX idx_pairs_source "
                "ON sentence_pairs(language, source_text)"
            )

        temporary.replace(DB_PATH)

    except Exception:
        temporary.unlink(missing_ok=True)
        raise

    return inserted


def _connect():
    if not DB_PATH.exists():
        build_dataset_index()

    if not DB_PATH.exists():
        raise DatasetUnavailableError(
            "The Tatoeba sentence-pair index is unavailable."
        )

    con = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con


def dataset_stats():
    con = _connect()

    try:
        rows = con.execute("""
            SELECT language, COUNT(*) AS total
            FROM sentence_pairs
            GROUP BY language
        """).fetchall()

        counts = {row["language"]: row["total"] for row in rows}

        return {
            "total_pairs": sum(counts.values()),
            "pairs": [
                {
                    "code": code,
                    "source_language": info["source"],
                    "target_language": info["target"],
                    "label": info["label"],
                    "count": counts.get(code, 0),
                }
                for code, info in LANGUAGE_PAIRS.items()
            ],
            "source": "User-provided Tatoeba sentence-pair TSV exports",
        }

    finally:
        con.close()


def get_examples(
    language: str,
    limit: int = 6,
    query: str | None = None,
):
    if language not in LANGUAGE_PAIRS:
        raise ValueError(
            "Dataset examples are available for ja, ko, es and ne."
        )

    limit = max(1, min(int(limit), 100))
    con = _connect()

    try:
        if query and query.strip():
            term = f"%{query.strip()[:80]}%"

            rows = con.execute("""
                SELECT source_id, source_text, target_id, target_text
                FROM sentence_pairs
                WHERE language = ?
                  AND (source_text LIKE ? OR target_text LIKE ?)
                LIMIT ?
            """, (language, term, term, limit)).fetchall()

        else:
            total = con.execute(
                "SELECT COUNT(*) FROM sentence_pairs WHERE language = ?",
                (language,),
            ).fetchone()[0]

            offsets = random.sample(
                range(total), min(limit, total)
            )

            rows = [
                con.execute("""
                    SELECT source_id, source_text, target_id, target_text
                    FROM sentence_pairs
                    WHERE language = ?
                    LIMIT 1 OFFSET ?
                """, (language, offset)).fetchone()
                for offset in offsets
            ]

        return [
            {
                "source_id": row["source_id"],
                "source_text": row["source_text"],
                "target_id": row["target_id"],
                "target_text": row["target_text"],
                "source_language": "en",
                "target_language": language,
            }
            for row in rows if row
        ]

    finally:
        con.close()


def load_examples(
    task: str,
    source_language: str | None = None,
    target_language: str | None = None,
    limit: int = 3,
) -> list[dict]:
    """Return examples in the same direction as the requested translation."""

    del task  # Retained for compatibility with existing prompt callers.

    if source_language == "en" and target_language in LANGUAGE_PAIRS:
        return get_examples(target_language, limit)

    if target_language == "en" and source_language in LANGUAGE_PAIRS:
        examples = get_examples(source_language, limit)

        return [
            {
                **example,
                "source_id": example["target_id"],
                "source_text": example["target_text"],
                "target_id": example["source_id"],
                "target_text": example["source_text"],
                "source_language": source_language,
                "target_language": "en",
            }
            for example in examples
        ]

    if source_language in (None, "auto") and target_language in LANGUAGE_PAIRS:
        return get_examples(target_language, limit)

    if source_language in LANGUAGE_PAIRS and target_language is None:
        return get_examples(source_language, limit)

    if target_language == "en" and source_language in (None, "auto"):
        language = random.choice(["ja", "ko", "es"])
        return load_examples(task, language, "en", limit)

    return []
