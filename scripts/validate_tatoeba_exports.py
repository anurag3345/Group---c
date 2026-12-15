from pathlib import Path
import bz2

folder = Path("datasets/raw/tatoeba/detailed")

expected_languages = {"eng", "jpn", "kor", "npi", "spa"}

for path in sorted(folder.glob("*.tsv.bz2")):
    language = path.name.split("_")[0]

    total = 0
    valid = 0
    invalid = 0
    missing_usernames = 0
    wrong_language = 0

    with bz2.open(path, "rt", encoding="utf-8") as file:
        for line in file:
            total += 1
            fields = line.rstrip("\r\n").split("\t", 5)

            if len(fields) == 6 and fields[0].isdigit():
                valid += 1

                if not fields[3].strip():
                    missing_usernames += 1

                if fields[1] != language:
                    wrong_language += 1
            else:
                invalid += 1

    print(f"\nFile: {path.name}")
    print(f"Language: {language}")
    print(f"Total records: {total:,}")
    print(f"Valid records: {valid:,}")
    print(f"Invalid records: {invalid:,}")
    print(f"Missing usernames: {missing_usernames:,}")
    print(f"Unexpected language codes: {wrong_language:,}")

if not expected_languages.issubset(
    {p.name.split("_")[0] for p in folder.glob("*.tsv.bz2")}
):
    print("\nWARNING: One or more language files are missing.")
