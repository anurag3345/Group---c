import json
from pathlib import Path

CURRICULUM_PATH = Path(__file__).resolve().parents[1] / "app" / "data" / "beginner_curriculum.json"


def load_curriculum():
    return json.loads(CURRICULUM_PATH.read_text(encoding="utf-8"))


def test_beginner_curriculum_exists_for_all_supported_languages():
    curricula = load_curriculum()
    assert set(curricula) == {"en", "ja", "ko", "es", "ne"}
    for curriculum in curricula.values():
        assert curriculum["level"].startswith("A0")
        assert curriculum["units"]
        assert all(unit["lessons"] for unit in curriculum["units"])


def test_japanese_has_three_distinct_writing_system_units_and_kanji_stroke_data():
    curriculum = load_curriculum()["ja"]
    unit_ids = {unit["id"] for unit in curriculum["units"]}
    assert {"hiragana", "katakana", "kanji"}.issubset(unit_ids)
    kanji_lesson = next(lesson for unit in curriculum["units"] for lesson in unit["lessons"] if lesson["type"] == "kanji")
    assert all(item.get("reading") and item.get("meaning") and item.get("stroke_count") and item.get("stroke_order_url") for item in kanji_lesson["items"])
