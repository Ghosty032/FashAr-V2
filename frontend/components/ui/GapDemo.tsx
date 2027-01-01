"use client";

import { useState } from "react";
import { GAPS, GAP_COPY, type Gap } from "@/lib/gaps";
import { PieceShape } from "./Pieces";

/** An outfit laid out flat. Choosing a gap turns that piece into a stitched outline. */
export default function GapDemo() {
  const [gap, setGap] = useState<Gap>("structure");
  const at = (x: number, y: number, scale: number) => `translate(${x} ${y}) scale(${scale})`;

  return (
    <figure className="panel flex flex-1 flex-col">
      <div className="tray relative min-h-24 flex-1">
        <svg viewBox="0 0 560 500" className="absolute inset-0 h-full w-full p-3 sm:p-5" role="img"
          aria-label={`An outfit laid out flat, with the ${GAP_COPY[gap].label.toLowerCase()} piece missing`}>
          <g transform={at(8, 6, 1.2)}><PieceShape name="structure" missing={gap === "structure"} /></g>
          <g transform={at(262, 10, 1.02)}><PieceShape name="texture" missing={gap === "texture"} /></g>
          <g transform={at(50, 274, 0.94)}><PieceShape name="trousers" /></g>
          <g transform={at(205, 268, 0.9)}><PieceShape name="color" missing={gap === "color"} /></g>
          <g transform={at(412, 222, 0.96)}><PieceShape name="accessory" missing={gap === "accessory"} /></g>
          <g transform={at(322, 398, 0.86)}><PieceShape name="footwear" missing={gap === "footwear"} /></g>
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
