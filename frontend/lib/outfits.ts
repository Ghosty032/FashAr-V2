import type { PieceName } from "@/components/ui/Pieces";

/** The occasions the scanner knows. */
export const OCCASIONS = ["Casual", "Smart Casual", "Business", "Formal", "Event", "Active"] as const;
export type Occasion = (typeof OCCASIONS)[number];

interface OutfitPiece {
  shape: PieceName;
  color: string;
  label: string;
}

/** Leave out `layer` for warm weather, and `bottom` when `top` is a dress. */
export interface Outfit {
  slug: string;
  name: string;
  occasion: Occasion;
  style: string;
  weather: "Warm" | "Mild" | "Cold";
  why: string;
  layer?: OutfitPiece;
  top: OutfitPiece;
  bottom?: OutfitPiece;
  shoes: OutfitPiece;
  extra: OutfitPiece;
}

const C = {
  white: "#f7f7f4", cream: "#f1e8d3", sand: "#d9c6a5", camel: "#c29a63", tan: "#c99e74", cognac: "#9c5a2e",
  brown: "#8a5a3c", rust: "#b0532c", burgundy: "#7a2436", pink: "#e3a1b0", mustard: "#d1a02a", olive: "#6f7444",
  emerald: "#1f7a58", sky: "#a9c4e4", denim: "#5b7ba6", navy: "#2c3a63", grey: "#9aa3b0", charcoal: "#565b66", black: "#3a3d47",
};

/** Hand-picked starting points for the Explore page. Not generated, and the same for everyone. */
export const OUTFITS: Outfit[] = [
  {
    slug: "sunday-linen", name: "Sunday linen", occasion: "Casual", style: "Minimalist", weather: "Warm",
    why: "Three pale shades look deliberate because the textures differ. The tan bag keeps them from washing out.",
    top: { shape: "shirt", color: C.white, label: "White linen shirt, worn loose" },
    bottom: { shape: "shorts", color: C.sand, label: "Sand pleated cotton shorts" },
    shoes: { shape: "sneakers", color: C.cream, label: "Cream canvas sneakers" },
    extra: { shape: "accessory", color: C.tan, label: "Tan leather tote" },
  },
  {
    slug: "denim-and-rust", name: "Denim and rust", occasion: "Casual", style: "Outdoor / Utilitarian", weather: "Cold",
    why: "Rust sits opposite blue on the color wheel, so the knit does all the work and the rest can stay plain.",
    layer: { shape: "structure", color: C.olive, label: "Olive cotton field jacket" },
    top: { shape: "texture", color: C.rust, label: "Rust cable-knit sweater" },
    bottom: { shape: "trousers", color: C.denim, label: "Mid-blue straight jeans" },
    shoes: { shape: "footwear", color: C.brown, label: "Brown leather lace-up boots" },
    extra: { shape: "color", color: C.cream, label: "Cream wool scarf" },
  },
  {
    slug: "rooftop-dinner", name: "Rooftop dinner", occasion: "Smart Casual", style: "Minimalist", weather: "Mild",
    why: "An unlined blazer sharpens a plain tee without looking like work. Suede keeps it relaxed.",
    layer: { shape: "structure", color: C.navy, label: "Navy unstructured blazer" },
    top: { shape: "tee", color: C.white, label: "White heavyweight t-shirt" },
    bottom: { shape: "trousers", color: C.grey, label: "Light grey tapered trousers" },
    shoes: { shape: "footwear", color: C.cognac, label: "Cognac suede Chelsea boots" },
    extra: { shape: "accessory", color: C.brown, label: "Brown leather bag" },
  },
  {
    slug: "gallery-skirt", name: "Gallery afternoon", occasion: "Smart Casual", style: "Old Money", weather: "Mild",
    why: "A soft knit against a clean A-line skirt gives the outfit a waist. Burgundy is the only strong color.",
    top: { shape: "texture", color: C.cream, label: "Cream cable-knit sweater, tucked in" },
    bottom: { shape: "skirt", color: C.camel, label: "Camel A-line midi skirt" },
    shoes: { shape: "footwear", color: C.brown, label: "Brown leather ankle boots" },
    extra: { shape: "accessory", color: C.burgundy, label: "Burgundy top-handle bag" },
  },
  {
    slug: "first-day", name: "First day", occasion: "Business", style: "Business Core", weather: "Mild",
    why: "Navy over grey is softer than a full suit but just as serious. Matching shoes and bag tie it together.",
    layer: { shape: "structure", color: C.navy, label: "Navy wool blazer" },
    top: { shape: "shirt", color: C.sky, label: "Light blue Oxford shirt" },
    bottom: { shape: "trousers", color: C.charcoal, label: "Charcoal wool trousers" },
    shoes: { shape: "footwear", color: C.cognac, label: "Cognac leather boots" },
    extra: { shape: "accessory", color: C.cognac, label: "Cognac leather briefcase" },
  },
  {
    slug: "warm-office", name: "Warm-day office", occasion: "Business", style: "Minimalist", weather: "Warm",
    why: "No jacket needed: a crisp shirt and high-waisted trousers hold their shape on their own.",
    top: { shape: "shirt", color: C.white, label: "Crisp white poplin shirt" },
    bottom: { shape: "trousers", color: C.camel, label: "Camel high-waisted trousers" },
    shoes: { shape: "sneakers", color: C.white, label: "Plain white leather sneakers" },
    extra: { shape: "accessory", color: C.black, label: "Black structured tote" },
  },
  {
    slug: "black-tie-ish", name: "Nearly black tie", occasion: "Formal", style: "Old Money", weather: "Cold",
    why: "All black with one white break at the shirt. The silk scarf adds shine where a tie would.",
    layer: { shape: "structure", color: C.black, label: "Black tailored dinner jacket" },
    top: { shape: "shirt", color: C.white, label: "White dress shirt" },
    bottom: { shape: "trousers", color: C.black, label: "Black pressed wool trousers" },
    shoes: { shape: "footwear", color: C.black, label: "Polished black leather boots" },
    extra: { shape: "color", color: C.white, label: "White silk scarf" },
  },
  {
    slug: "evening-emerald", name: "Evening emerald", occasion: "Formal", style: "Minimalist", weather: "Mild",
    why: "One rich color, head to hem. Everything else is black so nothing competes with it.",
    top: { shape: "dress", color: C.emerald, label: "Emerald satin midi dress" },
    shoes: { shape: "footwear", color: C.black, label: "Black pointed ankle boots" },
    extra: { shape: "accessory", color: C.black, label: "Small black evening bag" },
  },
  {
    slug: "garden-wedding", name: "Garden wedding", occasion: "Event", style: "Old Money", weather: "Warm",
    why: "A sand blazer suits daylight better than navy. Pink in the shirt reads festive, not loud.",
    layer: { shape: "structure", color: C.sand, label: "Sand linen blazer" },
    top: { shape: "shirt", color: C.pink, label: "Pale pink cotton shirt" },
    bottom: { shape: "trousers", color: C.cream, label: "Cream linen trousers" },
    shoes: { shape: "footwear", color: C.brown, label: "Brown suede boots" },
    extra: { shape: "accessory", color: C.cognac, label: "Woven cognac bag" },
  },
  {
    slug: "concert-night", name: "Concert night", occasion: "Event", style: "Streetwear", weather: "Cold",
    why: "Washed black lets a mustard scarf carry the whole outfit. Easy to spot in a crowd, too.",
    layer: { shape: "structure", color: C.black, label: "Oversized black wool coat" },
    top: { shape: "tee", color: C.grey, label: "Faded grey boxy t-shirt" },
    bottom: { shape: "trousers", color: C.charcoal, label: "Washed black loose jeans" },
    shoes: { shape: "sneakers", color: C.white, label: "Chunky white sneakers" },
    extra: { shape: "color", color: C.mustard, label: "Mustard wool scarf" },
  },
  {
    slug: "morning-run", name: "Morning run", occasion: "Active", style: "Minimalist", weather: "Warm",
    why: "Dark shorts under a light top keep you cool and hide sweat. One bright bag makes it an outfit.",
    top: { shape: "tee", color: C.sky, label: "Light blue breathable running tee" },
    bottom: { shape: "shorts", color: C.navy, label: "Navy lightweight running shorts" },
    shoes: { shape: "sneakers", color: C.white, label: "White cushioned running shoes" },
    extra: { shape: "accessory", color: C.mustard, label: "Mustard nylon gym bag" },
  },
  {
    slug: "trail-walk", name: "Trail walk", occasion: "Active", style: "Outdoor / Utilitarian", weather: "Cold",
    why: "Earth tones in three weights. Take the jacket off and the outfit still holds together.",
    layer: { shape: "structure", color: C.rust, label: "Rust waterproof shell jacket" },
    top: { shape: "texture", color: C.grey, label: "Grey merino sweater" },
    bottom: { shape: "trousers", color: C.olive, label: "Olive stretch hiking trousers" },
    shoes: { shape: "footwear", color: C.brown, label: "Brown waterproof hiking boots" },
    extra: { shape: "accessory", color: C.sand, label: "Sand canvas day bag" },
  },
];

export function outfitPieces(outfit: Outfit): OutfitPiece[] {
  return [outfit.layer, outfit.top, outfit.bottom, outfit.shoes, outfit.extra].filter((p) => p !== undefined);
}

/** The outfit as someone would describe it in the scanner. */
export function describeOutfit(outfit: Outfit): string {
  return outfitPieces(outfit).map((p) => p.label).join("\n");
}
