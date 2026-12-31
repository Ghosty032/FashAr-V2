import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getProfile, saveProfile } from "@/lib/db";

/**
 * GET  /api/profile — the signed-in user's style profile, or null if they have none
 * POST /api/profile — create or update it
 *
 * Writing server-side means the profile cannot be spoofed from the client — the id
 * and email come from the verified session, never from the request body.
 */

const GENDERS = ["mens", "womens", "unisex"] as const;
const BODY_TYPES = ["slim", "regular", "athletic", "plus", "petite", "tall"] as const;
const SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL"] as const;

/** Keep only recognised values, so a malformed body cannot write junk into the filters. */
function clean(values: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((v): v is string => typeof v === "string" && allowed.includes(v)))];
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ profile: await getProfile(userId) });
  } catch (err: unknown) {
    console.error("[Profile API] GET error:", err);
    return NextResponse.json({ error: "Could not load your profile." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const gender = GENDERS.includes(body.gender_filter) ? body.gender_filter : "unisex";
    const bodyType = clean(body.body_type, BODY_TYPES);
    const sizeRange = clean(body.size_range, SIZES);
    const brands = Array.isArray(body.preferred_brands)
      ? body.preferred_brands.filter((b: unknown) => typeof b === "string" && b.trim()).slice(0, 20)
      : [];

    // Email comes from Clerk, not the request body.
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress ?? "";

    // Creates or updates: returning users come through onboarding too.
    await saveProfile(userId, email, {
      gender_filter: gender,
      body_type: bodyType,
      size_range: sizeRange,
      preferred_brands: brands,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("[Profile API] POST error:", err);
    return NextResponse.json({ error: "Could not save your profile. Please try again." }, { status: 500 });
  }
}
