from pathlib import Path

ROOT = Path("datasets/raw/universal_dependencies")

print("UNIVERSAL DEPENDENCIES AUDIT")
print("=" * 75)

if not ROOT.exists():
    raise SystemExit(f"Directory not found: {ROOT}")

for folder in sorted(ROOT.iterdir()):
    if not folder.is_dir() or not folder.name.startswith("UD_"):
        continue

    conllu = list(folder.rglob("*.conllu"))
    readmes = [
        p for p in folder.rglob("*")
        if p.is_file() and p.name.lower().startswith("readme")
    ]
    licenses = [
        p for p in folder.rglob("*")
        if p.is_file() and (
            "license" in p.name.lower()
            or "licence" in p.name.lower()
        )
    ]

    splits = {"train": 0, "dev": 0, "test": 0, "other": 0}

    for path in conllu:
        name = path.name.lower()
        if "train" in name:
            splits["train"] += 1
        elif "dev" in name:
            splits["dev"] += 1
        elif "test" in name:
            splits["test"] += 1
        else:
            splits["other"] += 1

    print(f"\n{folder.name}")
    print(f"  CoNLL-U files: {len(conllu)}")
    print(f"  Train files:   {splits['train']}")
    print(f"  Dev files:     {splits['dev']}")
    print(f"  Test files:    {splits['test']}")
    print(f"  README files:  {len(readmes)}")
    print(f"  License files: {len(licenses)}")

    for license_file in licenses[:2]:
        print(f"\n  License preview: {license_file.name}")
        try:
            with license_file.open(
                "r", encoding="utf-8", errors="replace"
            ) as file:
                for _, line in zip(range(8), file):
                    print("   ", line.rstrip()[:180])
        except OSError as error:
            print(f"    Could not read: {error}")

print("\n" + "=" * 75)
print("Inventory complete. Check individual treebank licenses before reuse.")
