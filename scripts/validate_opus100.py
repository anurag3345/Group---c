from pathlib import Path

ROOT = Path("datasets/raw/opus100")
PAIRS = ["en-ja", "en-ko", "en-es", "en-ne"]
SPLITS = ["dev", "test"]

print("OPUS-100 DATASET AUDIT")
print("=" * 90)

if not ROOT.exists():
    raise SystemExit(f"Dataset directory not found: {ROOT}")

all_valid = True
total_pairs = 0
total_records = 0

for pair in PAIRS:
    target_language = pair.split("-")[1]

    for split in SPLITS:
        source_name = f"opus.{pair}-{split}.en"
        target_name = f"opus.{pair}-{split}.{target_language}"

        source_matches = list(ROOT.rglob(source_name))
        target_matches = list(ROOT.rglob(target_name))

        if len(source_matches) != 1 or len(target_matches) != 1:
            print(f"\nCHECK: {pair} / {split}")
            print(f"  English files found: {len(source_matches)}")
            print(f"  Target files found:  {len(target_matches)}")

            if source_matches:
                print("  English locations:")
                for path in source_matches:
                    print(f"    {path}")

            if target_matches:
                print("  Target locations:")
                for path in target_matches:
                    print(f"    {path}")

            all_valid = False
            continue

        source_file = source_matches[0]
        target_file = target_matches[0]

        def inspect_file(path):
            count = 0
            empty = 0

            with path.open("r", encoding="utf-8") as file:
                for line in file:
                    count += 1
                    if not line.strip():
                        empty += 1

            return count, empty

        source_count, source_empty = inspect_file(source_file)
        target_count, target_empty = inspect_file(target_file)

        aligned = source_count == target_count
        no_empty = source_empty == 0 and target_empty == 0

        passed = aligned and no_empty
        total_pairs += 1
        total_records += source_count

        if not passed:
            all_valid = False

        print(f"\n{pair.upper()} | {split.upper()}")
        print(f"  English records: {source_count:,}")
        print(f"  Target records:  {target_count:,}")
        print(f"  Empty lines:     {source_empty + target_empty}")
        print(f"  Alignment:       {'PASS' if aligned else 'FAIL'}")
        print(f"  Result:          {'PASS' if passed else 'CHECK'}")

print("\n" + "=" * 90)
print(f"Validated pairs: {total_pairs}/8")
print(f"English records across validated splits: {total_records:,}")
print(f"Overall: {'PASS' if all_valid and total_pairs == 8 else 'CHECK REQUIRED'}")
