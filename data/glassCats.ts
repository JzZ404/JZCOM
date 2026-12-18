// Cats on the Archive header's glass: the preset choices visitors can pick
// from in "Make your cat", and the resident cats that are always walking
// around. Visitor cats store swatch ids (not colors), so a palette tweak
// here recolors saved cats too.

export type CatSize = "small" | "medium" | "large";

export type Swatch = { id: string; label: string; color: string };

export type CatCoat = "short" | "long";

export type GlassCat = { id: string; fur: string; size: CatSize; paw: string; coat: CatCoat };

export const FUR_SWATCHES: Swatch[] = [
  { id: "cream", label: "Cream", color: "#ead7b7" },
  { id: "ginger", label: "Ginger", color: "#e5863a" },
  { id: "gray", label: "Gray", color: "#98a0ab" },
  { id: "brown", label: "Brown", color: "#7a5a40" },
  { id: "black", label: "Black", color: "#2e2c30" },
  { id: "white", label: "White", color: "#f3efe8" },
];

export const PAW_SWATCHES: Swatch[] = [
  { id: "pink", label: "Pink", color: "#f3a3b3" },
  { id: "rose", label: "Rose", color: "#dc6f88" },
  { id: "peach", label: "Peach", color: "#f4b58f" },
  { id: "dark", label: "Dark", color: "#4b3a3c" },
];

export const CAT_SIZES: { id: CatSize; label: string; scale: number }[] = [
  { id: "small", label: "Small", scale: 0.8 },
  { id: "medium", label: "Medium", scale: 1 },
  { id: "large", label: "Large", scale: 1.25 },
];

// Long hair: fuzzier silhouette and a fluffy tail.
export const CAT_COATS: { id: CatCoat; label: string }[] = [
  { id: "short", label: "Short hair" },
  { id: "long", label: "Long hair" },
];

// Always wandering the Archive page. On phones only the first three show.
export const RESIDENT_CATS: GlassCat[] = [
  { id: "resident-ginger", fur: "ginger", size: "large", paw: "pink", coat: "long" },
  { id: "resident-gray", fur: "gray", size: "medium", paw: "rose", coat: "short" },
  { id: "resident-black", fur: "black", size: "medium", paw: "pink", coat: "long" },
  { id: "resident-cream", fur: "cream", size: "small", paw: "peach", coat: "short" },
  { id: "resident-white", fur: "white", size: "medium", paw: "pink", coat: "short" },
  { id: "resident-brown", fur: "brown", size: "large", paw: "dark", coat: "long" },
];

export const MAX_VISITOR_CATS = 3;

export function findSwatch(list: Swatch[], id: string): Swatch | undefined {
  return list.find((s) => s.id === id);
}
