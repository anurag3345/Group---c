from pathlib import Path
import zipfile
import tarfile

path = Path("datasets/raw/flores200/flores200-download")

print("File size:", path.stat().st_size, "bytes")
print("First 16 bytes:", path.read_bytes()[:16].hex())

if zipfile.is_zipfile(path):
    print("\nFORMAT: ZIP archive")
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist()[:20]:
            print(name)

elif tarfile.is_tarfile(path):
    print("\nFORMAT: TAR archive")
    with tarfile.open(path) as archive:
        for item in archive.getmembers()[:20]:
            print(item.name)

else:
    print("\nNot a recognized ZIP or TAR archive.")
    print("First 300 bytes:")
    print(path.read_bytes()[:300].decode("utf-8", errors="replace"))
