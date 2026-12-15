from pathlib import Path
import tarfile

archive_path = Path("datasets/raw/flores200/flores200-download")
output_dir = Path("datasets/raw/flores200/extracted")

languages = {
    "eng_Latn",
    "jpn_Jpan",
    "kor_Hang",
    "spa_Latn",
    "npi_Deva",
}

required_files = {
    "./flores200_dataset/README",
    "./flores200_dataset/metadata_dev.tsv",
    "./flores200_dataset/metadata_devtest.tsv",
}

output_dir.mkdir(parents=True, exist_ok=True)

extracted = []

with tarfile.open(archive_path, "r:gz") as archive:
    for member in archive.getmembers():
        normalized = member.name.replace("\\", "/")
        parts = normalized.split("/")

        if len(parts) < 3:
            if normalized in required_files:
                pass
            else:
                continue

        filename = parts[-1]

        selected_language = any(
            filename.startswith(code + ".")
            for code in languages
        )

        if normalized not in required_files and not selected_language:
            continue

        if not member.isfile():
            continue

        destination = output_dir.joinpath(*parts)

        if not destination.resolve().is_relative_to(output_dir.resolve()):
            raise ValueError(f"Unsafe archive path: {member.name}")

        destination.parent.mkdir(parents=True, exist_ok=True)

        source = archive.extractfile(member)
        if source is None:
            continue

        with source, destination.open("wb") as target:
            target.write(source.read())

        extracted.append(str(destination))
        print("Extracted:", member.name)

print("\nTotal files extracted:", len(extracted))
print("Output directory:", output_dir)
