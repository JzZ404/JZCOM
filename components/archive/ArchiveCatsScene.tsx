"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MAX_VISITOR_CATS, RESIDENT_CATS, type GlassCat } from "@/data/glassCats";
import GlassCatsCanvas from "./GlassCatsCanvas";
import CatCustomizer from "./CatCustomizer";
import { loadVisitorCats, saveVisitorCats } from "./glassCatsStorage";

// The Archive page as a sheet of glass: resident cats (plus the visitor's
// own, restored from their browser) wander the whole page underneath the
// content — a fixed canvas behind everything, bounded by this section.
// On top: the page title, the folded "Make your cat" panel, and `children`
// (the project grid).
export default function ArchiveCatsScene({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  // Visitor cats load after mount — the server render has none, so this
  // never causes a hydration mismatch.
  const [visitorCats, setVisitorCats] = useState<GlassCat[]>([]);
  const [isPhone, setIsPhone] = useState(false);

  useEffect(() => {
    setVisitorCats(loadVisitorCats());
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const updateVisitorCats = (next: GlassCat[]) => {
    setVisitorCats(next);
    saveVisitorCats(next);
  };

  const cats = useMemo(
    () => [...RESIDENT_CATS.slice(0, isPhone ? 3 : RESIDENT_CATS.length), ...visitorCats],
    [isPhone, visitorCats],
  );

  return (
    <section ref={sectionRef} className="px-3 pt-8 pb-16">
      {/* Behind all page content (z-0 vs the content's z-10); clicks pass
          through — GlassCatsCanvas hit-tests cats on empty background. */}
      <GlassCatsCanvas cats={cats} boundsRef={sectionRef} className="pointer-events-none fixed inset-0 z-0" />

      <div className="relative z-10">
        <div className="mx-auto max-w-page-wide pt-10 text-center">
          <h1 className="glass-band-text text-[length:var(--text-h1)] font-semibold tracking-tight">Archive</h1>
          <p className="glass-band-text mt-3 text-[length:var(--text-body)] text-[var(--color-muted)]">
            Something fun, something odd, something random.
          </p>
        </div>

        <CatCustomizer
          cats={visitorCats}
          onAdd={(cat) => {
            if (visitorCats.length >= MAX_VISITOR_CATS) return;
            updateVisitorCats([...visitorCats, { ...cat, id: `visitor-${Date.now().toString(36)}` }]);
          }}
          onRemove={(id) => updateVisitorCats(visitorCats.filter((c) => c.id !== id))}
        />

        {children}
      </div>
    </section>
  );
}
