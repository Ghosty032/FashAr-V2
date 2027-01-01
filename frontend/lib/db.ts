import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolConfig } from "pg";

/**
 * Every database query the app makes.
 *
 * Plain Postgres over DATABASE_URL, so the same code runs against a local server in
 * development and any hosted Postgres in production.
 *
 * Authorization lives in the callers: they verify the Clerk session and pass that user's id.
 * Each function takes the id first and scopes its query to it. Keep it that way; there is no
 * second line of defence in the database.
 *
 * NEVER import this from a client component.
 */

export interface Profile {
  gender_filter: string;
  body_type: string[];
  size_range: string[];
  preferred_brands: string[];
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

export function poolConfig(): PoolConfig {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set.");

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    // Not echoing the value: it contains the password.
    throw new Error("DATABASE_URL is not a valid URL. Percent-encode special characters in the password.");
  }

  // TLS is decided here, not by the URL. pg lets URL parameters override the `ssl` option
  // below, and with neither set it would connect to a remote host unencrypted.
  for (const key of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) {
    url.searchParams.delete(key);
  }

  return {
    connectionString: url.toString(),
    ssl: LOCAL_HOSTS.includes(url.hostname)
      ? false
      : {
          rejectUnauthorized: true,
          // Needed for hosts that sign with their own CA, such as Supabase. Some dashboards
          // store newlines as a literal \n.
          ca: process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n") || undefined,
        },
    // Small on purpose: every serverless instance has its own pool.
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
    query_timeout: 10_000,
  };
}

// On globalThis so hot reload in development reuses the pool instead of leaking one per edit.
const globalForDb = globalThis as typeof globalThis & { fasharPool?: Pool };

/** Created on first use, so a missing variable fails one request rather than the build. */
export function getPool(): Pool {
  if (!globalForDb.fasharPool) {
    const pool = new Pool(poolConfig());
    // Without a listener, an idle connection dropped by the server crashes the process.
    pool.on("error", (err) => console.error("[DB] Idle connection error:", err.message));
    // Lets Vercel close idle connections before it suspends an instance.
    attachDatabasePool(pool);
    globalForDb.fasharPool = pool;
  }
  return globalForDb.fasharPool;
}

// pg turns JS arrays into Postgres arrays, so jsonb values have to be serialised first.
const json = (value: unknown, fallback: unknown) => JSON.stringify(value ?? fallback);

export async function getProfile(userId: string): Promise<Profile | null> {
  // The casts matter on databases created from the original schema, where these columns are
  // enums. pg returns an enum array as the raw string "{slim,tall}".
  const { rows } = await getPool().query<Profile>(
    `select gender_filter::text, body_type::text[], size_range, preferred_brands
       from public.users
      where id = $1`,
    [userId]
  );
  return rows[0] ?? null;
}

export async function saveProfile(userId: string, email: string, profile: Profile): Promise<void> {
  await getPool().query(
    `insert into public.users (id, email, gender_filter, body_type, size_range, preferred_brands)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (id) do update set
       email = excluded.email,
       gender_filter = excluded.gender_filter,
       body_type = excluded.body_type,
       size_range = excluded.size_range,
       preferred_brands = excluded.preferred_brands`,
    [userId, email, profile.gender_filter, profile.body_type, profile.size_range, profile.preferred_brands]
  );
}

/** Returns the new record's id. */
export async function saveAnalysis(userId: string, analysis: Record<string, unknown>): Promise<string> {
  const { rows } = await getPool().query<{ id: string }>(
    `insert into public.wardrobe_history
       (user_id, style_score, score_breakdown, narrative_critique, gap_type, detected_items,
        color_palette, recommended_products, weather, occasion, persona)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     returning id`,
    [
      userId,
      analysis.style_score,
      json(analysis.score_breakdown, {}),
      analysis.narrative_critique ?? "",
      analysis.gap_type ?? null,
      json(analysis.detected_items, []),
      json(analysis.color_palette, []),
      json(analysis.recommended_products, []),
      analysis.weather ? JSON.stringify(analysis.weather) : null,
      analysis.occasion || null,
      analysis.persona || null,
    ]
  );
  return rows[0].id;
}

const ANALYSIS_COLUMNS = `id, style_score, score_breakdown, narrative_critique, gap_type, detected_items,
            color_palette, recommended_products, weather, occasion, persona, created_at`;

export async function listAnalyses(userId: string) {
  const { rows } = await getPool().query(
    `select ${ANALYSIS_COLUMNS}
       from public.wardrobe_history
      where user_id = $1
      order by created_at desc`,
    [userId]
  );
  return rows;
}

/** Null when the record does not exist or belongs to someone else. `id` must be a UUID. */
export async function getAnalysis(userId: string, id: string) {
  const { rows } = await getPool().query(
    `select ${ANALYSIS_COLUMNS}
       from public.wardrobe_history
      where id = $1 and user_id = $2`,
    [id, userId]
  );
  return rows[0] ?? null;
}

export async function deleteAnalysis(userId: string, id: string): Promise<void> {
  await getPool().query(
    `delete from public.wardrobe_history where id = $1 and user_id = $2`,
    [id, userId]
  );
}

export async function saveRating(userId: string, productId: string, rating: number): Promise<void> {
  await getPool().query(
    `insert into public.product_ratings (product_id, user_id, rating)
     values ($1, $2, $3)
     on conflict (product_id, user_id) do update set rating = excluded.rating`,
    [productId, userId, rating]
  );
}
