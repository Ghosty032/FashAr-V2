"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UNSAVED, useAppState } from "@/components/AppState";
import { formatDate } from "@/lib/dates";
import DeleteLook from "./DeleteLook";
import Results from "./Results";

const primary = "inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-paper transition-opacity hover:opacity-85 disabled:opacity-40";

/** One outfit's result, straight after a scan or opened later from history. */
export default function SavedLook({ id }: { id: string }) {
  const router = useRouter();
  const { looks, rememberLooks, sources, retrySave, reuse } = useAppState();
  const [problem, setProblem] = useState<"missing" | "failed" | null>(id === UNSAVED ? "missing" : null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);

  const look = looks[id];
  const source = sources[id];
  const known = look !== undefined;

  useEffect(() => {
    if (known || id === UNSAVED) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/history/${id}`);
        if (cancelled) return;
        if (res.status === 404) return setProblem("missing");
        if (!res.ok) throw new Error("Failed to load");
        rememberLooks([await res.json()]);
      } catch {
        if (!cancelled) setProblem("failed");
      }
    })();
    return () => { cancelled = true; };
    // rememberLooks only wraps a state setter, and is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, known, attempt]);

  if (!look) {
    if (problem === "missing") {
      return (
        <div>
          <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight">This outfit isn&apos;t in your history</h1>
          <p className="mt-3">It may have been deleted, or it was never saved.</p>
          <Link href="/history" className={`${primary} mt-4`}>See past outfits</Link>
        </div>
      );
    }
    if (problem === "failed") {
      return (
        <div role="alert">
          <p>This outfit couldn&apos;t be loaded. Check your connection, then try again.</p>
          <button type="button" className={`${primary} mt-4`} onClick={() => { setProblem(null); setAttempt((n) => n + 1); }}>Try again</button>
        </div>
      );
    }
    return <p role="status" className="text-muted">Loading this outfit…</p>;
  }

  const save = async () => {
    setSaving(true);
    if (await retrySave()) return toast.success("Saved to your history");
    toast.error("Still not saved. Try again in a moment.");
    setSaving(false);
  };

  return (
    <>
      {id === UNSAVED && (
        <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger bg-sheet px-5 py-4">
          <p>This result wasn&apos;t saved. You&apos;ll lose it if you close or reload this page.</p>
          <button type="button" onClick={save} disabled={saving} className={primary}>{saving ? "Saving…" : "Save it"}</button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p>
          <span className="block font-semibold">{look.occasion ?? "Outfit"}</span>
          <span className="block text-sm text-muted">{[look.persona, formatDate(look.created_at)].filter(Boolean).join(", ")}</span>
        </p>
        <div className="flex items-center gap-1">
          {source && (
            <button type="button" onClick={() => reuse(source)} className="rounded-md border border-line bg-sheet px-4 py-2 font-semibold hover:border-muted">
              Try another occasion
            </button>
          )}
          {id !== UNSAVED && <DeleteLook id={id} label="this outfit" onDeleted={() => router.replace("/history")} />}
        </div>
      </div>

      <Results data={look} photoUrl={source?.mode === "image" ? source.previewUrl : null} />

      <Link href="/scan" className={`${primary} mt-10`}>Scan another outfit</Link>
    </>
  );
}
