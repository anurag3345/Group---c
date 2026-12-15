from pathlib import Path
import tarfile

source_dir = Path("datasets/raw/opus100")
output_dir = source_dir / "extracted"

archives = sorted(source_dir.glob("opus-100-*.tar.gz"))

if not archives:
    raise SystemExit("No OPUS-100 archives found.")

total_files = 0

for archive_path in archives:
    print(f"\nProcessing: {archive_path.name}")

    with tarfile.open(archive_path, "r:gz") as archive:
        for member in archive.getmembers():
            if not member.isfile():
                continue

            filename = Path(member.name).name

            # Keep only development and test files.
            if not any(
                f"-{split}." in filename
                for split in ("dev", "test")
            ):
                continue

            parts = Path(member.name).parts

            if Path(member.name).is_absolute() or ".." in parts:
                raise ValueError(f"Unsafe archive path: {member.name}")

            destination = output_dir.joinpath(*parts)
            destination.parent.mkdir(parents=True, exist_ok=True)

            source = archive.extractfile(member)

            if source is None:
                continue

            with source, destination.open("wb") as target:
                target.write(source.read())

            total_files += 1
            print("Extracted:", filename)

print(f"\nTotal extracted files: {total_files}")
print("Output:", output_dir)
