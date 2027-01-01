import type { Outfit } from "@/lib/outfits";
import { PieceShape } from "./Pieces";

type Slot = "layer" | "top" | "bottom" | "shoes" | "extra";
type Spot = [x: number, y: number, scale: number];

// Where each piece sits on a 320 × 310 board. Fewer pieces get more room.
const LAYOUTS: Record<"layered" | "light" | "short" | "dress", Partial<Record<Slot, Spot>>> = {
  layered: { layer: [8, 6, 0.74], top: [172, 12, 0.66], bottom: [34, 168, 0.58], extra: [216, 148, 0.5], shoes: [150, 246, 0.56] },
  light: { top: [6, 8, 0.8], bottom: [26, 170, 0.58], extra: [196, 44, 0.68], shoes: [152, 224, 0.68] },
  short: { top: [6, 8, 0.8], bottom: [26, 168, 0.8], extra: [196, 44, 0.68], shoes: [156, 224, 0.68] },
  dress: { top: [6, 20, 1.18], extra: [206, 44, 0.66], shoes: [184, 220, 0.6] },
};

/** An outfit laid out flat. Decorative: the card beside it lists every piece. */
export default function OutfitBoard({ outfit }: { outfit: Outfit }) {
  const layout = LAYOUTS[outfit.layer ? "layered" : !outfit.bottom ? "dress" : outfit.bottom.shape === "trousers" ? "light" : "short"];

  return (
    <svg viewBox="0 0 320 310" className="h-auto w-full" aria-hidden="true">
      {(Object.entries(layout) as [Slot, Spot][]).map(([slot, [x, y, scale]]) => {
        const piece = outfit[slot];
        return piece && (
          <g key={slot} transform={`translate(${x} ${y}) scale(${scale})`}>
            <PieceShape name={piece.shape} fill={piece.color} />
          </g>
        );
      })}
    </svg>
  );
}
