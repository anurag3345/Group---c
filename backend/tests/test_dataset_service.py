from app.services.dataset_service import dataset_stats, get_examples


def test_dataset_has_all_four_language_pairs():
    stats = dataset_stats()
    assert stats["total_pairs"] == 580214
    assert {row["code"] for row in stats["pairs"]} == {"ja", "ko", "es", "ne"}
    assert all(row["count"] > 0 for row in stats["pairs"])


def test_dataset_examples_are_returned_for_each_pair():
    for language in ("ja", "ko", "es", "ne"):
        examples = get_examples(language, limit=2)
        assert len(examples) == 2
        assert examples[0]["source_text"]
        assert examples[0]["target_text"]
