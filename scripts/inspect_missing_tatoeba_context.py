from pathlib import Path
import csv

PAIR_FOLDER = Path("datasets/raw/tatoeba")
REPORT_FOLDER = PAIR_FOLDER / "validation"

issues_path = REPORT_FOLDER / "matching_issues.csv"

PAIR_FILES = {
    "jpn": "Sentence pairs in English-Japanese - 2026-12-15.tsv",
    "kor": "Sentence pairs in English-Korean - 2026-12-15.tsv",
    "npi": "Sentence pairs in English-Nepali - 2026-12-15.tsv",
    "spa": "Sentence pairs in English-Spanish - 2026-12-15.tsv",
}

with issues_path.open(
    "r", encoding="utf-8-sig", newline=""
) as file:
    issues = list(csv.DictReader(file))

missing = {
    (row["language"], row["sentence_id"])
    for row in issues
    if row["issue_type"] == "missing_id"
}

results = []

for target_language, filename in PAIR_FILES.items():
    path = PAIR_FOLDER / filename

    with path.open(
        "r", encoding="utf-8", newline=""
    ) as file:
        reader = csv.reader(
            file, delimiter="\t", quoting=csv.QUOTE_NONE
        )

        for row in reader:
            if len(row) != 4:
                continue

            source_id, source_text, target_id, target_text = row

            if ("eng", source_id) in missing:
                results.append({
                    "missing_language": "eng",
                    "missing_id": source_id,
                    "counterpart_language": target_language,
                    "counterpart_id": target_id,
                    "missing_sentence_text": source_text,
                    "counterpart_text": target_text,
                    "pair_file": filename,
                })

            if (target_language, target_id) in missing:
                results.append({
                    "missing_language": target_language,
                    "missing_id": target_id,
                    "counterpart_language": "eng",
                    "counterpart_id": source_id,
                    "missing_sentence_text": target_text,
                    "counterpart_text": source_text,
                    "pair_file": filename,
                })

output = REPORT_FOLDER / "missing_sentence_context.csv"

fields = [
    "missing_language",
    "missing_id",
    "counterpart_language",
    "counterpart_id",
    "missing_sentence_text",
    "counterpart_text",
    "pair_file",
]

with output.open(
    "w", encoding="utf-8-sig", newline=""
) as file:
    writer = csv.DictWriter(file, fieldnames=fields)
    writer.writeheader()
    writer.writerows(results)

print(f"Missing IDs: {len(missing)}")
print(f"Pair records containing missing IDs: {len(results)}")
print(f"Report saved: {output}")
