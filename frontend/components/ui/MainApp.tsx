"use client";

import { useState } from "react";
import Link from "next/link";
import Scanner, { type AnalysisContext } from "./Scanner";
import Results from "./Results";
import History from "./History";
import type { FinalAnalysis } from "@/lib/types/ai";

type View = "scanner" | "results" | "history";

export default function MainApp() {
  const [view, setView] = useState<View>("scanner");
  const [analysisData, setAnalysisData] = useState<FinalAnalysis | null>(null);

  const handleAnalysisComplete = async (data: FinalAnalysis, context: AnalysisContext) => {
    setAnalysisData(data);
    setView("results");

    // Auto-save to history in the background. The occasion and persona come from the Scanner
    // rather than from `data` — the analysis response has never carried them, which is why
    // those columns were always null.
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...context }),
      });
      if (!res.ok) console.error("[MainApp] Failed to save history");
    } catch (err) {
      console.error("[MainApp] History save error:", err);
    }
  };

  const openScanner = () => {
    setAnalysisData(null);
    setView("scanner");
  };

  const tab = (active: boolean) =>
    `rounded-md px-3 py-1.5 font-medium transition-colors ${active ? "bg-sheet text-ink" : "text-muted hover:text-ink"}`;

  return (
    <div className="w-full">
      <nav aria-label="App" className="-mx-3 mb-8 flex gap-1">
        <button type="button" onClick={openScanner} aria-current={view !== "history" ? "page" : undefined} className={tab(view !== "history")}>
          Scan
        </button>
        <button type="button" onClick={() => setView("history")} aria-current={view === "history" ? "page" : undefined} className={tab(view === "history")}>
          History
        </button>
        <Link href="/onboarding" className={tab(false)}>Style profile</Link>
      </nav>

      {view === "scanner" && <Scanner onAnalysisComplete={handleAnalysisComplete} />}
      {view === "results" && analysisData && <Results data={analysisData} onReset={openScanner} />}
      {view === "history" && <History onScan={openScanner} />}
    </div>
  );
}
