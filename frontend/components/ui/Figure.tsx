import { useId } from "react";
import type { Outfit } from "@/lib/outfits";
import { PieceEdge, PieceShape, type PieceName } from "./Pieces";

type Spot = [x: number, y: number, scale: number];

// Where each garment sits on an invisible body, 340 × 520, centred on x = 150.
const WORN: Record<PieceName, Spot> = {
  structure: [50, 10, 1], shirt: [50, 10, 1], tee: [50, 10, 1], texture: [50, 10, 1],
  dress: [30, 10, 1.5],
  trousers: [69, 180, 1.08], shorts: [69, 180, 1.08], skirt: [69, 180, 1.08],
  footwear: [70, 400, 0.95], sneakers: [70, 412, 0.95],
  accessory: [196, 168, 0.72], color: [88, 0, 0.62],
};

/** An outfit worn by nobody. Decorative: the text beside it names every piece. */
export default function Figure({ outfit, className }: { outfit: Outfit; className?: string }) {
  // Back to front: shoes under hems, trousers under the shirt, jacket over it, bag in hand.
  const order = [outfit.shoes, outfit.bottom, outfit.top, outfit.layer, outfit.extra].filter((p) => p !== undefined);

  const torso = useId();

  return (
    <svg viewBox="-10 -12 350 542" className={className} aria-hidden="true">
      {/* Under a jacket only the shirt front shows, whatever its sleeves are like. */}
      <clipPath id={torso}><rect x="50" y="-4" width="100" height="204" /></clipPath>
      {/* A ghost of legs, so shoes under shorts or a skirt don't float. */}
      {outfit.bottom?.shape !== "trousers" && (
        <path d="M88 285H131L124 425H92ZM169 285H212L210 425H178Z" fill="#fff" opacity="0.2" />
      )}
      {/* All the edges first, so the outfit is cut out as one shape. */}
      {order.filter((piece) => !(outfit.layer && piece === outfit.top)).map((piece) => {
        const [x, y, scale] = WORN[piece.shape];
        return <g key={piece.label} transform={`translate(${x} ${y}) scale(${scale})`}><PieceEdge name={piece.shape} width={17 / scale} /></g>;
      })}
      {order.map((piece) => {
        const [x, y, scale] = WORN[piece.shape];
        return (
          <g key={piece.label} transform={`translate(${x} ${y}) scale(${scale})`}>
            <g clipPath={outfit.layer && piece === outfit.top ? `url(#${torso})` : undefined}>
              <PieceShape name={piece.shape} fill={piece.color} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
