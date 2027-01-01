"""
FASHR — Background sync: turn star ratings into Pinecone retrieval weights.

Reads the ratings from Postgres, averages per product, and writes
retrieval_weight / rating_score / rating_count back into the product's Pinecone metadata,
where `query_products` uses them to rerank search results.

Only metadata is touched, so nothing is re-embedded and `chunk_text` is left alone.

Runs on a schedule — see .github/workflows/update-product-weights.yml — or by hand:
  python ai-core/scripts/update_product_weights.py
"""

import sys
from pathlib import Path

# Import app.config for credentials rather than loading .env here. The load_dotenv call
# this replaced pointed at `ai-core/frontend/.env.local`, which does not exist.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import os  # noqa: E402
import tempfile  # noqa: E402
from urllib.parse import urlsplit  # noqa: E402

import certifi  # noqa: E402
import psycopg  # noqa: E402
from pinecone import Pinecone  # noqa: E402

from app.config import PINECONE_KEY, PINECONE_INDEX, PINECONE_NAMESPACE  # noqa: E402

INDEX_NAME = PINECONE_INDEX

# The same variables frontend/lib/db.ts uses. The role must own the tables: RLS is enabled with
# no policies, so any other role would silently read zero ratings.
DATABASE_URL = os.getenv("DATABASE_URL")
DATABASE_CA_CERT = os.getenv("DATABASE_CA_CERT")


def calculate_weight(avg_rating: float, count: int) -> float:
    """
    Convert average rating (1-5) into a multiplier on the product's base weight.
    - 5.0 avg → 1.25x boost
    - 3.0 avg → 1.0x (neutral)
    - 1.0 avg → 0.75x penalty
    Scale linearly. Low count ratings are damped toward 1.0.
    """
    # Damping: if only 1-2 ratings, pull toward neutral
    damping = min(count / 5.0, 1.0) 
    raw_weight = 0.75 + (avg_rating - 1.0) * 0.125  # Maps 1→0.75, 3→1.0, 5→1.25
    return round(1.0 + (raw_weight - 1.0) * damping, 4)


def fetch_ratings() -> dict[str, tuple[float, int]]:
    """Average rating and number of ratings, keyed by product id."""
    options: dict = {"connect_timeout": 10}

    if urlsplit(DATABASE_URL).hostname not in ("localhost", "127.0.0.1", "::1"):
        # Always verify a remote server, whatever sslmode the URL asks for.
        ca_file = certifi.where()
        if DATABASE_CA_CERT:
            # libpq only accepts the certificate as a file.
            with tempfile.NamedTemporaryFile("w", suffix=".crt", delete=False) as f:
                f.write(DATABASE_CA_CERT.replace("\\n", "\n"))
            ca_file = f.name
        options.update(sslmode="verify-full", sslrootcert=ca_file)

    with psycopg.connect(DATABASE_URL, **options) as conn:
        rows = conn.execute(
            "select product_id, avg(rating)::float8, count(*) "
            "from public.product_ratings group by product_id"
        ).fetchall()
    return {product_id: (avg, count) for product_id, avg, count in rows}


def fetch_base_weights(index, product_ids: list[str]) -> dict[str, float]:
    """
    The curated weight each product had before any user ratings, keyed by product id.

    Ratings scale this rather than replace it. Replacing it meant one 5-star rating (1.05
    after damping) demoted a product seeded at 1.3. Records seeded before `base_weight`
    existed fall back to their current retrieval_weight, which main() then stores as
    base_weight so that daily runs do not compound. Unknown ids are absent from the result.
    """
    base: dict[str, float] = {}
    for i in range(0, len(product_ids), 50):
        resp = index.fetch(ids=product_ids[i:i + 50], namespace=PINECONE_NAMESPACE)
        for product_id, record in resp.vectors.items():
            meta = record.metadata or {}
            base[product_id] = float(meta.get("base_weight", meta.get("retrieval_weight", 1.0)))
    return base


def main():
    missing = [
        name for name, value in (
            ("PINECONE_KEY", PINECONE_KEY),
            ("DATABASE_URL", DATABASE_URL),
        ) if not value
    ]
    if missing:
        print(f"Missing required settings: {', '.join(missing)}")
        sys.exit(1)

    # 1. Fetch the ratings, already averaged per product
    print("Fetching ratings...")
    ratings = fetch_ratings()
    if not ratings:
        print("No ratings found. Nothing to update.")
        return

    print(f"Found ratings for {len(ratings)} products.")

    # 2. Update Pinecone metadata
    pc = Pinecone(api_key=PINECONE_KEY)
    index = pc.Index(INDEX_NAME)

    base_weights = fetch_base_weights(index, list(ratings))

    updates = 0
    for product_id, (avg, count) in ratings.items():
        if product_id not in base_weights:
            print(f"  - {product_id}: not in the catalog, skipped")
            continue

        base = base_weights[product_id]
        weight = round(base * calculate_weight(avg, count), 4)

        try:
            index.update(
                id=product_id,
                set_metadata={
                    "rating_score": round(avg, 2),
                    "rating_count": count,
                    "retrieval_weight": weight,
                    "base_weight": base,
                },
                # Records are written into this namespace by seed_products.py. Omitting it
                # targets a different namespace, where the update silently does nothing.
                namespace=PINECONE_NAMESPACE,
            )
            updates += 1
            print(f"  ✓ {product_id}: avg={avg:.2f}, count={count}, weight={weight}")
        except Exception as e:
            print(f"  ✗ {product_id}: {e}")

    print(f"\nDone. Updated {updates}/{len(ratings)} products in Pinecone.")


if __name__ == "__main__":
    main()
