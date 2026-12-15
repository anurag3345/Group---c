
from app.services.dataset_service import (
    LANGUAGE_PAIRS,
    dataset_stats,
    get_examples,
    load_examples,
)


EXPECTED_COUNTS = {
    "ja": 280332,
    "ko": 11592,
    "ne": 3919,
    "es": 284282,
}


def test_dataset_has_all_four_language_pairs():
    stats = dataset_stats()

    assert stats["total_pairs"] == 580125
    assert {
        row["code"] for row in stats["pairs"]
    } == {"ja", "ko", "es", "ne"}

    actual_counts = {
        row["code"]: row["count"]
        for row in stats["pairs"]
    }

    assert actual_counts == EXPECTED_COUNTS


def test_dataset_examples_are_returned_for_each_pair():
    for language in LANGUAGE_PAIRS:
        examples = get_examples(language, limit=2)

        assert len(examples) == 2

        for example in examples:
            assert example["source_text"]
            assert example["target_text"]
            assert example["source_language"] == "en"
            assert example["target_language"] == language


def test_reverse_translation_examples_have_correct_direction():
    examples = load_examples(
        "translation",
        source_language="ja",
        target_language="en",
        limit=2,
    )

    assert len(examples) == 2

    for example in examples:
        assert example["source_language"] == "ja"
        assert example["target_language"] == "en"
        assert example["source_text"]
        assert example["target_text"]


def test_forward_translation_examples_have_correct_direction():
    examples = load_examples(
        "translation",
        source_language="en",
        target_language="ne",
        limit=2,
    )

    assert len(examples) == 2

    for example in examples:
        assert example["source_language"] == "en"
        assert example["target_language"] == "ne"
