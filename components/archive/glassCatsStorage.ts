// Saves the visitor's own cats in their browser so they're still on the
// glass next visit (same device/browser only — there's no server).
import { CAT_COATS, CAT_SIZES, FUR_SWATCHES, MAX_VISITOR_CATS, PAW_SWATCHES, findSwatch, type GlassCat } from "@/data/glassCats";

const STORAGE_KEY = "archive-glass-cats-v1";

// Cats saved before the hair option existed have no `coat` — they come
// back short-haired instead of being dropped.
function normalizeCat(value: unknown): GlassCat | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const cat = { ...raw, coat: raw.coat ?? "short" } as Record<string, unknown>;
  const valid = (
    typeof cat.id === "string" &&
    typeof cat.fur === "string" &&
    typeof cat.paw === "string" &&
    typeof cat.size === "string" &&
    findSwatch(FUR_SWATCHES, cat.fur) !== undefined &&
    findSwatch(PAW_SWATCHES, cat.paw) !== undefined &&
    CAT_SIZES.some((s) => s.id === cat.size) &&
    CAT_COATS.some((c) => c.id === cat.coat)
  );
  return valid ? (cat as GlassCat) : null;
}

// Anything unreadable — bad JSON, an old shape, a swatch that no longer
// exists — is dropped rather than breaking the page.
export function loadVisitorCats(): GlassCat[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeCat)
      .filter((c): c is GlassCat => c !== null)
      .slice(0, MAX_VISITOR_CATS);
  } catch {
    return [];
  }
}

export function saveVisitorCats(cats: GlassCat[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cats.slice(0, MAX_VISITOR_CATS)));
  } catch {
    // Storage full or blocked (private mode) — cats just won't persist.
  }
}
