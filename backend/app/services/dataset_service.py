"""Build and query the team's compressed parallel-sentence corpus."""
import csv
import gzip
import random
import sqlite3
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BACKEND_DIR / "data"
DB_PATH = DATA_DIR / "sentence_pairs.sqlite3"
RAW_DIR = DATA_DIR / "original_tsv"
LANGUAGE_PAIRS = {
    "es": {"source": "es", "target": "en", "label": "Spanish → English"},
    "ja": {"source": "ja", "target": "en", "label": "Japanese → English"},
    "ko": {"source": "ko", "target": "en", "label": "Korean → English"},
    "ne": {"source": "en", "target": "ne", "label": "English → Nepali"},
}
CORPUS_FILES = {
    "es-en": "Sentence pairs in Spanish-English - 2026-12-15.tsv.gz",
    "ja-en": "Sentence pairs in Japanese-English - 2026-12-15.tsv.gz",
    "ko-en": "Sentence pairs in Korean-English - 2026-12-15.tsv.gz",
    "en-ne": "Sentence pairs in English-Nepali - 2026-12-15.tsv.gz",
}


def build_dataset_index(force: bool = False) -> int:
    """Create the local indexed SQLite cache from compressed source TSVs."""
    if DB_PATH.exists() and not force:
        return 0
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    temporary = DB_PATH.with_suffix(".building")
    temporary.unlink(missing_ok=True)
    con = sqlite3.connect(temporary)
    try:
        con.execute("""CREATE TABLE sentence_pairs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            language TEXT NOT NULL,
            source_language TEXT NOT NULL,
            target_language TEXT NOT NULL,
            source_id TEXT NOT NULL,
            source_text TEXT NOT NULL,
            target_id TEXT NOT NULL,
            target_text TEXT NOT NULL
        )""")
        inserted = 0
        for pair, filename in CORPUS_FILES.items():
            source_language, target_language = pair.split("-")
            source_file = RAW_DIR / filename
            if not source_file.exists():
                raise FileNotFoundError(f"Missing compressed dataset file: {source_file}")
            batch = []
            with gzip.open(source_file, "rt", encoding="utf-8-sig", newline="") as stream:
                reader = csv.reader(stream, delimiter="\t")
                for row in reader:
                    if len(row) < 4:
                        continue
                    source_id, source_text, target_id, target_text = row[:4]
                    source_text, target_text = source_text.strip(), target_text.strip()
                    if not source_text or not target_text:
                        continue
                    batch.append((pair, source_language, target_language, source_id, source_text, target_id, target_text))
                    if len(batch) >= 5000:
                        con.executemany("INSERT INTO sentence_pairs(language,source_language,target_language,source_id,source_text,target_id,target_text) VALUES (?,?,?,?,?,?,?)", batch)
                        inserted += len(batch)
                        batch.clear()
            if batch:
                con.executemany("INSERT INTO sentence_pairs(language,source_language,target_language,source_id,source_text,target_id,target_text) VALUES (?,?,?,?,?,?,?)", batch)
                inserted += len(batch)
        con.execute("CREATE INDEX idx_pairs_language ON sentence_pairs(language)")
        con.execute("CREATE INDEX idx_pairs_source ON sentence_pairs(language, source_text)")
        con.commit()
    finally:
        con.close()
    temporary.replace(DB_PATH)
    return inserted


def _connect():
    if not DB_PATH.exists():
        build_dataset_index()
    con = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con


def dataset_stats():
    con = _connect()
    try:
        rows = con.execute("SELECT language, COUNT(*) AS total FROM sentence_pairs GROUP BY language").fetchall()
        counts = {r["language"]: r["total"] for r in rows}
        return {
            "total_pairs": sum(counts.values()),
            "pairs": [{"code": code, "source_language": info["source"], "target_language": info["target"], "label": info["label"], "count": counts.get(f"{info['source']}-{info['target']}", 0)} for code, info in LANGUAGE_PAIRS.items()],
            "source": "User-provided Tatoeba sentence-pair TSV exports",
        }
    finally:
        con.close()


def get_examples(language: str, limit: int = 6, query: str | None = None):
    if language not in LANGUAGE_PAIRS:
        raise ValueError("Dataset examples are available for es, ja, ko and ne.")
    info = LANGUAGE_PAIRS[language]
    con = _connect()
    try:
        pair = f"{info['source']}-{info['target']}"
        if query and query.strip():
            term = f"%{query.strip()[:80]}%"
            rows = con.execute("SELECT source_id, source_text, target_id, target_text FROM sentence_pairs WHERE language=? AND (source_text LIKE ? OR target_text LIKE ?) LIMIT ?", (pair, term, term, limit)).fetchall()
        else:
            total = con.execute("SELECT COUNT(*) FROM sentence_pairs WHERE language=?", (pair,)).fetchone()[0]
            offsets = random.sample(range(total), min(limit, total))
            rows = [con.execute("SELECT source_id, source_text, target_id, target_text FROM sentence_pairs WHERE language=? LIMIT 1 OFFSET ?", (pair, offset)).fetchone() for offset in offsets]
        return [{"source_id": r["source_id"], "source_text": r["source_text"], "target_id": r["target_id"], "target_text": r["target_text"], "source_language": info["source"], "target_language": info["target"]} for r in rows if r]
    finally:
        con.close()


def load_examples(task: str, source_language: str | None = None, target_language: str | None = None, limit: int = 3) -> list[dict]:
    """Return corpus examples for existing translation/vocabulary prompt callers."""
    candidates = []
    if source_language and target_language:
        if source_language in LANGUAGE_PAIRS and LANGUAGE_PAIRS[source_language]["target"] == target_language:
            candidates = [source_language]
        elif (source_language, target_language) in (("en", "ne"), ("ne", "en")):
            candidates = ["ne"]
        elif target_language in LANGUAGE_PAIRS and LANGUAGE_PAIRS[target_language]["target"] == source_language:
            candidates = [target_language]
    elif source_language in LANGUAGE_PAIRS:
        candidates = [source_language]
    elif target_language in LANGUAGE_PAIRS:
        candidates = [target_language]
    elif target_language == "en":
        candidates = ["ja", "ko", "es"]
    return get_examples(random.choice(candidates), limit=limit) if candidates else []
