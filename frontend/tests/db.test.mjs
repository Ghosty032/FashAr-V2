/**
 * Runs lib/db.ts against a real Postgres that has scripts/schema.sql applied.
 *
 *   TEST_DATABASE_URL=postgres://postgres:password@localhost:5432/fashar npm run test:db
 *
 * It uses its own variable and refuses anything but localhost, so it can never write to the
 * production database by accident. Rows are created under throwaway user ids and removed.
 */

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";

const target = process.env.TEST_DATABASE_URL;
if (!target) throw new Error("Set TEST_DATABASE_URL to a local Postgres.");
if (!["localhost", "127.0.0.1"].includes(new URL(target).hostname)) {
  throw new Error("TEST_DATABASE_URL must point to localhost.");
}
process.env.DATABASE_URL = target;

const db = await import("../lib/db.ts");

const run = randomUUID();
const alice = `test_alice_${run}`;
const bob = `test_bob_${run}`;

after(async () => {
  const pool = db.getPool();
  for (const [table, column] of [["users", "id"], ["wardrobe_history", "user_id"], ["product_ratings", "user_id"]]) {
    await pool.query(`delete from public.${table} where ${column} = any($1)`, [[alice, bob]]);
  }
  await pool.end();
});

const profile = {
  gender_filter: "womens",
  body_type: ["slim", "tall"],
  size_range: ["S", "M"],
  preferred_brands: ["COS", 'Quote " and, comma'],
};

const analysis = {
  style_score: 72,
  score_breakdown: { color_cohesion: 70, completeness: 74 },
  narrative_critique: "The 3\" heel isn't working; drop table users;",
  gap_type: "footwear",
  detected_items: [{ garment_type: "jeans" }, { garment_type: "tee" }],
  color_palette: [{ hex_code: "#0A1F44", name: "Navy" }],
  recommended_products: [],
  weather: { temp_c: 4.5, city: "Oslo" },
  occasion: "Casual",
  persona: "Minimalist",
};

test("a missing profile is null, not an error", async () => {
  assert.equal(await db.getProfile(alice), null);
});

test("a profile round-trips and can be saved again", async () => {
  await db.saveProfile(alice, `${alice}@example.com`, profile);
  assert.deepEqual(await db.getProfile(alice), profile);

  const changed = { ...profile, gender_filter: "unisex", body_type: ["petite"], preferred_brands: [] };
  await db.saveProfile(alice, `${alice}@example.com`, changed);
  assert.deepEqual(await db.getProfile(alice), changed);
  assert.equal(await db.getProfile(bob), null);
});

test("an analysis round-trips, newest first", async () => {
  const savedId = await db.saveAnalysis(alice, analysis);
  await db.saveAnalysis(alice, { style_score: 40 });

  const [newest, oldest] = await db.listAnalyses(alice);
  assert.equal(newest.style_score, 40);
  assert.deepEqual(newest.detected_items, []);
  assert.equal(newest.weather, null);

  const { id, created_at, ...saved } = oldest;
  assert.deepEqual(saved, analysis);
  assert.match(id, /^[0-9a-f-]{36}$/);
  assert.equal(savedId, id);
  assert.deepEqual(await db.getAnalysis(alice, id), oldest);
  assert.ok(created_at instanceof Date);
});

test("users cannot see or delete each other's history", async () => {
  const [record] = await db.listAnalyses(alice);
  assert.equal(await db.getAnalysis(bob, record.id), null);
  assert.deepEqual(await db.listAnalyses(bob), []);

  await db.deleteAnalysis(bob, record.id);
  assert.equal((await db.listAnalyses(alice)).length, 2);

  await db.deleteAnalysis(alice, record.id);
  assert.equal((await db.listAnalyses(alice)).length, 1);
});

test("rating again replaces only that user's rating", async () => {
  const product = `test_product_${run}`;
  await db.saveRating(alice, product, 2);
  await db.saveRating(bob, product, 5);
  await db.saveRating(alice, product, 4);

  const { rows } = await db.getPool().query(
    "select user_id, rating from public.product_ratings where product_id = $1 order by rating",
    [product]
  );
  assert.deepEqual(rows, [{ user_id: alice, rating: 4 }, { user_id: bob, rating: 5 }]);
});

test("remote connections always verify TLS, whatever the URL says", () => {
  try {
    process.env.DATABASE_URL = "postgres://u:p%40ss@db.example.com:6543/app?sslmode=disable";
    const config = db.poolConfig();
    assert.equal(config.ssl.rejectUnauthorized, true);
    assert.equal(config.connectionString, "postgres://u:p%40ss@db.example.com:6543/app");
  } finally {
    process.env.DATABASE_URL = target;
  }
  assert.equal(db.poolConfig().ssl, false);
});
