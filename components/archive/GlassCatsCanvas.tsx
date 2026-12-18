"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CAT_SIZES, FUR_SWATCHES, PAW_SWATCHES, findSwatch, type GlassCat } from "@/data/glassCats";

// Cats walking on top of a sheet of frosted glass, seen from underneath:
// whatever is close to the glass is sharp, whatever is higher up melts into
// a soft blur. So a walking cat is a blurry loaf with crisp toe beans (and
// fading prints); a sitting cat's haunch presses in sharp; a lying cat's
// whole belly comes into focus.
//
// Two modes:
// - Page mode (`boundsRef` given): a fixed, full-viewport canvas behind the
//   page content — the glass stays still and the cards scroll over it. Cats
//   live in viewport coordinates and turn away from the screen edges, never
//   closer than EDGE_GAP px. Below the bounds element (the Archive section)
//   the canvas is clipped, so cats slip under the footer instead of over it.
// - Preview mode: one cat walking in place inside its own small box.
//
// Seen from below, a cat is a soft loaf: even-width body with a rounded
// head end, a lighter belly patch, a tail, and four paws tucked inside the
// outline — front pair at the shoulders, back pair at the hips — each a
// main pad + four toes pointing forward.
//
// Drawing, per frame: prints → blurred bodies (+ fur around the paws, +
// lifted paws) → crisp planted beans. Blur is done with canvas shadows
// instead of ctx.filter (unsupported in Safari): every shape is drawn far
// off-canvas and only its blurred shadow is shifted back into view.

type Paw = { side: -1 | 1; front: boolean };
type Activity = "walk" | "stand" | "sit" | "lie";
type Anchor = { x: number; y: number; angle: number };
type Bounds = { left: number; right: number; top: number; bottom: number };

type SimCat = {
  config: GlassCat;
  x: number;
  y: number;
  heading: number; // radians, 0 = facing right
  targetHeading: number;
  turnVel: number; // rad/s — eased, so turns are arcs, not snaps
  speed: number; // current px/s (eases toward cruise or 0)
  cruise: number;
  scale: number;
  gait: number; // 0..1 gait cycle position
  tail: number; // tail angle offset, lags behind turns
  tailVel: number;
  tailSide: 1 | -1; // which side the tail curls to when sitting/lying
  phase: number; // per-cat offset so idle motion isn't in sync
  nextTurnAt: number;
  activity: Activity;
  activityUntil: number;
  nextRestAt: number;
  sit: number; // 0..1 eased pose weights
  lie: number;
  kneadUntil: number;
  // Per-paw shade offset (toward white +, toward black −), fixed for the
  // cat's life — real beans are never all exactly the same pink.
  pawJitter: number[];
  // Where each planted paw is stuck to the glass (world coords), so the
  // crisp bean and its print are the exact same mark. null while lifted.
  anchors: (Anchor | null)[];
};

type Print = { x: number; y: number; angle: number; scale: number; color: string; born: number };

const PRINT_LIFETIME = 4000; // ms
const MAX_PRINTS = 300;
const SHADOW_SHIFT = 10000; // device px — how far off-canvas the shadow-casting shapes are drawn
const STRIDE = 10; // px at scale 1
const EDGE_GAP = 5; // px — a cat's body never gets closer than this to the page edge
const EDGE_LOOKAHEAD = 70; // px — start curving away this far before the gap
const REACH = 38; // px at scale 1 — nose distance from the cat's center
const PAWS: Paw[] = [
  { side: -1, front: true },
  { side: 1, front: true },
  { side: -1, front: false },
  { side: 1, front: false },
];
// Paw rest positions (cat frame, scale 1) per pose.
const SIT_PAWS = [
  [11, -3.2],
  [11, 3.2],
  [-8, -10.5],
  [-8, 10.5],
];
const LIE_PAWS = [
  [23, -4.5],
  [23, 4.5],
  [-12, -11.5],
  [-12, 11.5],
];

// Base drawing size: shapes below are authored at ~60px body length
// (~105px with tail) at scale 1.
const DRAW_SCALE = 1.1;
// The customizer preview box is much smaller than the page.
const PREVIEW_SCALE = 1.5;

function furColor(cat: GlassCat) {
  return findSwatch(FUR_SWATCHES, cat.fur)?.color ?? FUR_SWATCHES[0].color;
}
function pawColor(cat: GlassCat) {
  return findSwatch(PAW_SWATCHES, cat.paw)?.color ?? PAW_SWATCHES[0].color;
}
function pawShade(cat: SimCat, i: number) {
  return shade(pawColor(cat.config), cat.pawJitter[i]);
}
// Mix a hex color toward black (amount < 0) or white (amount > 0).
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const target = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  const ch = (v: number) => Math.round(v + (target - v) * t);
  return `rgb(${ch((n >> 16) & 255)} ${ch((n >> 8) & 255)} ${ch(n & 255)})`;
}

// Page cats shrink a little on narrow screens so phones aren't swamped.
// `rem` = root font size ÷ 16, so cats grow with the rest of the site on
// big monitors (1 at 1512px wide and below).
function sizeScale(cat: GlassCat, preview: boolean, viewWidth: number, rem: number) {
  const fit = preview ? PREVIEW_SCALE : Math.min(1, Math.max(0.7, viewWidth / 1100));
  return (CAT_SIZES.find((s) => s.id === cat.size)?.scale ?? 1) * DRAW_SCALE * fit * rem;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}
function smoothstep(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}
function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function toWorld(cat: SimCat, lx: number, ly: number): Anchor {
  const cos = Math.cos(cat.heading);
  const sin = Math.sin(cat.heading);
  return { x: cat.x + lx * cos - ly * sin, y: cat.y + lx * sin + ly * cos, angle: cat.heading };
}
function toLocal(cat: SimCat, wx: number, wy: number) {
  const dx = wx - cat.x;
  const dy = wy - cat.y;
  const cos = Math.cos(cat.heading);
  const sin = Math.sin(cat.heading);
  return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos };
}

function makeSimCat(
  config: GlassCat,
  spawn: Bounds,
  scale: number,
  now: number,
  enterFromEdge: boolean,
  preview: boolean,
): SimCat {
  const inset = REACH * scale + EDGE_GAP + 10;
  let x = rand(spawn.left + inset, Math.max(spawn.left + inset + 1, spawn.right - inset));
  let y = rand(spawn.top + inset, Math.max(spawn.top + inset + 1, spawn.bottom - inset));
  let heading = rand(0, Math.PI * 2);
  if (preview) {
    x = (spawn.left + spawn.right) / 2 + 12 * scale; // nudge right so body + tail sit centered
    y = (spawn.top + spawn.bottom) / 2;
    heading = 0;
  } else if (enterFromEdge) {
    // Start at a left/right edge, walking in.
    const fromLeft = Math.random() < 0.5;
    x = fromLeft ? spawn.left + inset : spawn.right - inset;
    heading = (fromLeft ? 0 : Math.PI) + rand(-0.3, 0.3);
  }
  const cruise = 26 * Math.sqrt(scale) * rand(0.85, 1.15);
  return {
    config,
    x,
    y,
    heading,
    targetHeading: heading,
    turnVel: 0,
    speed: enterFromEdge || preview ? cruise : 0,
    cruise,
    scale,
    gait: Math.random(),
    tail: 0,
    tailVel: 0,
    tailSide: Math.random() < 0.5 ? 1 : -1,
    phase: rand(0, 1000),
    nextTurnAt: now + rand(1500, 4000),
    activity: "walk",
    activityUntil: 0,
    nextRestAt: now + rand(4000, 12000),
    sit: 0,
    lie: 0,
    kneadUntil: 0,
    pawJitter: [0, 1, 2, 3].map(() => rand(-0.16, 0.16)),
    anchors: [null, null, null, null],
  };
}

// Paw state while walking, in the cat's own frame (x forward, y to the
// side). Diagonal pairs alternate. A planted paw slides backward relative
// to the body at exactly walking speed (it stays put on the glass); a
// lifted one swings forward on an eased curve. `lift` 0 = pressed flat.
function pawState(cat: SimCat, paw: Paw) {
  const s = cat.scale;
  const stride = STRIDE * s;
  const baseX = (paw.front ? 13 : -13) * s;
  const baseY = paw.side * 6.2 * s;
  const pairA = paw.front === (paw.side === -1); // front-left + back-right
  const t = (cat.gait + (pairA ? 0 : 0.5)) % 1;
  if (t < 0.5) return { x: baseX + stride / 2 - (t / 0.5) * stride, y: baseY, lift: 0 };
  const u = (t - 0.5) / 0.5;
  return { x: baseX - stride / 2 + smoothstep(u) * stride, y: baseY, lift: Math.sin(Math.PI * u) };
}

// One paw pressed on glass, drawn like a classic paw print: a rounded
// triangular main pad (wide at the heel, with a soft notch in the middle of
// its base) and four oval toes — the two middle ones larger and further
// forward, the two outer ones smaller, lower, and tilted outward. Toes point
// toward +x. Authored in "print" coords (u = sideways, v = toward the toes)
// and mapped into the cat's frame. `spread` > 1 fans the toes (kneading).
const PAW_SIZE = 0.85;
const PAD: [number, number][][] = [
  // [u, v] cubic segments: start, then (c1, c2, end) triples
  [[0, 1.45]],
  [[0.9, 1.45], [2.75, -0.6], [2.7, -1.85]],
  [[2.65, -2.85], [1.3, -3.0], [0.55, -2.7]],
  [[0.25, -2.55], [-0.25, -2.55], [-0.55, -2.7]],
  [[-1.3, -3.0], [-2.65, -2.85], [-2.7, -1.85]],
  [[-2.75, -0.6], [-0.9, 1.45], [0, 1.45]],
];
// [u, v, half-width, half-length, outward tilt]
const TOES: [number, number, number, number, number][] = [
  [-1.45, 3.0, 1.15, 1.5, 0.12],
  [1.45, 3.0, 1.15, 1.5, 0.12],
  [-3.43, 0.86, 1.0, 1.3, 0.45],
  [3.43, 0.86, 1.0, 1.3, 0.45],
];
function beansPath(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, spread = 1) {
  const k = PAW_SIZE * s;
  const at = (u: number, v: number): [number, number] => [x + v * k, y + u * k];
  const [sx, sy] = at(PAD[0][0][0], PAD[0][0][1]);
  ctx.moveTo(sx, sy);
  for (const seg of PAD.slice(1)) {
    const [c1, c2, e] = seg.map(([u, v]) => at(u, v));
    ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]);
  }
  ctx.closePath();
  for (const [u, v, hw, hl, tilt] of TOES) {
    const [cx, cy] = at(u * spread, v + (spread - 1) * 0.8);
    const rot = Math.sign(u) * tilt;
    ctx.moveTo(cx + Math.cos(rot) * hl * k, cy + Math.sin(rot) * hl * k);
    ctx.ellipse(cx, cy, hl * k, hw * k, rot, 0, Math.PI * 2);
  }
}

// The loaf: hind half and fore half as two ellipses, each tilted by half
// the spine bend so the body curves into turns, plus a head bump and ears.
// Sitting foreshortens it (seen from below, an upright cat is short, with a
// round haunch); lying widens it a little (belly spread on the glass).
function bodyPath(ctx: CanvasRenderingContext2D, s: number, bend: number, fluff: number, sit: number, lie: number) {
  const f = 1 + fluff;
  const hindX = (-9 + 3 * sit) * s;
  const hindRx = (20 - 6 * sit) * s * f;
  const hindRy = (10.5 + 2.5 * sit + 2 * lie) * s * f;
  const foreX = (9 - 5 * sit) * s;
  const foreRx = (19 - 8 * sit) * s * f;
  const foreRy = (10 - 1.5 * sit + 1.6 * lie) * s * f;
  const headX = (26 - 9 * sit + 1 * lie) * s;
  const headR = (9 - 1.5 * sit) * s * f;
  ctx.beginPath();
  ctx.ellipse(hindX, 0, hindRx, hindRy, -bend / 2, 0, Math.PI * 2);
  const fy = Math.sin(bend) * 3 * s;
  ctx.moveTo(foreX + foreRx, fy);
  ctx.ellipse(foreX, fy, foreRx, foreRy, bend / 2, 0, Math.PI * 2);
  const hy = Math.sin(bend) * 8 * s;
  ctx.moveTo(headX + headR, hy);
  ctx.arc(headX, hy, headR, 0, Math.PI * 2);
  for (const side of [-1, 1]) {
    ctx.moveTo(headX + 5 * s + 3 * s, hy + side * 6 * s);
    ctx.arc(headX + 5 * s, hy + side * 6 * s, 3 * s, 0, Math.PI * 2);
  }
}

// Tail as a filled outline along a quadratic curve, with a width profile:
// short hair tapers from base to tip; long hair swells into a bushy plume
// and rounds off at the tip.
function tailPath(
  ctx: CanvasRenderingContext2D,
  p0: [number, number],
  c: [number, number],
  p2: [number, number],
  s: number,
  long: boolean,
) {
  const N = 16;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const mt = 1 - t;
    const x = mt * mt * p0[0] + 2 * mt * t * c[0] + t * t * p2[0];
    const y = mt * mt * p0[1] + 2 * mt * t * c[1] + t * t * p2[1];
    const dx = 2 * mt * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]);
    const dy = 2 * mt * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]);
    const len = Math.hypot(dx, dy) || 1;
    const half = long
      ? (1.7 + 4.4 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.8)) ** 0.8) * s
      : (1.9 - 1.1 * t) * s;
    left.push([x - (dy / len) * half, y + (dx / len) * half]);
    right.push([x + (dy / len) * half, y - (dx / len) * half]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (const [x, y] of left) ctx.lineTo(x, y);
  // Rounded tip.
  const tip = left[N];
  const tipR = Math.hypot(tip[0] - right[N][0], tip[1] - right[N][1]) / 2;
  const ang = Math.atan2(right[N][1] - tip[1], right[N][0] - tip[0]);
  ctx.arc((tip[0] + right[N][0]) / 2, (tip[1] + right[N][1]) / 2, tipR, ang + Math.PI, ang, true);
  for (let i = N; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
}

// Clicks on anything interactive or on a card never reach the cats.
const CAT_CLICK_BLOCKERS = "a, button, input, label, select, textarea, img, video, canvas, nav, footer, h1, h2, p, .group";

export default function GlassCatsCanvas({
  cats,
  preview = false,
  boundsRef,
  className = "",
}: {
  cats: GlassCat[];
  preview?: boolean;
  /** Page mode: the element whose page-space box the cats wander in. */
  boundsRef?: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const pageMode = !preview && !!boundsRef;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<Map<string, SimCat>>(new Map());
  const printsRef = useRef<Print[]>([]);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1, rem: 1 });
  const catsRef = useRef(cats);
  const drawRef = useRef<(now: number) => void>(() => {});
  const boundsFnRef = useRef<() => Bounds>(() => ({ left: 0, right: 0, top: 0, bottom: 0 }));
  const spawnFnRef = useRef<() => Bounds>(() => ({ left: 0, right: 0, top: 0, bottom: 0 }));
  const mountedAtRef = useRef(0);
  // No animation loop runs under reduced motion, so new cats must appear
  // in view instead of walking in from an edge.
  const reduceMotionRef = useRef(false);

  // Keep the simulation's cat list in sync with props: new cats walk in
  // from an edge (or appear in place on first paint), removed ones vanish.
  useEffect(() => {
    catsRef.current = cats;
    const sim = simRef.current;
    const { w, rem } = sizeRef.current;
    const now = performance.now();
    const firstPaint = now - mountedAtRef.current < 400;
    const ids = new Set(cats.map((c) => c.id));
    for (const id of [...sim.keys()]) if (!ids.has(id)) sim.delete(id);
    for (const cat of cats) {
      const existing = sim.get(cat.id);
      if (existing) {
        existing.config = cat;
        existing.scale = sizeScale(cat, preview, w, rem);
        if (preview) {
          const b = boundsFnRef.current();
          existing.x = (b.left + b.right) / 2 + 12 * existing.scale;
        }
      } else if (w > 0) {
        const enter = !preview && !firstPaint && !reduceMotionRef.current;
        sim.set(cat.id, makeSimCat(cat, spawnFnRef.current(), sizeScale(cat, preview, w, rem), now, enter, preview));
      }
    }
    drawRef.current(now);
  }, [cats, preview]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    mountedAtRef.current = performance.now();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduceMotionRef.current = reduceMotion;

    // The cats' world is the canvas itself — the whole viewport in page
    // mode (the glass doesn't scroll), the little box in preview.
    const bounds = (): Bounds => ({ left: 0, right: sizeRef.current.w, top: 0, bottom: sizeRef.current.h });
    const spawn = (): Bounds => {
      const b = bounds();
      // Page mode: keep new cats out from under the fixed nav.
      return pageMode ? { ...b, top: Math.min(b.bottom - 1, 80 * sizeRef.current.rem) } : b;
    };
    boundsFnRef.current = bounds;
    spawnFnRef.current = spawn;

    // Hard edge: the cat's body never gets closer than EDGE_GAP to an edge.
    const keepInside = (cat: SimCat, b: Bounds) => {
      const r = REACH * cat.scale + EDGE_GAP;
      cat.x = Math.min(Math.max(cat.x, b.left + r), Math.max(b.left + r, b.right - r));
      cat.y = Math.min(Math.max(cat.y, b.top + r), Math.max(b.top + r, b.bottom - r));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
      sizeRef.current = { w: rect.width, h: rect.height, dpr, rem };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const now = performance.now();
      for (const cat of catsRef.current) {
        if (!simRef.current.has(cat.id)) {
          simRef.current.set(cat.id, makeSimCat(cat, spawn(), sizeScale(cat, preview, rect.width, rem), now, false, preview));
        }
      }
      const b = bounds();
      for (const cat of simRef.current.values()) {
        cat.scale = sizeScale(cat.config, preview, rect.width, rem);
        if (preview) {
          cat.x = rect.width / 2 + 12 * cat.scale;
          cat.y = rect.height / 2;
        } else {
          keepInside(cat, b);
        }
      }
      draw(now);
    };

    const step = (cat: SimCat, dt: number, now: number, b: Bounds) => {
      const kneading = now < cat.kneadUntil;
      const poseW = cat.sit + cat.lie;

      if (!preview) {
        // Rest now and then: stand for a beat, sit for a while, or lie down.
        if (cat.activity === "walk" && !kneading && now > cat.nextRestAt) {
          const r = Math.random();
          cat.activity = r < 0.3 ? "stand" : r < 0.65 ? "sit" : "lie";
          const [min, max] = cat.activity === "stand" ? [1200, 3000] : cat.activity === "sit" ? [4000, 8000] : [6000, 12000];
          cat.activityUntil = now + rand(min, max);
        } else if (cat.activity !== "walk" && now > cat.activityUntil) {
          cat.activity = "walk";
          cat.nextRestAt = now + rand(6000, 14000);
        }
      }
      const resting = !preview && (cat.activity !== "walk" || kneading);

      // Ease speed toward cruise (or a stop). A sitting/lying cat stands
      // back up fully before it starts walking again.
      const targetSpeed = resting || poseW > 0.05 ? 0 : cat.cruise;
      cat.speed += (targetSpeed - cat.speed) * Math.min(1, dt * (targetSpeed === 0 ? 3.2 : 1.8));
      if (cat.speed < 0.5 && targetSpeed === 0) cat.speed = 0;

      // Pose: settle into sit/lie only once stopped; rise before walking.
      const sitT = cat.activity === "sit" && cat.speed < 2 ? 1 : 0;
      const lieT = cat.activity === "lie" && cat.speed < 2 ? 1 : 0;
      cat.sit += (sitT - cat.sit) * Math.min(1, dt * 2.2);
      cat.lie += (lieT - cat.lie) * Math.min(1, dt * 1.8);

      const stride = STRIDE * cat.scale;
      const prevGait = cat.gait;
      // When stopping, the paw in the air still finishes its step and
      // lands (gait keeps going to the next touchdown) instead of hovering.
      const midStep = cat.gait % 0.5 > 0.01 && cat.gait % 0.5 < 0.49;
      const gaitSpeed = Math.max(cat.speed, targetSpeed === 0 && midStep ? cat.cruise * 0.6 : 0);
      cat.gait = (cat.gait + (gaitSpeed * dt) / (2 * stride)) % 1;
      if (targetSpeed === 0 && !midStep && cat.speed === 0) cat.gait = (Math.round(cat.gait * 2) / 2) % 1;

      // Tail: a damped spring that trails behind turns, swishes idly (wider
      // while standing), and curls around to one side when sitting/lying.
      const idle = Math.sin(now / 900 + cat.phase) * (cat.speed < 2 ? 0.4 : 0.18) * (1 - 0.6 * poseW);
      const curl = cat.tailSide * (2.1 * cat.sit + 1.4 * cat.lie);
      const tailTarget = -cat.turnVel * 0.55 + idle + curl;
      cat.tailVel += ((tailTarget - cat.tail) * 14 - cat.tailVel * 5) * dt;
      cat.tail += cat.tailVel * dt;

      if (preview) return;

      // Steering: wander in a new direction every few seconds. Near an edge
      // the inward push grows the closer the cat's nose gets, so it curves
      // away well before the hard EDGE_GAP limit. Heading follows through a
      // damped spring on turn velocity — every turn is a smooth arc.
      const r = REACH * cat.scale + EDGE_GAP;
      const push = (dist: number) => Math.max(0, 1 - (dist - r) / EDGE_LOOKAHEAD);
      const px = push(cat.x - b.left) - push(b.right - cat.x);
      const py = push(cat.y - b.top) - push(b.bottom - cat.y);
      if (px || py) {
        const hx = Math.cos(cat.heading) + px * 2.5;
        const hy = Math.sin(cat.heading) + py * 2.5;
        cat.targetHeading = Math.atan2(hy, hx);
        cat.nextTurnAt = now + rand(1200, 2500);
      } else if (now > cat.nextTurnAt) {
        cat.targetHeading = cat.heading + rand(-0.9, 0.9);
        cat.nextTurnAt = now + rand(2000, 5000);
      }
      const diff = wrapAngle(cat.targetHeading - cat.heading);
      const moving = Math.min(1, cat.speed / cat.cruise);
      cat.turnVel += (diff * 3.2 - cat.turnVel * 2.6) * dt;
      cat.heading += cat.turnVel * dt * (0.25 + 0.75 * moving);
      cat.x += Math.cos(cat.heading) * cat.speed * dt;
      cat.y += Math.sin(cat.heading) * cat.speed * dt;
      keepInside(cat, b);

      // Paws: a sitting/lying cat has no walking anchors. Otherwise lifting
      // releases a paw's anchor; a paw that just touched down sticks where
      // it is and leaves a print at exactly that spot.
      if (cat.sit + cat.lie > 0.02) {
        cat.anchors = [null, null, null, null];
        return;
      }
      const crossed = (p: number) =>
        prevGait <= cat.gait ? prevGait < p && cat.gait >= p : p >= prevGait || p <= cat.gait;
      PAWS.forEach((paw, i) => {
        const st = pawState(cat, paw);
        if (st.lift > 0) {
          cat.anchors[i] = null;
          return;
        }
        const pairA = paw.front === (paw.side === -1);
        const landed = crossed(pairA ? 0 : 0.5);
        if (!landed && cat.anchors[i]) return;
        const anchor = toWorld(cat, st.x, st.y);
        cat.anchors[i] = anchor;
        if (landed && gaitSpeed > 1) {
          printsRef.current.push({ ...anchor, scale: cat.scale, color: pawShade(cat, i), born: now });
          if (printsRef.current.length > MAX_PRINTS) printsRef.current.shift();
        }
      });
    };

    // A paw's position in the cat's frame: stuck to its anchor while
    // planted, following the gait while walking, blending to the sit/lie
    // rest spots as the pose settles (a little soft mid-move).
    const pawLocal = (cat: SimCat, i: number) => {
      const st = pawState(cat, PAWS[i]);
      const a = preview ? null : cat.anchors[i];
      let x = st.x;
      let y = st.y;
      let rot = 0;
      if (st.lift === 0 && a) {
        const l = toLocal(cat, a.x, a.y);
        x = l.x;
        y = l.y;
        rot = a.angle - cat.heading;
      }
      const poseW = Math.min(1, cat.sit + cat.lie);
      if (poseW < 0.001) return { x, y, lift: st.lift, rot };
      const s = cat.scale;
      const sitShare = cat.sit / (cat.sit + cat.lie);
      const rx = lerp(LIE_PAWS[i][0], SIT_PAWS[i][0], sitShare) * s;
      const ry = lerp(LIE_PAWS[i][1], SIT_PAWS[i][1], sitShare) * s;
      return {
        x: lerp(x, rx, poseW),
        y: lerp(y, ry, poseW),
        lift: st.lift * (1 - poseW) + 4 * poseW * (1 - poseW) * 0.45,
        rot: rot * (1 - poseW),
      };
    };

    function draw(now: number) {
      const { w, h, dpr } = sizeRef.current;
      if (!ctx || w === 0) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      // Page mode: nothing below the end of the Archive section (the footer
      // scrolls up over an empty strip).
      ctx.save();
      const end = pageMode ? boundsRef?.current?.getBoundingClientRect().bottom : undefined;
      if (end !== undefined && end < h) {
        ctx.beginPath();
        ctx.rect(0, 0, canvas!.width, Math.max(0, end) * dpr);
        ctx.clip();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Paws and prints are on the glass but still a touch soft — the same
      // off-canvas shadow blur as the bodies, just very small.
      const softPaw = (scale: number, color: string) => {
        ctx.shadowColor = color;
        ctx.shadowBlur = 1.1 * scale * dpr;
      };

      // Prints on the glass, easing out.
      printsRef.current = printsRef.current.filter((p) => now - p.born < PRINT_LIFETIME);
      ctx.setTransform(dpr, 0, 0, dpr, -SHADOW_SHIFT, 0);
      ctx.shadowOffsetX = SHADOW_SHIFT;
      for (const p of printsRef.current) {
        const age = (now - p.born) / PRINT_LIFETIME;
        ctx.globalAlpha = 0.3 * (1 - smoothstep(age));
        ctx.fillStyle = p.color;
        softPaw(p.scale, p.color);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.beginPath();
        beansPath(ctx, 0, 0, p.scale * 0.9);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      const sim = [...simRef.current.values()];

      // Pass 1 — everything above the glass, blurred via off-canvas shadows.
      // The closer to the glass, the less blur: lying cats come into focus.
      ctx.setTransform(dpr, 0, 0, dpr, -SHADOW_SHIFT, 0);
      ctx.shadowOffsetX = SHADOW_SHIFT;
      ctx.shadowOffsetY = 0;
      for (const cat of sim) {
        const s = cat.scale;
        const long = cat.config.coat === "long";
        const fur = furColor(cat.config);
        const { sit, lie } = cat;
        const bend = Math.max(-0.4, Math.min(0.4, cat.turnVel * 0.35)) * (1 - sit);
        const focus = 1 - 0.55 * lie; // blur multiplier
        const breathe = 1 + 0.018 * lie * Math.sin(now / 750 + cat.phase);
        // A tiny side-to-side sway with each step.
        const sway = Math.sin(cat.gait * Math.PI * 4) * 0.5 * s * Math.min(1, cat.speed / cat.cruise);
        ctx.save();
        ctx.translate(cat.x, cat.y);
        ctx.rotate(cat.heading);
        ctx.translate(0, sway);
        ctx.fillStyle = fur;
        ctx.shadowColor = fur;

        // Tail: thin and tapering (short hair) or a bushy plume (long hair),
        // trailing turns, curled to one side when sitting/lying. Long tails
        // get an extra wide, faint fuzz pass.
        const tailLen = (long ? 44 : 34) * s;
        const ta = Math.PI + cat.tail - bend / 2;
        const t0: [number, number] = [(-24 + 9 * sit + 2 * lie) * s, 0];
        const tc: [number, number] = [
          t0[0] + Math.cos(ta - cat.tail * 0.5) * tailLen * 0.55,
          Math.sin(ta - cat.tail * 0.5) * tailLen * 0.55,
        ];
        const t2: [number, number] = [t0[0] + Math.cos(ta) * tailLen, Math.sin(ta) * tailLen];
        if (long) {
          ctx.globalAlpha = 0.45;
          ctx.shadowBlur = 12 * s * dpr * focus;
          tailPath(ctx, t0, tc, t2, s * 1.25, true);
          ctx.fill();
        }
        ctx.globalAlpha = 0.9;
        ctx.shadowBlur = (long ? 6 : 3) * s * dpr * focus;
        tailPath(ctx, t0, tc, t2, s, long);
        ctx.fill();

        // Soft halo (fuzzier for long hair), then the main body.
        ctx.globalAlpha = (long ? 0.45 : 0.25) * (1 - 0.4 * lie);
        ctx.shadowBlur = (long ? 16 : 9) * s * dpr * focus;
        bodyPath(ctx, s * breathe, bend, long ? 0.16 : 0.06, sit, lie);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.shadowBlur = (long ? 7 : 3.5) * s * dpr * focus;
        bodyPath(ctx, s * breathe, bend, long ? 0.04 : 0, sit, lie);
        ctx.fill();

        // Sitting: the haunch presses on the glass — a sharper round seat.
        if (sit > 0.02) {
          ctx.globalAlpha = 0.7 * sit;
          ctx.shadowColor = shade(fur, -0.06);
          ctx.shadowBlur = (long ? 3.5 : 1.8) * s * dpr;
          ctx.beginPath();
          ctx.ellipse(-6 * s, 0, 11 * s, 10.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Belly: the lighter patch between the paws — bigger and sharper
        // when lying on it.
        ctx.globalAlpha = 0.55 + 0.25 * lie;
        ctx.shadowColor = shade(fur, 0.35);
        ctx.shadowBlur = (4 - 2 * lie) * s * dpr;
        ctx.beginPath();
        ctx.ellipse((-1 + 2 * lie - 4 * sit) * s, 0, (11 + 5 * lie - 3 * sit) * s, (4.6 + 2.6 * lie) * s, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fur around each paw (darker fringe), and lifted paws, soft.
        ctx.translate(0, -sway); // paws don't sway with the body
        for (let i = 0; i < PAWS.length; i++) {
          const st = pawLocal(cat, i);
          ctx.globalAlpha = 0.5 * (1 - st.lift * 0.6);
          ctx.shadowColor = shade(fur, -0.25);
          ctx.shadowBlur = 2.5 * s * dpr;
          ctx.beginPath();
          ctx.arc(st.x + 0.8 * s, st.y, 5.6 * s, 0, Math.PI * 2);
          ctx.fill();
          if (st.lift > 0.05) {
            ctx.globalAlpha = 0.55 * st.lift;
            ctx.shadowColor = pawShade(cat, i);
            ctx.shadowBlur = (1.5 + 3 * st.lift) * s * dpr;
            ctx.beginPath();
            beansPath(ctx, st.x, st.y, s);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;

      // Pass 2 — beans pressed on the glass: nearly crisp (just softened),
      // fading as they lift.
      ctx.setTransform(dpr, 0, 0, dpr, -SHADOW_SHIFT, 0);
      ctx.shadowOffsetX = SHADOW_SHIFT;
      for (const cat of sim) {
        const s = cat.scale;
        const kneading = now < cat.kneadUntil;
        // Kneading: front paws take turns pressing (eased), toes spreading.
        const knead = kneading ? Math.sin((now / 1000) * Math.PI * 3) : 0;
        ctx.save();
        ctx.translate(cat.x, cat.y);
        ctx.rotate(cat.heading);
        for (let i = 0; i < PAWS.length; i++) {
          const paw = PAWS[i];
          const color = pawShade(cat, i);
          ctx.fillStyle = color;
          softPaw(s, color);
          const st = pawLocal(cat, i);
          const press = kneading && paw.front ? smoothstep(Math.max(0, paw.side * knead)) : 0;
          ctx.globalAlpha = (1 - st.lift) ** 2;
          if (ctx.globalAlpha < 0.02) continue;
          ctx.save();
          ctx.translate(st.x, st.y);
          ctx.rotate(st.rot);
          ctx.beginPath();
          beansPath(ctx, 0, 0, s * (1 + 0.12 * press), 1 + 0.18 * press);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.restore(); // section clip
    }
    drawRef.current = draw;

    // Animation loop — runs while visible (page mode: whenever the tab is
    // visible; preview: while its box is on screen). Reduced motion: one
    // still frame.
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));
      last = now;
      const b = bounds();
      for (const cat of simRef.current.values()) step(cat, dt, now, b);
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || reduceMotion || !onScreen || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let io: IntersectionObserver | undefined;
    if (!pageMode) {
      io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      });
      io.observe(canvas);
    }
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    // The section clip moves with scroll; a still (reduced-motion) frame
    // needs redrawing for it.
    const onScrollStill = () => {
      if (reduceMotion) draw(performance.now());
    };
    if (pageMode) window.addEventListener("scroll", onScrollStill, { passive: true });

    // Page mode: the canvas sits behind the content (pointer-events: none),
    // so clicks on empty page background are hit-tested against the cats
    // here. Walking cat → kneads; resting cat → gets up and walks on.
    const catAt = (clientX: number, clientY: number) => {
      const px = clientX;
      const py = clientY;
      for (const cat of [...simRef.current.values()].reverse()) {
        const dx = px - cat.x;
        const dy = py - cat.y;
        const along = dx * Math.cos(cat.heading) + dy * Math.sin(cat.heading);
        const across = -dx * Math.sin(cat.heading) + dy * Math.cos(cat.heading);
        if (along > -30 * cat.scale && along < 36 * cat.scale && Math.abs(across) < 13 * cat.scale) return cat;
      }
      return undefined;
    };
    const blocked = (target: EventTarget | null) => target instanceof Element && !!target.closest(CAT_CLICK_BLOCKERS);
    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion || blocked(e.target)) return;
      const cat = catAt(e.clientX, e.clientY);
      if (!cat) return;
      if (cat.activity !== "walk") {
        cat.activity = "walk";
        cat.nextRestAt = performance.now() + rand(6000, 14000);
      } else {
        cat.kneadUntil = performance.now() + 1800;
      }
    };
    let cursorOn = false;
    const onPointerMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      const over = !blocked(e.target) && !!catAt(e.clientX, e.clientY);
      if (over !== cursorOn) {
        cursorOn = over;
        document.body.style.cursor = over ? "pointer" : "";
      }
    };
    if (pageMode) {
      window.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    start();

    return () => {
      stop();
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScrollStill);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      if (cursorOn) document.body.style.cursor = "";
    };
  }, [preview, pageMode, boundsRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
