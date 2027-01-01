import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { saveRating } from "@/lib/db";

/**
 * POST /api/rate — Upsert a product rating (1-5 stars)
 * Body: { product_id: string, rating: number }
 *
 * The user id comes from the verified Clerk session, never from the
 * request body, so a caller cannot write a rating on someone else's behalf.
 */

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { product_id, rating } = await request.json();

    if (!product_id || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Invalid product_id or rating (1-5)" }, { status: 400 });
    }

    console.log(`[Rate API] User ${userId} rated product ${product_id}: ${rating}★`);

    // Upsert: if this user already rated this product, update; otherwise insert
    await saveRating(userId, product_id, rating);

    return NextResponse.json({ success: true, product_id, rating });
  } catch (err: unknown) {
    console.error("[Rate API] Error:", err);
    return NextResponse.json({ error: "Could not save your rating." }, { status: 500 });
  }
}
