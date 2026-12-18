"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

// A handful of paint drips for "odd" (clicked): each one swells out from
// the bottom of a letter, stretches into a teardrop, lets go and falls with
// gravity onto the top edge of the photo below, squashes into a splat
// sitting on that edge, lingers, and fades. Rendered fixed at viewport
// coordinates (via a portal from WiggleWord) so drops can fall past the
// subtitle.

export type DripOrigin = {
  x: number;
  y: number;
  size: number;
  delay: number;
  /** Viewport y of the surface it lands on (top edge of the photo below). */
  landY: number;
};

const GRAVITY = 2200; // px/s² — sets how long the fall takes for its distance
const FORM = 0.55; // s — swelling and stretching at the letter
const HOLD = 0.6; // s — splat sits on the edge
const FADE = 0.45; // s

function Drip({ x, y, size, delay, landY, color }: DripOrigin & { color: string }) {
  const h = size * 1.35; // teardrop height at scale 1
  // Falling, the drop is stretched to ~1.3x; its bottom touches the edge at
  // impact. Splatted (scaleY 0.25), it sits right on top of the edge.
  const impactY = Math.max(h, landY - y - h * 1.3);
  const splatY = Math.max(h, landY - y - h * 0.25);
  const drop = Math.sqrt((2 * impactY) / GRAVITY);
  const t = FORM + drop + HOLD + FADE;
  const tForm = FORM / t;
  const tLand = (FORM + drop) / t;
  const tHold = (FORM + drop + HOLD) / t;
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none fixed z-40 block"
      style={{
        left: x - size / 2,
        top: y,
        width: size,
        height: h,
        background: color,
        // Teardrop: narrow at the top where it hangs from the letter.
        borderRadius: "50% 50% 50% 50% / 30% 30% 70% 70%",
        transformOrigin: "50% 0%",
      }}
      initial={{ scaleX: 0.3, scaleY: 0, y: 0, opacity: 1 }}
      animate={{
        // swell → stretch long → let go and fall (slimmer) → hit → splat on
        // the edge → sit → gone
        scaleX: [0.3, 0.9, 0.75, 0.7, 2.1, 2.2, 2.2],
        scaleY: [0, 0.8, 1.5, 1.3, 0.25, 0.22, 0.22],
        y: [0, 0, 2, impactY, splatY, splatY, splatY],
        opacity: [1, 1, 1, 1, 1, 1, 0],
      }}
      transition={{
        duration: t,
        delay,
        times: [0, tForm * 0.55, tForm, tLand, Math.min(tHold, tLand + 0.04), tHold, 1],
        ease: ["easeOut", "easeInOut", "easeIn", "easeOut", "linear", "easeIn"],
      }}
    />
  );
}

export default function PaintDrips({ origins, color }: { origins: DripOrigin[]; color: string }) {
  const stable = useMemo(() => origins, [origins]);
  return (
    <>
      {stable.map((o, i) => (
        <Drip key={i} {...o} color={color} />
      ))}
    </>
  );
}
