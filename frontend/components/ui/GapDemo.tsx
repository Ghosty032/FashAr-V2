"use client";

import { useState } from "react";
import { GAPS, GAP_COPY, type Gap } from "@/lib/gaps";
import { PieceEdge, PieceShape, type PieceName } from "./Pieces";

const LAYOUT: [name: PieceName, x: number, y: number, scale: number][] = [
  ["structure", 8, 6, 1.2], ["texture", 262, 10, 1.02], ["trousers", 50, 274, 0.94],
  ["color", 205, 268, 0.9], ["accessory", 412, 222, 0.96], ["footwear", 322, 398, 0.86],
];

/** An outfit laid out flat. Choosing a gap turns that piece into a stitched outline. */
export default function GapDemo() {
  const [gap, setGap] = useState<Gap>("structure");

  return (
    <figure className="panel flex flex-1 flex-col">
      <div className="tray relative min-h-24 flex-1">
        <svg viewBox="0 0 560 500" className="absolute inset-0 h-full w-full p-3 sm:p-5" role="img"
          aria-label={`An outfit laid out flat, with the ${GAP_COPY[gap].label.toLowerCase()} piece missing`}>
          {LAYOUT.map(([name, x, y, scale]) => (
            <g key={name} transform={`translate(${x} ${y}) scale(${scale})`}>
              {gap !== name && <PieceEdge name={name} />}
              <PieceShape name={name} missing={gap === name} />
            </g>
          ))}
        </svg>
      </div>

      <figcaption className="p-4 sm:p-6">
        <div role="group" aria-label="Choose the missing piece" className="flex flex-wrap gap-x-3 gap-y-2.5">
          {GAPS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={gap === g}
              onClick={() => setGap(g)}
              className="chip"
            >
              {GAP_COPY[g].label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted sm:text-base" aria-live="polite">
          Missing {GAP_COPY[gap].label.toLowerCase()}? FashAr might suggest:{" "}
          <span className="font-medium text-ink">{GAP_COPY[gap].example}.</span>
        </p>
      </figcaption>
    </figure>
  );
}
