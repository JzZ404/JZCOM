"use client";

import { useEffect, useRef } from "react";

// The Archive page title drawn as particles: the word is rasterized once
// (in the page's own heading font, size and tracking) and sampled into a
// few hundred dots. Moving the pointer through it pushes nearby dots away;
// displaced dots light up through the site greens, then spring home and
// fade back to the text color when the pointer leaves. Still until touched
// — no idle motion. The real <h1> text stays in the DOM (visually hidden)
// for screen readers and search; an invisible copy sets the layout size.

const SAMPLE_GAP = 2.2; // css px between sampled dots
const DOT_R = 0.95; // css px
const PAD = 48; // css px of canvas around the text, room to scatter into
const PUSH_RADIUS = 52; // css px — how far the pointer reaches
const PUSH = 1.7; // strength of the scatter (vs. SPRING: a local ripple, not a hole)
const SPRING = 0.075; // pull back home
const DAMPING = 0.84;
// Text color → olive → bright green → lime, by how far a dot is displaced.
const RAMP = ["#2b3a1a", "#4d6927", "#679c1b", "#8fb52a", "#b3c932", "#ccd927"];

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

export default function ParticleTitle({ text, className = "" }: { text: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const sizer = sizerRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !sizer || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;

    // Rasterize the word exactly as the hidden sizer renders it, then keep
    // every SAMPLE_GAP-th inked pixel as a dot's home.
    const build = () => {
      const box = sizer.getBoundingClientRect();
      const cs = getComputedStyle(sizer);
      w = Math.ceil(box.width + PAD * 2);
      h = Math.ceil(box.height + PAD * 2);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in o) (o as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#000";
      o.fillText(text, w / 2, h / 2 + parseFloat(cs.fontSize) * 0.04);
      const data = o.getImageData(0, 0, w, h).data;
      const next: Dot[] = [];
      for (let y = 0; y < h; y += SAMPLE_GAP) {
        for (let x = 0; x < w; x += SAMPLE_GAP) {
          const a = data[(Math.round(y) * w + Math.round(x)) * 4 + 3];
          if (a > 128) next.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        }
      }
      dots = next;
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Bucket dots by color so each color is one path + one fill.
      const buckets: Dot[][] = RAMP.map(() => []);
      for (const d of dots) {
        const off = Math.hypot(d.x - d.hx, d.y - d.hy);
        buckets[Math.min(RAMP.length - 1, Math.floor(off / 2.5))].push(d);
      }
      buckets.forEach((list, i) => {
        if (!list.length) return;
        ctx.fillStyle = RAMP[i];
        ctx.beginPath();
        for (const d of list) {
          ctx.moveTo(d.x + DOT_R, d.y);
          ctx.arc(d.x, d.y, i ? DOT_R * 1.15 : DOT_R, 0, Math.PI * 2);
        }
        ctx.fill();
      });
    };

    const step = () => {
      let moving = false;
      for (const d of dots) {
        if (pointer) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          if (dist < PUSH_RADIUS) {
            const f = (1 - dist / PUSH_RADIUS) * PUSH;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
        }
        d.vx = (d.vx + (d.hx - d.x) * SPRING) * DAMPING;
        d.vy = (d.vy + (d.hy - d.y) * SPRING) * DAMPING;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02 || Math.abs(d.x - d.hx) > 0.1 || Math.abs(d.y - d.hy) > 0.1) moving = true;
      }
      draw();
      // Stop the loop once everything is home and the pointer is gone.
      raf = moving || pointer ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      if (!raf && !reduceMotion) raf = requestAnimationFrame(step);
    };

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      pointer = toLocal(e);
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) build();
    });
    const ro = new ResizeObserver(() => build());
    ro.observe(sizer);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerdown", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointercancel", onLeave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointercancel", onLeave);
    };
  }, [text]);

  return (
    // The wrapper is padded out (and pulled back with a negative margin) so
    // the pointer starts scattering a little before it reaches the letters.
    <div ref={wrapRef} className="relative mx-auto -my-12 w-fit touch-pan-y px-12 py-12">
      <h1 className="sr-only">{text}</h1>
      <span ref={sizerRef} aria-hidden="true" className={`invisible block ${className}`}>
        {text}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
