import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { deleteAnalysis, getAnalysis } from "@/lib/db";

/**
 * GET    /api/history/[id] — Fetch one history record
 * DELETE /api/history/[id] — Delete it
 *
 * Both queries match on the owner as well as the id. Without that, anyone could read or delete
 * any row by id.
 */

// Postgres raises an error, not "no rows", when asked to compare a uuid with anything else.
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const notFound = () => NextResponse.json({ error: "This outfit isn't in your history." }, { status: 404 });

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const record = UUID.test(id) ? await getAnalysis(userId, id) : null;
    return record ? NextResponse.json(record) : notFound();
  } catch (err: unknown) {
    console.error("[History API] GET one error:", err);
    return NextResponse.json({ error: "Could not load this outfit." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!UUID.test(id)) return notFound();

    await deleteAnalysis(userId, id);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("[History API] DELETE error:", err);
    return NextResponse.json({ error: "Could not delete this record." }, { status: 500 });
  }
}

