from pathlib import Path
import csv
import bz2

PAIR_FOLDER = Path("datasets/raw/tatoeba")
DETAIL_FOLDER = PAIR_FOLDER / "detailed"

PAIR_FILES = {
    "jpn": "Sentence pairs in English-Japanese - 2026-12-15.tsv",
    "kor": "Sentence pairs in English-Korean - 2026-12-15.tsv",
    "npi": "Sentence pairs in English-Nepali - 2026-12-15.tsv",
    "spa": "Sentence pairs in English-Spanish - 2026-12-15.tsv",
}

LANGUAGES = ["eng", "jpn", "kor", "npi", "spa"]

# Collect the sentence IDs required by the four pair exports.
required_ids = {language: set() for language in LANGUAGES}
pair_counts = {}

for target_language, filename in PAIR_FILES.items():
    path = PAIR_FOLDER / filename
    count = 0

    with path.open("r", encoding="utf-8", newline="") as file:
        reader = csv.reader(file, delimiter="\t", quoting=csv.QUOTE_NONE)

        for row in reader:
            if len(row) != 4:
                raise ValueError(
                    f"Unexpected column count in {filename}: {row}"
                )

            source_id, source_text, target_id, target_text = row

            required_ids["eng"].add(source_id)
            required_ids[target_language].add(target_id)
            count += 1

    pair_counts[target_language] = count

# Read only the detailed records whose IDs are needed.
metadata = {language: {} for language in LANGUAGES}

for language in LANGUAGES:
    path = DETAIL_FOLDER / f"{language}_sentences_detailed.tsv.bz2"

    with bz2.open(path, "rt", encoding="utf-8", newline="") as file:
        reader = csv.reader(file, delimiter="\t", quoting=csv.QUOTE_NONE)

        for row in reader:
            if len(row) != 6:
                continue

            sentence_id, lang, text, username, date_added, date_modified = row

            if sentence_id in required_ids[language]:
                metadata[language][sentence_id] = {
                    "text": text,
                    "username": username,
                    "date_added": date_added,
                    "date_modified": date_modified,
                }

print("\n========== SENTENCE ID MATCHING ==========")

for language in LANGUAGES:
    required = required_ids[language]
    found = metadata[language]

    print(f"\nLanguage: {language}")
    print(f"Unique IDs required: {len(required):,}")
    print(f"IDs found: {len(found):,}")
    print(f"IDs missing: {len(required - found.keys()):,}")

# Compare the pair-file text against the detailed export text.
print("\n========== TEXT CONSISTENCY ==========")

for target_language, filename in PAIR_FILES.items():
    source_mismatches = 0
    target_mismatches = 0
    checked = 0

    with (PAIR_FOLDER / filename).open(
        "r", encoding="utf-8", newline=""
    ) as file:
        reader = csv.reader(file, delimiter="\t", quoting=csv.QUOTE_NONE)

        for row in reader:
            source_id, source_text, target_id, target_text = row

            source_record = metadata["eng"].get(source_id)
            target_record = metadata[target_language].get(target_id)

            if source_record and source_record["text"] != source_text:
                source_mismatches += 1

            if target_record and target_record["text"] != target_text:
                target_mismatches += 1

            checked += 1

    print(f"\nEnglish-{target_language}:")
    print(f"Pair records checked: {checked:,}")
    print(f"English text mismatches: {source_mismatches:,}")
    print(f"Target text mismatches: {target_mismatches:,}")

print("\nMatching check completed.")
