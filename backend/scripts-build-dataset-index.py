"""Manually rebuild the local SQLite index from backend/data/original_tsv."""
from app.services.dataset_service import build_dataset_index

if __name__ == "__main__":
    inserted = build_dataset_index(force=True)
    print(f"Rebuilt sentence-pair index; inserted {inserted:,} rows.")
