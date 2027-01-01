import type { Gap } from "@/lib/gaps";

export type PieceName = Gap | "trousers" | "tee" | "shirt" | "shorts" | "skirt" | "dress" | "sneakers";

/**
 * Garments drawn as flat pattern pieces. `outline` is the cut edge; `seams` is the detail inside
 * it. A missing piece is the same drawing in basting stitches, with no cloth.
 */
const PIECES: Record<PieceName, { box: [number, number]; outline: string[]; seams: string; fill: string }> = {
  structure: {
    box: [200, 216],
    outline: [
      "M70 14 50 23C39 28 32 37 29 50L10 160 37 168 47 112 45 204H155L153 112 163 168 190 160 171 50C168 37 161 28 150 23L130 14 100 92Z",
    ],
    seams:
      "M70 14 56 54 71 60 64 70 100 116 136 70 129 60 144 54 130 14M100 116V204M47 112 50 76M153 112 150 76M58 158H86M114 158H142M12 149 39 157M188 149 161 157",
    fill: "var(--cloth-navy)",
  },
  texture: {
    box: [200, 196],
    outline: [
      "M74 14C82 26 118 26 126 14L150 22C162 27 169 36 172 49L190 148 164 154 150 96V184H50V96L36 154 10 148 28 49C31 36 38 27 50 22Z",
    ],
    seams:
      "M68 17C79 35 121 35 132 17M50 171H150M13 135 39 141M187 135 161 141M78 46c9 11-9 20 0 31s-9 20 0 31-9 20 0 31-6 18 0 32M100 46c9 11-9 20 0 31s-9 20 0 31-9 20 0 31-6 18 0 32M122 46c9 11-9 20 0 31s-9 20 0 31-9 20 0 31-6 18 0 32",
    fill: "var(--cloth-grey)",
  },
  trousers: {
    box: [150, 236],
    outline: ["M30 10H120L138 226H94L75 88 56 226H12Z"],
    seams: "M29 25H121M75 25V62C75 70 70 74 62 74M36 25 28 58M114 25 122 58M43 80 35 226M107 80 115 226M75 62V88",
    fill: "var(--cloth-slate)",
  },
  footwear: {
    box: [212, 116],
    outline: [
      "M112 12H156L158 46C172 62 196 62 203 78 206 86 206 94 205 102H109C106 74 114 42 112 12Z",
      "M16 12H60L62 46C76 62 100 62 107 78 110 86 110 94 109 102H13C10 74 18 42 16 12Z",
    ],
    seams: "M13 90H109M34 12 37 44H50L49 12M109 90H205M130 12 133 44H146L145 12",
    fill: "var(--cloth-brown)",
  },
  accessory: {
    box: [150, 172],
    outline: ["M14 64H46C46 4 104 4 104 64H136L144 162H6ZM55 64H95C95 18 55 18 55 64Z"],
    seams: "M12 84H138M46 64V96M55 64V96M95 64V96M104 64V96",
    fill: "var(--cloth-tan)",
  },
  color: {
    box: [200, 156],
    outline: [
      "M18 34C58 2 142 2 182 34L176 62C160 52 150 48 138 46L150 144H112L104 42C76 42 48 48 24 62Z",
    ],
    seams: "M104 42 138 46M110 122 147 122M119 132V144M128 132V144M137 132V144M30 42C66 20 130 18 172 42",
    fill: "var(--cloth-gold)",
  },
  tee: {
    box: [200, 196],
    outline: ["M74 14C82 26 118 26 126 14L150 22C162 27 170 36 175 48L190 92 160 102 150 78V184H50V78L40 102 10 92 25 48C30 36 38 27 50 22Z"],
    seams: "M68 17C79 35 121 35 132 17M50 176H150M14 84 42 94M186 84 158 94",
    fill: "var(--sheet)",
  },
  shirt: {
    box: [200, 196],
    outline: ["M74 14 100 30 126 14 150 22C162 27 169 36 172 49L190 148 164 154 150 96V180C130 190 70 190 50 180V96L36 154 10 148 28 49C31 36 38 27 50 22Z"],
    seams: "M74 14 66 30 86 44 100 30 114 44 134 30 126 14M100 30V187M13 137 39 143M187 137 161 143M112 72H132V94H112Z",
    fill: "var(--sheet)",
  },
  shorts: {
    box: [150, 114],
    outline: ["M30 10H120L136 104H86L75 62 64 104H14Z"],
    seams: "M29 25H121M75 25V62M36 25 28 50M114 25 122 50M16 95H65M85 95H134",
    fill: "var(--cloth-slate)",
  },
  skirt: {
    box: [150, 170],
    outline: ["M42 10H108L140 160H10Z"],
    seams: "M39 24H111M60 24 44 160M90 24 106 160M75 24V160",
    fill: "var(--cloth-slate)",
  },
  dress: {
    box: [160, 230],
    outline: ["M54 12 62 10C66 36 94 36 98 10L106 12C112 40 112 56 108 82L146 218H14L52 82C48 56 48 40 54 12Z"],
    seams: "M52 82H108M66 82 50 218M94 82 110 218M80 82V218",
    fill: "var(--cloth-navy)",
  },
  sneakers: {
    box: [212, 84],
    outline: [
      "M112 14H146C150 30 176 40 196 46 204 50 206 58 205 72H109C106 50 114 30 112 14Z",
      "M16 14H50C54 30 80 40 100 46 108 50 110 58 109 72H13C10 50 18 30 16 14Z",
    ],
    seams: "M12 61H109M109 61H205M52 26 43 33M62 33 53 40M73 38 65 46M148 26 139 33M158 33 149 40M169 38 161 46",
    fill: "var(--sheet)",
  },
};

/** The white border left by cutting a piece out of a magazine. Draw it underneath. */
export function PieceEdge({ name, width = 13 }: { name: PieceName; width?: number }) {
  return (
    <g fill="#fff" stroke="#fff" strokeWidth={width} strokeLinejoin="round">
      {PIECES[name].outline.map((d) => <path key={d} d={d} />)}
    </g>
  );
}

/** The bare shape, for composing inside a larger SVG. */
export function PieceShape({ name, missing = false, fill, sewing = false }: {
  name: PieceName;
  missing?: boolean;
  fill?: string;
  sewing?: boolean;
}) {
  const piece = PIECES[name];
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fillRule="evenodd">
      {piece.outline.map((d) => (
        <path
          key={d}
          d={d}
          className={`transition-[fill,stroke] duration-300 ${sewing ? "animate-sew" : ""}`}
          fill={missing ? "var(--sheet)" : fill ?? piece.fill}
          stroke={missing ? "var(--stitch)" : "var(--seam)"}
          strokeWidth={missing ? 4 : 1.5}
          strokeDasharray={missing ? "7 5" : undefined}
        />
      ))}
      <path
        d={piece.seams}
        fill="none"
        stroke={missing ? "var(--stitch)" : "var(--seam)"}
        strokeWidth={1.5}
        strokeDasharray={missing ? "4 4" : undefined}
        opacity={missing ? 0.7 : 1}
        className="transition-[stroke,opacity] duration-300"
      />
    </g>
  );
}

/** One piece on its own. Decorative: the text beside it always names the piece. */
export default function Piece({ name, missing, fill, sewing, className }: {
  name: PieceName;
  missing?: boolean;
  fill?: string;
  sewing?: boolean;
  className?: string;
}) {
  const [w, h] = PIECES[name].box;
  return (
    <svg viewBox={`-8 -8 ${w + 16} ${h + 16}`} className={className} aria-hidden="true">
      {!missing && <PieceEdge name={name} />}
      <PieceShape name={name} missing={missing} fill={fill} sewing={sewing} />
    </svg>
  );
}
