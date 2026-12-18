# Archive Glass Cats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the /archive header with a frosted-glass band where code-drawn cats wander behind the glass (blurred bodies, crisp toe beans, fading paw prints), plus a folded "Make your cat" customizer that saves up to 3 visitor cats in localStorage.

**Architecture:** One `<canvas>` per band runs a small simulation and draws two passes each frame: blurred bodies (`ctx.filter = "blur()"`), then crisp beans and prints. A client header component owns the visitor's cats (loaded after mount), feeds residents plus visitor cats to the canvas, and renders the folded customizer, whose preview reuses the same canvas in preview mode.

**Tech Stack:** Next.js 16 App Router, React client components, Canvas 2D, Framer Motion (`AnimatePresence` for the unfold), Tailwind v4 tokens.

**Spec:** `docs/superpowers/specs/2026-12-17-archive-glass-cats-design.md`

## Global Constraints
- Presets and copy live in `data/glassCats.ts`; components hold no hard-coded swatch or cat lists (CLAUDE.md).
- No server or API. Storage is localStorage key `archive-glass-cats-v1` only.
- Visitor cap: **3** cats. Sizes: small / medium / large. About 6 fur swatches and about 4 paw swatches.
- Heading copy is unchanged: "Archive" plus "Something fun, something odd, something random."
- Button copy: "Make your cat" (folded) and "Add my cat" (submit).
- `prefers-reduced-motion: reduce` means cats are drawn once, static, with no prints.
- No test framework in the repo. Verification is `npx next build` (retry on the flaky next/font error), `npx next start -p 3100`, and gstack browse checks/screenshots.
- Don't commit until Joyce says "push"; stage specific files only. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus
1. **Corrupt or old localStorage** (bad JSON, unknown swatch ids, more than 3 cats). The page still renders and bad entries are dropped. Checked in Task 3, step 4.
2. **Hydration.** Server HTML has no visitor cats, and the client adds them after mount with no hydration warning in the console. Checked in Task 3, step 4.
3. **Resizing between desktop and phone widths.** Cats stay inside the band, the canvas stays sharp on retina, and 2 residents show under 640px. Checked in Task 2, step 3.
4. **Band offscreen or tab hidden.** The animation loop stops (no rAF ticks). Checked in Task 2, step 3.
5. **Reduced motion.** Cats are static and the customizer still works. Checked in Task 3, step 4.

---

### Task 1: Presets and storage

**Files:**
- Create: `data/glassCats.ts`
- Create: `components/archive/glassCatsStorage.ts`

**Interfaces:**
- Produces, in `data/glassCats.ts`:
  - `type CatSize = "small" | "medium" | "large"`
  - `type Swatch = { id: string; label: string; color: string }`
  - `type GlassCat = { id: string; fur: string; size: CatSize; paw: string }`, where `fur` and `paw` are swatch ids
  - `FUR_SWATCHES: Swatch[]` (6: cream, ginger, gray, brown, black, white)
  - `PAW_SWATCHES: Swatch[]` (4: pink, rose, peach, dark)
  - `CAT_SIZES: { id: CatSize; label: string; scale: number }[]` (scales 0.8 / 1 / 1.25)
  - `RESIDENT_CATS: GlassCat[]` (4, varied)
  - `MAX_VISITOR_CATS = 3`
  - `findSwatch(list: Swatch[], id: string): Swatch | undefined`
- Produces, in `glassCatsStorage.ts`:
  - `loadVisitorCats(): GlassCat[]`: parses safely, drops entries with unknown ids or sizes, caps at 3, returns `[]` on any error or on the server.
  - `saveVisitorCats(cats: GlassCat[]): void`: swallows quota and privacy-mode errors.

- [ ] **Step 1:** Write both files to the interfaces above.
- [ ] **Step 2:** Run `npx next build`. Expected: build OK, no type errors.

### Task 2: Glass cats canvas

**Files:**
- Create: `components/archive/GlassCatsCanvas.tsx` (client)

**Interfaces:**
- Consumes: Task 1 types, swatches and `CAT_SIZES`.
- Produces: `default function GlassCatsCanvas(props: { cats: GlassCat[]; preview?: boolean; className?: string })`. The canvas fills its parent (absolute inset-0).

Behavior the implementer can't infer:
- **Cat shape, viewed from below:**
  - Body: a soft elongated shape about 70×26 px at medium size, with a head circle and a curved tail.
  - Body pass: fur color with `ctx.filter = "blur(10px)"` plus a second faint pass at `blur(18px)`, so it melts.
  - Beans: four paws drawn crisp (`filter = "none"`), each a main pad plus 4 toes, in the paw color.
- **Movement:**
  - Each cat has a heading and wanders with a small random turn per frame and a soft push back from the band edges.
  - About every 6–12s it pauses 1–3s.
  - Gait alternates diagonal paw pairs, and each planted paw drops one print.
  - Prints are stored in a ring buffer (max 300) and fade to 0 over 4s.
  - New cats from `props.cats` spawn at a random edge and walk in. Removed cats are dropped.
- **Petting:** a pointerdown within a cat's body radius makes it knead for 1.5s: it stops, and its beans pulse in scale 1 → 1.15 → 1.
- **Preview mode:** a single cat centered, facing right, gait running in place, no wandering, no prints.
- **Performance:**
  - DPR-aware sizing via ResizeObserver.
  - An IntersectionObserver plus `visibilitychange` start and stop the rAF loop.
  - Reduced motion draws one static frame.

- [ ] **Step 1:** Implement the component.
- [ ] **Step 2:** Build. Expected: OK.
- [ ] **Step 3:** Mount it temporarily in the archive header (Task 3 replaces this) and verify on :3100:
  - At 1440×900, a screenshot shows blurred bodies with crisp beans and fading prints.
  - At 390×844, the cats stay inside the band.
  - Scroll the band offscreen and use `$B js` to confirm a frame counter exposed on `window.__glassCatsFrames` stops increasing. Remove that debug counter after checking.

### Task 3: Header band and folded customizer

**Files:**
- Create: `components/archive/GlassCatsHeader.tsx` (client)
- Create: `components/archive/CatCustomizer.tsx` (client)
- Modify: `app/archive/page.tsx`: replace the h1 + subtitle block with `<GlassCatsHeader />`.
- Modify: `app/globals.css`: band gradient token(s) only if needed. Prefer existing color tokens via `color-mix`.

**Interfaces:**
- Consumes: Task 1 and Task 2.
- Produces:
  - `GlassCatsHeader()`, which takes no props.
  - `CatCustomizer(props: { cats: GlassCat[]; onAdd: (cat: Omit<GlassCat, "id">) => void; onRemove: (id: string) => void })`

Behavior:
- **Band:**
  - `max-w-page-wide`, rounded-2xl, `h-80`, or `h-60` under sm.
  - Frosted gradient from pale green (left) through cream to butter (right).
  - The canvas sits behind; the centered h1 and subtitle sit on top, crisp.
  - Residents: `RESIDENT_CATS` (first 2 under 640px via matchMedia), plus visitor cats.
- **Visitor cats:** start as `[]`, loaded with `loadVisitorCats()` in `useEffect`, saved on every change.
- **Customizer, folded:** a small glass "Make your cat" button under the band.
- **Customizer, unfolded:** opened with `AnimatePresence` (height and opacity, spring).
  - Fur swatch row, Size segmented control, Paw swatch row.
  - A 120px-tall preview using `GlassCatsCanvas preview`.
  - An "Add my cat" button.
  - A list of the visitor's cats (fur and paw dot pair, size), each with "Remove".
  - At 3 cats, Add is disabled and the note "You can keep up to 3 cats." shows.
  - Swatches are radio buttons with visible focus rings and aria-labels taken from the swatch labels.

- [ ] **Step 1:** Implement both components and wire up the page.
- [ ] **Step 2:** Build. Expected: OK.
- [ ] **Step 3:** Browser check on :3100:
  - The folded state shows the cats and the button only.
  - Click "Make your cat" and it unfolds.
  - Pick ginger, large, dark, then "Add my cat"; a new cat walks into the band.
  - Reload, and the cat is still there.
  - Remove it, reload, and it's gone.
  - Screenshots of the folded and unfolded states.
- [ ] **Step 4:** Review Focus checks:
  - Set localStorage to `"{bad"` and reload: the page renders with no errors.
  - Set it to 5 cats including one with `fur: "plaid"`: at most 3 valid cats load.
  - No hydration warning in `$B console`.
  - Emulate reduced motion (`$B js` with a matchMedia check, or a page `emulateMedia` if the browse tool supports it): cats are static and the customizer works.
