"use client";

import { useState } from "react";
import Link from "next/link";
import { OCCASIONS, OUTFITS, outfitPieces } from "@/lib/outfits";
import ChoiceChips from "./ChoiceChips";
import OutfitBoard from "./OutfitBoard";

const ALL = "All";

export default function Explore() {
  const [occasion, setOccasion] = useState<string>(ALL);
  const outfits = OUTFITS.filter((o) => occasion === ALL || o.occasion === occasion);

  return (
    <>
      <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight sm:text-4xl">Outfits to start from</h1>
      <p className="mt-3 max-w-[58ch] text-muted">
        Complete looks with nothing missing. Pick one, swap in what you own, and see how your version scores.
      </p>

      <div className="mt-7">
        <ChoiceChips legend="Occasion" name="explore-occasion" options={[ALL, ...OCCASIONS]} selected={occasion} onToggle={setOccasion} />
      </div>

      <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {outfits.map((outfit) => (
          <li key={outfit.slug} className="flex flex-col overflow-hidden rounded-xl border border-line bg-sheet">
            <div className="pattern-paper border-b border-line px-6 py-5">
              <OutfitBoard outfit={outfit} />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="text-xl font-bold font-stretch-expanded tracking-tight">{outfit.name}</h2>
              <p className="mt-1 text-sm text-muted">{outfit.occasion}, {outfit.style}, {outfit.weather.toLowerCase()} weather</p>
              <p className="mt-3 leading-relaxed">{outfit.why}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {outfitPieces(outfit).map((piece) => (
                  <li key={piece.label} className="flex items-center gap-2.5">
                    <span className="h-4 w-4 shrink-0 rounded-sm border border-line" style={{ backgroundColor: piece.color }} aria-hidden="true" />
                    {piece.label}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                <Link
                  href={`/scan?outfit=${outfit.slug}`}
                  prefetch={false}
                  aria-label={`Score your version of ${outfit.name}`}
                  className="block rounded-md border border-line px-4 py-2.5 text-center font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  Score your version
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
