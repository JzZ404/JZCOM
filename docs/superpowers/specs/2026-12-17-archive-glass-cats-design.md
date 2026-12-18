# Archive header: cats on the glass

## Intent
The Archive page already treats every card as liquid glass on hover. The header extends that idea: the visitor is looking up from under a sheet of frosted glass while cats walk across the top of it. Their bodies read as soft, melting blurs; their pink toe beans press against the glass and stay crisp; each step leaves a paw print that fades. Visitors can make their own cat, and it is still there when they come back. (Reference: Joyce's screenshots of a "cats seen from below" video. Visual idea only. The cats are original, drawn in code, not copied art.)

## Goals
- A glass band at the top of /archive with "Archive" and the subtitle ("Something fun, something odd, something random.") sitting crisp on our side of the glass, and cats wandering behind it.
- Body blurred, beans and prints sharp: the core look.
- A small "Make your cat" panel with preset choices:
  - **Fur color:** about 6 swatches (e.g. cream, ginger, gray, brown tabby-tone, black, white).
  - **Size:** small / medium / large.
  - **Paw color:** about 4 swatches (pinks, plus a dark bean for dark cats).
  - A live preview cat, and an "Add my cat" button.
- A visitor can keep up to 3 cats, each removable. They're saved in the visitor's browser and come back on the next visit on that device.
- Clicking a cat makes it stop and knead the glass, so its beans press in.

## Non-goals
- No server: cats aren't shared between visitors or devices.
- No sound or voice (the reference had this; not asked for).
- No cat names, patterns or uploaded art (fields are fur, size and paw only).

## Anti-goals
- Must not slow the page or delay the cards loading below it.
- Must not look like a copy of the reference game's art.
- Must not cover the heading. The text stays readable at all times.

## Constraints
- Next.js 16, Tailwind v4 tokens in `app/globals.css`, Framer Motion is available. Content and presets live in `data/`, per CLAUDE.md.
- Reduced motion: cats sit still and nothing animates.
- The animation pauses when the band is scrolled offscreen or the tab is hidden.
- Mobile: the band is shorter, there are fewer resident cats, and the panel becomes a bottom sheet.

## Approaches considered
- **A. One canvas, redrawn every frame (chosen).** Every cat is drawn in code: a blurred body pass, then a crisp pass for beans and prints. It stays smooth with many cats and hundreds of prints, and the blur looks the same in every browser. The cost is that cats are code-drawn shapes, not illustrations.
- **B. A DOM/SVG element per cat, moved with CSS or Framer.** Easier to swap in drawn art later, but blur filters on many moving elements and hundreds of print nodes get heavy, especially on phones.
- **C. A WebGL shader.** The most realistic glass press, but much more work and harder to change. Overkill for a header.

Joyce described the customization fields without objecting to A; A is Claude's pick.

## Design
- **Band:** spans the page content width (`max-w-page-wide`), about 320px tall on desktop and 240px on mobile, rounded. The frosted background is a soft gradient from the site palette (pale green on the left, cream in the middle, warm butter on the right).
- **Cats:** viewed from below.
  - Body: an elongated soft shape with head and tail, drawn with a canvas blur filter so it melts.
  - Paws: four crisp pads in the chosen paw color, each a main pad plus 4 toe beans.
  - Walking: alternating paw positions, gentle steering wander inside the band, occasional pause or sit, and turning at the edges.
  - Prints: one per step, in the paw color, fading out over about 4s.
- **Resident cats:** 4 on desktop, 2 on mobile, with varied defaults defined in `data/`.
- **Customizer:** folded by default, so visitors see only the cats plus a small "Make your cat" button. Clicking it unfolds a small glass window in place (an animated open). The window has:
  - Swatch rows for Fur and Paw color, segmented buttons for Size.
  - A preview cat walking in place, and an "Add my cat" button.
  - A list of the visitor's cats, each with a remove button.
  - A "3 cats max" state that disables Add and explains why.
- **Storage:** localStorage key `archive-glass-cats-v1`, holding an array of `{ id, fur, size, paw }`. Bad or old data is ignored.

## Files (Claude's call)
- `data/glassCats.ts`: swatches, sizes, resident cats.
- `components/archive/GlassCatsHeader.tsx`: band layout, heading and subtitle, button.
- `components/archive/GlassCatsCanvas.tsx`: simulation and drawing loop.
- `components/archive/CatCustomizer.tsx`: the panel.
- `components/archive/glassCatsStorage.ts`: load and save.

## Left to the builder
Exact cat proportions, blur amounts, walking speed and print fade timing, all tuned by eye against the reference.
