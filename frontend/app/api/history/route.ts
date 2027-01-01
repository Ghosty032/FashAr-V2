import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { listAnalyses, saveAnalysis } from "@/lib/db";

/**
 * POST /api/history — Save a new analysis record
 * GET  /api/history — Fetch all records for the authenticated user
 *
 * The Clerk check below and the user id passed to every query are the only things separating
 * one user's history from another's — keep both on every code path.
 */

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    console.log("[History API] Saving analysis for user:", userId);

    const id = await saveAnalysis(userId, body);

    console.log("[History API] Saved successfully");
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    console.error("[History API] POST error:", err);
    return NextResponse.json({ error: "Could not save this analysis." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[History API] Fetching history for user:", userId);

    const records = await listAnalyses(userId);

    console.log(`[History API] Found ${records.length} records`);
    return NextResponse.json(records);
  } catch (err: unknown) {
    console.error("[History API] GET error:", err);
    return NextResponse.json({ error: "Could not load your history." }, { status: 500 });
  }
}

