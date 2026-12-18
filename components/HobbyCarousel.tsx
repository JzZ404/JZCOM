"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import PlaceholderBlock from "./case-study/PlaceholderBlock";
import { useRemScale } from "./useRemScale";

// objectPosition is CSS object-position verbatim — for a photo whose
// focal point isn't dead center (e.g. a headshot that gets top-cropped at
// a square aspect ratio), same convention as Project.coverPosition.
export type Hobby = { label: string; image?: string; zoom?: number; objectPosition?: string };

// Slight alternating tilt per card, same "pinned photo" playfulness as the
// case-study sticky notes, rather than a flat uniform grid.
const TILTS = [-3, 2, -2, 3];

// Fades the track's own edges to transparent instead of hard-cutting
// whatever card happens to sit at the scroll boundary.
const EDGE_FADE = {
  maskImage:
    "linear-gradient(to right, transparent 0, black 3rem, black calc(100% - 3rem), transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0, black 3rem, black calc(100% - 3rem), transparent 100%)",
};

export default function HobbyCarousel({ hobbies }: { hobbies: Hobby[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const remScale = useRemScale();

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    // 24 = the track's gap-6 (1.5rem), which grows with the root font size.
    const step = card ? card.offsetWidth + 24 * remScale : 260 * remScale;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <div className="relative">
      {/* py (not just pb) so a card's hover scale has room to grow without
          getting clipped — overflow-x-auto forces overflow-y to clip too,
          per the CSS spec, so the box itself has to be tall enough instead. */}
      <div
        ref={trackRef}
        style={EDGE_FADE}
        tabIndex={0}
        role="region"
        aria-label="Hobbies"
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-2 py-12"
      >
        {hobbies.map((hobby, i) => (
          <div
            key={i}
            style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
            className="cursor-sparkle w-56 shrink-0 snap-center rounded-xl bg-[var(--color-card)] p-3 shadow-[0px_4px_10px_rgba(0,0,0,0.12)] transition-[transform,box-shadow] duration-200 [transform:rotate(var(--tilt))] hover:z-10 hover:shadow-[0px_10px_24px_rgba(0,0,0,0.22)] hover:[transform:rotate(var(--tilt))_scale(1.06)]"
          >
            {hobby.image ? (
              <div className="aspect-square w-full overflow-hidden rounded-lg">
                <img
                  src={hobby.image}
                  alt={hobby.label}
                  width={224}
                  height={224}
                  style={hobby.zoom ? { transform: `scale(${hobby.zoom})` } : undefined}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <PlaceholderBlock label={hobby.label} height={224} />
            )}
            <p className="mt-2 text-center text-[length:calc(0.875*var(--tr))] font-semibold text-[var(--color-fg)]">
              {hobby.label}
            </p>
          </div>
        ))}
      </div>

      <motion.button
        type="button"
        aria-label="Previous"
        onClick={() => scrollByCard(-1)}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        transition={{ type: "spring", stiffness: 500, damping: 25 }}
        className="absolute top-1/2 -left-4 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg)] shadow-md hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] xl:flex"
      >
        ←
      </motion.button>
      <motion.button
        type="button"
        aria-label="Next"
        onClick={() => scrollByCard(1)}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        transition={{ type: "spring", stiffness: 500, damping: 25 }}
        className="absolute top-1/2 -right-4 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg)] shadow-md hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] xl:flex"
      >
        →
      </motion.button>
    </div>
  );
}
