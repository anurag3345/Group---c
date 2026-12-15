from pathlib import Path
import csv
import bz2

PAIR_FOLDER = Path("datasets/raw/tatoeba")
DETAIL_FOLDER = PAIR_FOLDER / "detailed"
REPORT_FOLDER = PAIR_FOLDER / "validation"

REPORT_FOLDER.mkdir(parents=True, exist_ok=True)

PAIR_FILES = {
    "jpn": "Sentence pairs in English-Japanese - 2026-12-15.tsv",
    "kor": "Sentence pairs in English-Korean - 2026-12-15.tsv",
    "npi": "Sentence pairs in English-Nepali - 2026-12-15.tsv",
    "spa": "Sentence pairs in English-Spanish - 2026-12-15.tsv",
}

LANGUAGES = ["eng", "jpn", "kor", "npi", "spa"]

required_ids = {language: set() for language in LANGUAGES}
pair_records = []

# Read all sentence pairs.
for target_language, filename in PAIR_FILES.items():
    with (PAIR_FOLDER / filename).open(
        "r", encoding="utf-8", newline=""
    ) as file:
        reader = csv.reader(
            file, delimiter="\t", quoting=csv.QUOTE_NONE
        )

        for row in reader:
            if len(row) != 4:
                continue

            source_id, source_text, target_id, target_text = row

            required_ids["eng"].add(source_id)
            required_ids[target_language].add(target_id)

            pair_records.append({
                "pair_file": filename,
                "target_language": target_language,
                "source_id": source_id,
                "source_text": source_text,
                "target_id": target_id,
                "target_text": target_text,
            })

# Load detailed metadata for the required IDs.
metadata = {language: {} for language in LANGUAGES}

for language in LANGUAGES:
    path = DETAIL_FOLDER / f"{language}_sentences_detailed.tsv.bz2"

    with bz2.open(
        path, "rt", encoding="utf-8", newline=""
    ) as file:
        reader = csv.reader(
            file, delimiter="\t", quoting=csv.QUOTE_NONE
        )

        for row in reader:
            if len(row) != 6:
                continue

            sentence_id, lang, text, username, date_added, date_modified = row

            if sentence_id in required_ids[language]:
                metadata[language][sentence_id] = {
                    "text": text,
                    "username": username,
                }

issues = []

# Find IDs missing from detailed exports.
for language in LANGUAGES:
    missing_ids = required_ids[language] - metadata[language].keys()

    for sentence_id in sorted(missing_ids):
        issues.append({
            "issue_type": "missing_id",
            "language": language,
            "sentence_id": sentence_id,
            "pair_file": "",
            "other_sentence_id": "",
            "pair_text": "",
            "detailed_text": "",
        })

# Find sentence text mismatches.
for pair in pair_records:
    source = metadata["eng"].get(pair["source_id"])
    target_language = pair["target_language"]
    target = metadata[target_language].get(pair["target_id"])

    comparisons = [
        ("eng", pair["source_id"], pair["source_text"], source),
        (target_language, pair["target_id"], pair["target_text"], target),
    ]

    for language, sentence_id, pair_text, record in comparisons:
        if record and record["text"] != pair_text:
            issues.append({
                "issue_type": "text_mismatch",
                "language": language,
                "sentence_id": sentence_id,
                "pair_file": pair["pair_file"],
                "other_sentence_id": (
                    pair["target_id"]
                    if language == "eng"
                    else pair["source_id"]
                ),
                "pair_text": pair_text,
                "detailed_text": record["text"],
            })

report_path = REPORT_FOLDER / "matching_issues.csv"

fieldnames = [
    "issue_type",
    "language",
    "sentence_id",
    "pair_file",
    "other_sentence_id",
    "pair_text",
    "detailed_text",
]

with report_path.open(
    "w", encoding="utf-8-sig", newline=""
) as file:
    writer = csv.DictWriter(file, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(issues)

print("\n========== DIAGNOSTIC SUMMARY ==========")

missing_count = sum(
    issue["issue_type"] == "missing_id" for issue in issues
)
mismatch_count = sum(
    issue["issue_type"] == "text_mismatch" for issue in issues
)

print(f"Missing sentence IDs: {missing_count}")
print(f"Text mismatches: {mismatch_count}")
print(f"Total issues: {len(issues)}")

print("\n========== ISSUES BY LANGUAGE ==========")

for language in LANGUAGES:
    language_issues = [
        issue for issue in issues
        if issue["language"] == language
    ]

    missing = sum(
        issue["issue_type"] == "missing_id"
        for issue in language_issues
    )
    mismatches = sum(
        issue["issue_type"] == "text_mismatch"
        for issue in language_issues
    )

    print(
        f"{language}: {missing} missing IDs, "
        f"{mismatches} text mismatches"
    )

print(f"\nDetailed report saved to: {report_path}")
