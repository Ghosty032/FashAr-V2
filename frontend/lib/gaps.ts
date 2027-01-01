/** The pieces an outfit can be missing. Mirrors gap_type in ai-core/app/schemas/models.py. */
export const GAPS = ["structure", "footwear", "texture", "accessory", "color"] as const;
export type Gap = (typeof GAPS)[number];

export const GAP_COPY: Record<Gap, { label: string; means: string; example: string }> = {
  structure: {
    label: "Structure",
    means: "a tailored layer, such as a blazer or coat",
    example: "Structured navy wool blazer with a natural shoulder",
  },
  footwear: {
    label: "Footwear",
    means: "different shoes",
    example: "Brown suede Chelsea boots with a chisel toe",
  },
  texture: {
    label: "Texture",
    means: "a richer surface, such as knitwear or suede",
    example: "Cable-knit cotton sweater in soft grey",
  },
  accessory: {
    label: "Accessory",
    means: "a finishing piece, such as a belt, bag or watch",
    example: "Cognac leather tote with brass rivets",
  },
  color: {
    label: "Color",
    means: "one deliberate accent color",
    example: "Mustard wool scarf with fringed ends",
  },
};

export function isGap(value: string | null | undefined): value is Gap {
  return GAPS.includes(value as Gap);
}

/** "Structure", or "Nothing missing" for a complete outfit. */
export function gapLabel(value: string | null | undefined): string {
  return isGap(value) ? GAP_COPY[value].label : "Nothing missing";
}

// Catalog colour families, for tinting the product drawings.
const SWATCHES: Record<string, string> = {
  navy: "#2c3a63", blue: "#3f62a8", denim: "#5b7ba6", cobalt: "#2450c4", black: "#2b2d33",
  charcoal: "#4a4e57", grey: "#9aa3b0", white: "#f7f7f4", cream: "#f1e8d3", beige: "#d9c6a5",
  tan: "#c99e74", camel: "#c29a63", taupe: "#a39382", brown: "#8a5a3c", cognac: "#9c5a2e",
  chocolate: "#553526", burgundy: "#7a2436", red: "#b8323a", coral: "#f0806a", pink: "#e3a1b0",
  rose: "#d99aa5", orange: "#cf6a35", rust: "#b0532c", yellow: "#e6b422", mustard: "#d1a02a",
  gold: "#cfa449", champagne: "#e6d3ae", green: "#4f7a53", olive: "#6f7444", emerald: "#1f7a58",
  purple: "#7d62a8", lavender: "#b9a8d6",
};

export function swatch(colors: string[] | undefined): string | undefined {
  return colors?.map((c) => SWATCHES[c]).find(Boolean);
}
