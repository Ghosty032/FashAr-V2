"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppState } from "@/components/AppState";

/** Deleting can't be undone, so it takes a second click. */
export default function DeleteLook({ id, label, onDeleted }: { id: string; label: string; onDeleted: () => void }) {
  const { forgetLook } = useAppState();
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Outfit deleted");
      forgetLook(id);
      onDeleted();
    } catch {
      toast.error("That outfit wasn't deleted. Try again.");
      setDeleting(false);
      setAsking(false);
    }
  };

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} aria-label={`Delete ${label}`}
        className="rounded-md p-3 text-muted transition-colors hover:text-danger">
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div role="group" aria-label={`Delete ${label}?`} className="flex shrink-0 gap-1 text-sm font-semibold"
      onKeyDown={(e) => e.key === "Escape" && setAsking(false)}>
      <button type="button" onClick={remove} disabled={deleting} className="rounded-md border border-danger px-3 py-2 text-danger disabled:opacity-50">
        {deleting ? "Deleting…" : "Delete"}
      </button>
      {/* Focus starts on the harmless choice. */}
      <button type="button" autoFocus onClick={() => setAsking(false)} disabled={deleting} className="rounded-md px-3 py-2 hover:bg-paper">
        Keep
      </button>
    </div>
  );
}
