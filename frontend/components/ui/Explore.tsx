"use client";

import { useState } from "react";
import Link from "next/link";
import { OCCASIONS, OUTFITS, outfitPieces } from "@/lib/outfits";
import ChoiceChips from "./ChoiceChips";
import Burst from "./Burst";
import Figure from "./Figure";
import Ransom from "./Ransom";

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
      <h1 className="text-5xl leading-none sm:text-7xl"><Ransom>Pick a look</Ransom></h1>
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
                  o.slug === outfit.slug ? "z-10 text-white lg:translate-x-3" : "text-muted hover:text-ink"
                }`}
              >
                {o.name}
              </button>
            </li>
          ))}
        </ul>

        <div className="panel deep relative flex h-[440px] items-end justify-center overflow-hidden lg:h-[600px]">
          <div aria-hidden="true" className="halftone absolute inset-0 text-night/40 [mask-image:linear-gradient(20deg,#000,transparent_60%)]" />
          <Burst className="animate-turn absolute -inset-x-[12%] top-1/2 h-auto -translate-y-1/2 text-night" />
          <Figure key={outfit.slug} outfit={outfit} className="animate-figure relative h-[94%] w-auto pb-4 pl-4" />
        </div>

        <div aria-live="polite" className="flex flex-col">
          <h2 className="display text-4xl">{outfit.name}</h2>
          <p className="mt-3 text-sm font-semibold text-muted">{outfit.occasion}, {outfit.style}, {outfit.weather.toLowerCase()} weather</p>
          <p className="mt-4 text-lg leading-relaxed">{outfit.why}</p>
          <ul className="mt-6 space-y-2.5">
            {outfitPieces(outfit).map((piece) => (
              <li key={piece.label} className="flex items-center gap-3">
                <span className="h-5 w-7 shrink-0 -rotate-6 ring-2 ring-line" style={{ backgroundColor: piece.color }} aria-hidden="true" />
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
