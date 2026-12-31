"""
Ratings sync: how star ratings change a product's retrieval weight.

Supabase and Pinecone are stubbed, so no network or credentials are needed.
"""

import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

import update_product_weights as sync  # noqa: E402


class FakeIndex:
    def __init__(self, records):
        self.records = records

    def fetch(self, ids, namespace):
        return SimpleNamespace(vectors={
            i: SimpleNamespace(metadata=self.records[i]) for i in ids if i in self.records
        })

    def update(self, id, set_metadata, namespace):
        self.records[id].update(set_metadata)


@pytest.fixture
def run_sync(monkeypatch):
    def run(records, ratings):
        rows = SimpleNamespace(data=[{"product_id": p, "rating": r} for p, r in ratings])
        query = SimpleNamespace(select=lambda _: SimpleNamespace(execute=lambda: rows))
        monkeypatch.setattr(sync, "create_client",
                            lambda *a: SimpleNamespace(table=lambda _: query))
        monkeypatch.setattr(sync, "Pinecone",
                            lambda **k: SimpleNamespace(Index=lambda _: FakeIndex(records)))
        for name in ("PINECONE_KEY", "SUPABASE_URL", "SUPABASE_KEY"):
            monkeypatch.setattr(sync, name, "test")
        sync.main()
        return records

    return run


def test_a_good_rating_never_demotes(run_sync):
    """Regression: one 5-star rating used to turn a seeded 1.3 into 1.05."""
    records = run_sync({"p": {"retrieval_weight": 1.3, "base_weight": 1.3}}, [("p", 5)])
    assert records["p"]["retrieval_weight"] == pytest.approx(1.365)


def test_bad_ratings_demote(run_sync):
    records = run_sync({"p": {"retrieval_weight": 1.3, "base_weight": 1.3}}, [("p", 1)] * 5)
    assert records["p"]["retrieval_weight"] == pytest.approx(0.975)


def test_daily_runs_do_not_compound(run_sync):
    """Also covers records seeded before base_weight existed."""
    records = {"p": {"retrieval_weight": 1.2}}
    first = run_sync(records, [("p", 5)])["p"]["retrieval_weight"]
    second = run_sync(records, [("p", 5)])["p"]["retrieval_weight"]
    assert first == second == pytest.approx(1.26)


def test_unknown_products_are_skipped(run_sync):
    records = run_sync({"p": {"retrieval_weight": 1.0}}, [("gone", 5), ("p", 5)])
    assert set(records) == {"p"}
    assert records["p"]["rating_count"] == 1
