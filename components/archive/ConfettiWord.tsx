"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion, type Variants } from "framer-motion";

// "fun" in the Archive subtitle. Two states:
// - hover: the balloon letters bounce up one after another with a little
//   squash-and-stretch, like they're jumping for joy;
// - click: confetti. Every click rolls a new burst — style (fountain, pop,
//   side spray, slow streamers), amount, piece shapes and colors all
//   change, so it's never the same twice. Every 10th click: pink cat paws.

const PALETTE = ["#679c1b", "#ccd927", "#e7b65a", "#e0e9b2", "#e5863a", "#f3a3b3", "#8fb52a", "#f6d38a"];

type BurstStyle = "fountain" | "pop" | "spray" | "streamers";
type Shape = "rect" | "round" | "strip" | "tri" | "paw";

// Easter egg inside the Easter egg: every 10th click, the burst is full of
// pink cat paws (classic paw-print shape: rounded heel pad, four oval toes).
const PAW_PINKS = ["#f3a3b3", "#e8829a", "#f7bccb", "#ef93a8"];
const PAW_EVERY = 10; // clicks
const PAW_SHARE = 0.45; // share of the pieces that are paws, on those clicks

function PawShape() {
  return (
    <svg viewBox="0 0 24 24" className="block h-full w-full" fill="currentColor" aria-hidden="true">
      <path d="M12 22.2c-3.7 0-6.6-1.9-6.6-4.5 0-2.6 2.7-6.2 6.6-6.2s6.6 3.6 6.6 6.2c0 2.6-2.9 4.5-6.6 4.5z" />
      <ellipse cx="4.6" cy="10.4" rx="2.1" ry="2.7" transform="rotate(-24 4.6 10.4)" />
      <ellipse cx="9.1" cy="5.4" rx="2.3" ry="2.9" transform="rotate(-8 9.1 5.4)" />
      <ellipse cx="14.9" cy="5.4" rx="2.3" ry="2.9" transform="rotate(8 14.9 5.4)" />
      <ellipse cx="19.4" cy="10.4" rx="2.1" ry="2.7" transform="rotate(24 19.4 10.4)" />
    </svg>
  );
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}
function pickN<T>(list: T[], n: number) {
  return [...list].sort(() => Math.random() - 0.5).slice(0, n);
}

// One burst's recipe, rolled fresh on every click.
function rollBurst(withPaws: boolean) {
  const style = (["fountain", "pop", "spray", "streamers"] as BurstStyle[])[Math.floor(Math.random() * 4)];
  const sprayDir = Math.random() < 0.5 ? -1 : 1;
  const colors = pickN(PALETTE, Math.floor(rand(3, 6)));
  const shapes = pickN<Shape>(["rect", "round", "strip", "tri"], Math.floor(rand(2, 5)));
  const count = Math.floor(style === "streamers" ? rand(16, 26) : rand(28, 56));
  const duration = style === "streamers" ? rand(2.2, 2.8) : rand(1.4, 2.0);
  const gravity = style === "streamers" ? rand(260, 380) : rand(700, 1150);
  const pieces = Array.from({ length: count }, () => {
    let angleDeg: number;
    let speed: number;
    if (style === "fountain") {
      angleDeg = -90 + rand(-30, 30);
      speed = rand(380, 640);
    } else if (style === "pop") {
      angleDeg = rand(-180, 180);
      speed = rand(160, 420);
    } else if (style === "spray") {
      angleDeg = -90 + sprayDir * rand(25, 75);
      speed = rand(300, 600);
    } else {
      angleDeg = -90 + rand(-55, 55);
      speed = rand(220, 380);
    }
    const a = (angleDeg * Math.PI) / 180;
    const vx = Math.cos(a) * speed;
    const vy = Math.sin(a) * speed;
    const times = [0, 0.15, 0.35, 0.55, 0.75, 1];
    const paw = withPaws && Math.random() < PAW_SHARE;
    const shape: Shape = paw ? "paw" : style === "streamers" ? "strip" : shapes[Math.floor(Math.random() * shapes.length)];
    // Streamers drift and flutter sideways as they fall.
    const flutter = style === "streamers" ? rand(18, 40) : 0;
    return {
      color: paw ? PAW_PINKS[Math.floor(Math.random() * PAW_PINKS.length)] : colors[Math.floor(Math.random() * colors.length)],
      shape,
      size: paw ? rand(0.7, 1.05) : rand(0.28, 0.6),
      // Paws tumble more gently than paper, so they read as paws.
      xs: times.map((t, i) => vx * t * duration + (i % 2 ? flutter : -flutter) * t),
      ys: times.map((t) => vy * t * duration + 0.5 * gravity * (t * duration) ** 2),
      spin: paw ? rand(-260, 260) : rand(-900, 900),
      times,
    };
  });
  return { pieces, duration };
}

function Burst({ x, y, withPaws }: { x: number; y: number; withPaws: boolean }) {
  const { pieces, duration } = useMemo(() => rollBurst(withPaws), [withPaws]);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed z-40" style={{ left: x, top: y }}>
      {pieces.map((p, i) => {
        const w = p.shape === "strip" ? p.size * 0.35 : p.size;
        const h = p.shape === "strip" ? p.size * 2.2 : p.shape === "rect" ? p.size * 0.6 : p.size;
        return (
          <motion.span
            key={i}
            className="absolute block"
            style={
              p.shape === "paw"
                ? { width: `${p.size}rem`, height: `${p.size}rem`, color: p.color }
                : {
                    width: `${w}rem`,
                    height: `${h}rem`,
                    background: p.color,
                    borderRadius: p.shape === "round" ? "50%" : p.shape === "strip" ? "999px" : "1px",
                    clipPath: p.shape === "tri" ? "polygon(50% 0, 100% 100%, 0 100%)" : undefined,
                  }
            }
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            animate={{ x: p.xs, y: p.ys, rotate: p.spin, opacity: [1, 1, 1, 1, 0.85, 0] }}
            transition={{ duration, ease: "linear", times: p.times }}
          >
            {p.shape === "paw" && <PawShape />}
          </motion.span>
        );
      })}
    </div>
  );
}

const letterVariants: Variants = {
  rest: { y: "0em", scaleX: 1, scaleY: 1 },
  // Jump: crouch (squash) → leap (stretch) → land (squash) → settle.
  bounce: (i: number) => ({
    y: ["0em", "0.04em", "-0.32em", "0em", "0em"],
    scaleX: [1, 1.12, 0.92, 1.1, 1],
    scaleY: [1, 0.86, 1.1, 0.9, 1],
    transition: { duration: 0.6, delay: i * 0.09, repeat: Infinity, repeatDelay: 0.35, ease: "easeInOut" },
  }),
};

export default function ConfettiWord({
  letters,
  label,
  className = "",
}: {
  /** The word's letters, each with its own color and resting tilt. */
  letters: { ch: string; color: string; tilt: number }[];
  label: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; withPaws: boolean }[]>([]);
  const clicks = useRef(0);

  return (
    <>
      <motion.button
        type="button"
        aria-label={label}
        className={className}
        initial="rest"
        animate="rest"
        whileHover="bounce"
        whileFocus="bounce"
        onClick={(e) => {
          if (reduceMotion) return;
          const r = e.currentTarget.getBoundingClientRect();
          clicks.current += 1;
          const burst = {
            withPaws: clicks.current % PAW_EVERY === 0,
            id: Date.now() + Math.random(),
            x: r.left + r.width * rand(0.3, 0.7),
            y: r.top + r.height * rand(0.2, 0.45),
          };
          setBursts((b) => [...b, burst]);
          setTimeout(() => setBursts((b) => b.filter((x) => x.id !== burst.id)), 3200);
        }}
      >
        <span aria-hidden="true">
          {letters.map((l, i) => (
            // Outer span bounces (from its base); inner keeps the resting tilt.
            <motion.span key={i} custom={i} variants={letterVariants} className="inline-block origin-bottom">
              <span className="inline-block" style={{ color: l.color, rotate: `${l.tilt}deg` }}>
                {l.ch}
              </span>
            </motion.span>
          ))}
        </span>
      </motion.button>
      {typeof document !== "undefined" &&
        createPortal(
          bursts.map((b) => <Burst key={b.id} x={b.x} y={b.y} withPaws={b.withPaws} />),
          document.body,
        )}
    </>
  );
}
