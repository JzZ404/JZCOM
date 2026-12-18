"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

// "random" in the Archive subtitle, set as six little letter dice (think
// Boggle) tossed on the page — the siblings are made of stuff too ("fun" is
// a balloon, "odd" is wet paint), and nothing says random like dice.
// - rest: each die sits at its own slight angle and height, as thrown;
//   one is the "lucky" green die.
// - hover: the dice rattle, like they're being shaken in a cup.
// - click: a roll — every die hops, tumbles with its face flickering
//   through random letters, and lands back on its letter with a bounce.
//   Each roll leaves a new random scatter and a new lucky die.

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

type Toss = { rotate: number; y: number; lucky: boolean };

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}
function toss(count: number): Toss[] {
  const lucky = Math.floor(Math.random() * count);
  return Array.from({ length: count }, (_, i) => ({ rotate: rand(-11, 11), y: rand(-0.09, 0.09), lucky: i === lucky }));
}
// The resting scatter for first paint — fixed, so server and client
// render the same thing.
const FIRST_TOSS: Toss[] = [
  { rotate: -7, y: 0.04, lucky: false },
  { rotate: 5, y: -0.06, lucky: false },
  { rotate: -3, y: 0.07, lucky: true },
  { rotate: 9, y: -0.03, lucky: false },
  { rotate: -9, y: 0.05, lucky: false },
  { rotate: 4, y: -0.07, lucky: false },
];

const rattle: Variants = {
  still: { x: "0em", rotate: 0 },
  shake: (i: number) => ({
    x: ["0em", "-0.03em", "0.035em", "-0.02em", "0em"],
    rotate: [0, -4, 3.5, -2.5, 0],
    transition: { duration: 0.22, delay: i * 0.025, repeat: Infinity, ease: "linear" },
  }),
};

export default function RandomDice({ word, className = "" }: { word: string; className?: string }) {
  const reduceMotion = useReducedMotion();
  const letters = word.split("");
  const [tosses, setTosses] = useState<Toss[]>(FIRST_TOSS.slice(0, letters.length));
  const [faces, setFaces] = useState<string[]>(letters);
  const [roll, setRoll] = useState(0);
  const [spins, setSpins] = useState<number[]>(letters.map(() => 0));
  const timers = useRef<number[]>([]);

  // While a die tumbles its face flickers through random letters; each die
  // stops on its own letter when its tumble ends.
  useEffect(() => {
    if (roll === 0) return;
    const start = performance.now();
    const ends = letters.map((_, i) => 520 + i * 55);
    const flicker = window.setInterval(() => {
      const t = performance.now() - start;
      setFaces(letters.map((ch, i) => (t < ends[i] ? LETTERS[Math.floor(Math.random() * LETTERS.length)] : ch)));
      if (t > Math.max(...ends)) window.clearInterval(flicker);
    }, 60);
    timers.current.push(flicker);
    return () => window.clearInterval(flicker);
    // letters is derived from `word`; a new roll is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roll]);

  useEffect(() => () => timers.current.forEach((t) => window.clearInterval(t)), []);

  function doRoll() {
    setTosses(toss(letters.length));
    if (reduceMotion) return;
    // Each die tumbles one or two full turns, alternating direction.
    setSpins((prev) => prev.map((s, i) => s + (i % 2 ? -1 : 1) * 360 * (Math.random() < 0.5 ? 1 : 2)));
    setRoll((r) => r + 1);
  }

  return (
    <motion.button
      type="button"
      aria-label={word}
      onClick={doRoll}
      initial="still"
      animate="still"
      whileHover="shake"
      whileFocus="shake"
      className={`inline-flex gap-[0.08em] align-baseline ${className}`}
      style={{ perspective: "20em" }}
    >
      {letters.map((_, i) => {
        const t = tosses[i];
        return (
          // Outer: where the die landed (angle + height), springs to each new toss.
          <motion.span
            key={i}
            aria-hidden="true"
            className="inline-block"
            animate={{ rotate: t.rotate, y: `${t.y}em` }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: reduceMotion ? 0 : 0.35 + i * 0.05 }}
          >
            {/* Middle: the hover rattle. */}
            <motion.span custom={i} variants={rattle} className="inline-block">
              {/* Inner: the die itself — hops and tumbles on a roll. */}
              <motion.span
                className={`random-die inline-flex items-center justify-center ${t.lucky ? "random-die-lucky" : ""}`}
                animate={
                  roll === 0
                    ? { rotateX: spins[i], y: "0em" }
                    : { rotateX: spins[i], y: ["0em", "-0.7em", "0em", "-0.14em", "0em"] }
                }
                transition={{
                  rotateX: { duration: 0.55 + i * 0.055, ease: [0.3, 0.7, 0.4, 1] },
                  y: { duration: 0.75 + i * 0.055, times: [0, 0.35, 0.68, 0.84, 1], ease: "easeOut" },
                }}
              >
                {faces[i]}
              </motion.span>
            </motion.span>
          </motion.span>
        );
      })}
    </motion.button>
  );
}
