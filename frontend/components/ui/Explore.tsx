"use client";

import { useState } from "react";
import Link from "next/link";
import { OCCASIONS, OUTFITS, outfitPieces } from "@/lib/outfits";
import ChoiceChips from "./ChoiceChips";
import Figure from "./Figure";

const ALL = "All";
const inOccasion = (occasion: string) => OUTFITS.filter((o) => occasion === ALL || o.occasion === occasion);

/** Outfits as a character select: names on one side, the chosen one on stage. */
export default function Explore() {
  const [occasion, setOccasion] = useState<string>(ALL);
  const [slug, setSlug] = useState(OUTFITS[0].slug);
  const outfits = inOccasion(occasion);
  const outfit = outfits.find((o) => o.slug === slug) ?? outfits[0];

  return (
    <>
      <h1 className="display text-5xl sm:text-7xl">Pick a look</h1>
      <p className="mt-4 max-w-[58ch] text-muted">
        Complete outfits with nothing missing. Swap in what you own, and see how your version scores.
      </p>

      <div className="mt-7">
        <ChoiceChips legend="Occasion" name="explore-occasion" options={[ALL, ...OCCASIONS]} selected={occasion} onToggle={setOccasion} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)_320px] lg:gap-8">
        <ul aria-label="Outfits" className="-mx-4 flex gap-6 overflow-x-auto px-6 py-3 lg:mx-0 lg:block lg:overflow-visible lg:px-3 lg:py-0">
          {outfits.map((o) => (
            <li key={o.slug} className="shrink-0">
              <button
                type="button"
                aria-pressed={o.slug === outfit.slug}
                data-active={o.slug === outfit.slug}
                onClick={() => setSlug(o.slug)}
                className={`pick whitespace-nowrap py-1 text-left text-2xl font-black font-stretch-[72%] uppercase leading-none tracking-tight transition-[color,translate] duration-200 lg:text-[2.05rem] ${
                  o.slug === outfit.slug ? "z-10 text-night lg:translate-x-3" : "text-muted hover:text-ink"
                }`}
              >
                {o.name}
              </button>
            </li>
          ))}
        </ul>

        <div className="panel deep relative flex h-[440px] items-end justify-center overflow-hidden lg:h-[600px]">
          <div aria-hidden="true" className="absolute -inset-y-6 left-1/3 w-2/5 -skew-x-[16deg] bg-cyan/35" />
          <Figure key={outfit.slug} outfit={outfit} className="animate-figure relative h-[94%] w-auto pb-4 pl-4" />
        </div>

        <div aria-live="polite" className="flex flex-col">
          <h2 className="display text-4xl">{outfit.name}</h2>
          <p className="mt-3 text-sm font-semibold text-muted">{outfit.occasion}, {outfit.style}, {outfit.weather.toLowerCase()} weather</p>
          <p className="mt-4 text-lg leading-relaxed">{outfit.why}</p>
          <ul className="mt-6 space-y-2.5">
            {outfitPieces(outfit).map((piece) => (
              <li key={piece.label} className="flex items-center gap-3">
                <span className="h-5 w-7 shrink-0 -skew-x-[14deg] ring-1 ring-line" style={{ backgroundColor: piece.color }} aria-hidden="true" />
                {piece.label}
              </li>
            ))}
          </ul>
          <Link href={`/scan?outfit=${outfit.slug}`} prefetch={false} className="btn mt-8 text-lg">Score your version</Link>
        </div>
      </div>
    </>
  );
}
