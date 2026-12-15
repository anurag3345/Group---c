from pathlib import Path

root = Path("datasets/raw/flores200/extracted/flores200_dataset")

languages = {
    "eng_Latn": "English",
    "jpn_Jpan": "Japanese",
    "kor_Hang": "Korean",
    "spa_Latn": "Spanish",
    "npi_Deva": "Nepali",
}

splits = {
    "dev": 997,
    "devtest": 1012,
}

total = 0

for split, expected in splits.items():
    print(f"\n========== {split.upper()} ==========")

    for code, language in languages.items():
        file_path = root / split / (
            f"{code}.{split}" if split == "dev"
            else f"{code}.devtest"
        )

        if not file_path.exists():
            print(f"MISSING: {language}")
            continue

        with file_path.open(encoding="utf-8") as file:
            count = sum(1 for line in file if line.strip())

        status = "PASS" if count == expected else "CHECK"

        print(f"{language:12} {count:5} sentences [{status}]")
        total += count

print(f"\nTotal sentences: {total}")
