"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useAppState } from "@/components/AppState";
import { formatDate } from "@/lib/dates";
import { gapLabel } from "@/lib/gaps";
import type { Look } from "@/lib/types/ai";
import DeleteLook from "./DeleteLook";

const button = "mt-4 inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-paper transition-opacity hover:opacity-85";

export default function History() {
  const { rememberLooks } = useAppState();
  const [records, setRecords] = useState<Look[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/history");
        if (!res.ok) throw new Error("Failed to fetch history");
        const data: Look[] = await res.json();
        if (cancelled) return;
        setRecords(data);
        rememberLooks(data); // so opening one is instant
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
    // rememberLooks only wraps a state setter, and is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight">Past outfits</h1>

      {!records && !failed && <p role="status" className="mt-6 text-muted">Loading your outfits…</p>}

      {failed && (
        <div role="alert" className="mt-6">
          <p>Your outfits couldn&apos;t be loaded. Check your connection, then try again.</p>
          <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }} className={button}>Try again</button>
        </div>
      )}

      {records?.length === 0 && (
        <div className="mt-6">
          <p>Every outfit you analyze is saved here, with its score and suggestions.</p>
          <Link href="/scan" className={button}>Scan your first outfit</Link>
        </div>
      )}

      {!!records?.length && (
        <ul className="mt-6 space-y-3">
          {records.map((record) => (
            <li key={record.id} className="flex items-center gap-1 rounded-xl border border-line bg-sheet pr-2 transition-colors hover:border-muted">
              <Link href={`/history/${record.id}`} className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-4 sm:gap-5">
                <span className="w-14 shrink-0 text-3xl font-bold font-stretch-expanded tracking-tight tabular-nums">{record.style_score}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{record.occasion ?? "Outfit"}</span>
                  <span className="block text-sm text-muted">
                    {record.style_score >= 90 ? "Nothing missing" : `Missing: ${gapLabel(record.gap_type).toLowerCase()}`}, {formatDate(record.created_at)}
                  </span>
                </span>
                <span className="hidden shrink-0 overflow-hidden rounded-sm border border-line sm:flex" aria-hidden="true">
                  {record.color_palette?.slice(0, 4).map((c, idx) => (
                    <span key={idx} className="h-7 w-6" style={{ backgroundColor: c.hex_code }} />
                  ))}
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              </Link>
              <DeleteLook
                id={record.id}
                label={`outfit from ${formatDate(record.created_at)}`}
                onDeleted={() => setRecords((prev) => prev?.filter((r) => r.id !== record.id) ?? null)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
