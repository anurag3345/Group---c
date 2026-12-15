from pathlib import Path
import tarfile

folder = Path("datasets/raw/opus100")

archives = sorted(folder.glob("*.tar.gz"))

if not archives:
    print("No OPUS-100 archives found.")
    raise SystemExit(1)

for path in archives:
    print(f"\n========== {path.name} ==========")

    try:
        with tarfile.open(path, "r:gz") as archive:
            members = archive.getmembers()

            files = [m for m in members if m.isfile()]

            print("Archive readable: YES")
            print("Total entries:", len(members))
            print("Regular files:", len(files))
            print("First 15 files:")

            for member in files[:15]:
                print(" ", member.name, f"({member.size:,} bytes)")

    except (tarfile.TarError, OSError) as error:
        print("Archive error:", error)
