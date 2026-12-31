import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { deleteAnalysis } from "@/lib/db";

/**
 * DELETE /api/history/[id] — Delete a specific history record
 *
 * deleteAnalysis matches on the owner as well as the id. Without that, this would delete any
 * row by id.
 */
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

    await deleteAnalysis(userId, id);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("[History API] DELETE error:", err);
    return NextResponse.json({ error: "Could not delete this record." }, { status: 500 });
  }
}

