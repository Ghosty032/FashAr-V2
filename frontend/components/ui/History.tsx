"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { gapLabel } from "@/lib/gaps";
import type {
  ColorPalette,
  DetectedItem,
  RecommendedProduct,
  ScoreBreakdown,
  WeatherInfo,
} from "@/lib/types/ai";

interface HistoryRecord {
  id: string;
  style_score: number;
  score_breakdown: ScoreBreakdown | null;
  narrative_critique: string;
  gap_type: string;
  detected_items: DetectedItem[] | null;
  color_palette: ColorPalette[] | null;
  recommended_products: RecommendedProduct[] | null;
  weather: WeatherInfo | null;
  occasion: string | null;
  persona: string | null;
  created_at: string;
}

export default function History({ onScan }: { onScan: () => void }) {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch("/api/history");
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      setRecords(data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast.success("Outfit deleted");
    } catch {
      toast.error("That outfit wasn't deleted. Try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const button = "mt-4 rounded-md bg-ink px-5 py-2.5 font-semibold text-paper transition-opacity hover:opacity-85";

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight">Past outfits</h1>

      {loading && <p role="status" className="mt-6 text-muted">Loading your outfits…</p>}

      {!loading && failed && (
        <div role="alert" className="mt-6">
          <p>Your outfits couldn&apos;t be loaded. Check your connection, then try again.</p>
          <button type="button" onClick={fetchHistory} className={button}>Try again</button>
        </div>
      )}

      {!loading && !failed && records.length === 0 && (
        <div className="mt-6">
          <p>Every outfit you analyze is saved here, so you can see how your score changes.</p>
          <button type="button" onClick={onScan} className={button}>Scan your first outfit</button>
        </div>
      )}

      {!loading && !failed && records.length > 0 && (
        <ul className="mt-6 space-y-3">
          {records.map((record) => {
            const open = expandedId === record.id;
            return (
              <li key={record.id} className="rounded-xl border border-line bg-sheet">
                <div className="flex items-center gap-1 pr-3">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setExpandedId(open ? null : record.id)}
                    className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-4 text-left sm:gap-5"
                  >
                    <span className="w-14 shrink-0 text-3xl font-bold font-stretch-expanded tracking-tight tabular-nums">{record.style_score}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{record.occasion ?? "Outfit"}</span>
                      <span className="block text-sm text-muted">
                        {record.style_score >= 90 ? "Nothing missing" : `Gap: ${gapLabel(record.gap_type).toLowerCase()}`}, {formatDate(record.created_at)}
                      </span>
                    </span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(record.id)}
                    disabled={deletingId === record.id}
                    aria-label={`Delete outfit from ${formatDate(record.created_at)}`}
                    className="rounded-md p-2.5 text-muted transition-colors hover:text-danger disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {open && (
                  <div className="space-y-5 border-t border-line p-4 sm:p-5">
                    <p className="max-w-[65ch] leading-relaxed">{record.narrative_critique}</p>

                    <dl className="flex flex-wrap gap-x-8 gap-y-3">
                      {Object.entries(record.score_breakdown ?? {}).map(([key, value]) => (
                        <div key={key}>
                          <dt className="text-sm text-muted first-letter:uppercase">{key.replace(/_/g, " ")}</dt>
                          <dd className="text-lg font-semibold tabular-nums">{value as number}</dd>
                        </div>
                      ))}
                    </dl>

                    {!!record.detected_items?.length && (
                      <p className="text-sm">
                        <span className="text-muted">You wore: </span>
                        {record.detected_items.map((item) => `${item.color} ${item.garment_type}`).join(", ")}
                      </p>
                    )}

                    {!!record.color_palette?.length && (
                      <ul className="flex gap-2">
                        {record.color_palette.map((c, idx) => (
                          <li key={idx} className="h-7 w-12 rounded-sm border border-line" style={{ backgroundColor: c.hex_code }} title={c.name}>
                            <span className="sr-only">{c.name}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {record.weather && (
                      <p className="text-sm text-muted">
                        {record.weather.city}, {Math.round(record.weather.temp_c)}°C, {record.weather.description}
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
