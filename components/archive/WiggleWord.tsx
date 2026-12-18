"use client";

import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import PaintDrips, { type DripOrigin } from "./PaintDrips";
import { motion, useReducedMotion } from "framer-motion";

// "odd" in the Archive subtitle: hover it (or tap it on a phone) and a
// wave rolls through its letters; click it and paint drips off them onto
// the top edge of the photo below (PaintDrips).

const letterVariants = {
  rest: { y: "0em", scaleY: 1 },
  // A wave rolling through the word: each letter bobs up and down (and
  // stretches a touch as it rises, like something liquid), a beat behind
  // the one before it.
  wiggle: (i: number) => ({
    y: ["0em", "-0.16em", "0em", "0.1em", "0em"],
    scaleY: [1, 1.08, 1, 0.95, 1],
    transition: { duration: 1.1, delay: i * 0.16, repeat: Infinity, ease: "easeInOut" as const },
  }),
};

export default function WiggleWord({
  word,
  className = "",
  letterStyles,
  dripColor,
}: {
  word: string;
  className?: string;
  /** Resting look per letter (e.g. an off-baseline offset) — kept on an
      inner span so the wiggle animation doesn't overwrite it. */
  letterStyles?: CSSProperties[];
  /** Click makes paint drip off the letters in this color. */
  dripColor?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [tapped, setTapped] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; origins: DripOrigin[] }[]>([]);

  // 5 drips from random spots along the letters' visible bottoms (measured
  // after their stretch/sway transforms), slightly staggered.
  function drip(button: HTMLElement) {
    if (!dripColor || reduceMotion) return;
    const letters = [...button.querySelectorAll<HTMLElement>("[data-drip-letter]")].map((el) => el.getBoundingClientRect());
    if (!letters.length) return;
    const fontPx = parseFloat(getComputedStyle(button).fontSize) || 24;
    // Where a drop lands: the top edge of the first Archive card below it
    // (visible ones only — the grid renders a hidden phone copy too). If
    // nothing's below, it just falls a short way and splats in the air.
    const cards = [...document.querySelectorAll<HTMLElement>("[data-archive-card]")]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    const origins: DripOrigin[] = Array.from({ length: 5 }, (_, k) => {
      const r = letters[Math.floor(Math.random() * letters.length)];
      const x = r.left + r.width * (0.2 + Math.random() * 0.6);
      const y = r.bottom - fontPx * 0.12;
      const below = cards.filter((c) => x >= c.left + 4 && x <= c.right - 4 && c.top > y).sort((a, b) => a.top - b.top)[0];
      return {
        x,
        y,
        size: fontPx * (0.16 + Math.random() * 0.1),
        delay: k * 0.09 + Math.random() * 0.12,
        landY: below ? below.top : y + fontPx * 4,
      };
    });
    const id = Date.now() + Math.random();
    setBursts((b) => [...b, { id, origins }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 2200);
  }
  return (
    <motion.button
      type="button"
      className={className}
      aria-label={word}
      initial="rest"
      animate={tapped ? "wiggle" : "rest"}
      whileHover="wiggle"
      whileFocus="wiggle"
      onClick={(e) => {
        drip(e.currentTarget);
        // Touch has no hover: a tap also wiggles it for a moment.
        if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return;
        setTapped(true);
        setTimeout(() => setTapped(false), 1600);
      }}
    >
      {word.split("").map((ch, i) => (
        <motion.span key={i} custom={i} variants={letterVariants} aria-hidden="true" className="inline-block origin-bottom">
          <span data-drip-letter className="relative inline-block" style={letterStyles?.[i]}>
            {ch}
          </span>
        </motion.span>
      ))}
      {typeof document !== "undefined" &&
        createPortal(
          bursts.map((b) => <PaintDrips key={b.id} origins={b.origins} color={dripColor ?? "currentColor"} />),
          document.body,
        )}
    </motion.button>
  );
}
