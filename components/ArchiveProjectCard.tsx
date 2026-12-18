"use client";

import { motion } from "framer-motion";
import type { ArchiveProject } from "@/data/archive";

// Hover-to-play video preview — temporarily disabled, bring back later.
// (Extracted live top/bottom edge colors from the playing frame to fill
// the object-contain letterbox instead of blurring a second copy of the
// video underneath. Logic worked, just parking the whole feature for now.)
//
// function averageRgb(data: Uint8ClampedArray): string {
//   let r = 0;
//   let g = 0;
//   let b = 0;
//   const count = data.length / 4;
//   for (let i = 0; i < data.length; i += 4) {
//     r += data[i];
//     g += data[i + 1];
//     b += data[i + 2];
//   }
//   return `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`;
// }

export default function ArchiveProjectCard({
  project,
  className = "",
  delay = 0,
}: {
  project: ArchiveProject;
  className?: string;
  delay?: number;
}) {
  const [first, ...rest] = project.images;
  // const fgVideoRef = useRef<HTMLVideoElement>(null);
  // // Offscreen, never appended to the DOM — just used to read pixels off
  // // the currently-playing frame.
  // const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // const rafRef = useRef<number | null>(null);
  // const [playing, setPlaying] = useState(false);
  // // A click "pins" the video playing even after the mouse leaves — a second
  // // click un-pins it and stops it right away, back to the default image.
  // const [locked, setLocked] = useState(false);
  // // Colors sampled live off the video's own top/bottom edge pixels, used to
  // // fill the letterbox gap so it blends by matching color instead of by
  // // blurring a second copy of the video underneath.
  // const [edgeColors, setEdgeColors] = useState<{ top: string; bottom: string } | null>(null);
  //
  // function sampleEdgeColors() {
  //   const video = fgVideoRef.current;
  //   if (video && video.videoWidth > 0) {
  //     if (!canvasRef.current) canvasRef.current = document.createElement("canvas");
  //     const canvas = canvasRef.current;
  //     const w = 24;
  //     const h = 24;
  //     canvas.width = w;
  //     canvas.height = h;
  //     const ctx = canvas.getContext("2d");
  //     if (ctx) {
  //       ctx.drawImage(video, 0, 0, w, h);
  //       const top = ctx.getImageData(0, 0, w, 2).data;
  //       const bottom = ctx.getImageData(0, h - 2, w, 2).data;
  //       setEdgeColors({ top: averageRgb(top), bottom: averageRgb(bottom) });
  //     }
  //   }
  //   rafRef.current = requestAnimationFrame(sampleEdgeColors);
  // }
  //
  // function startPlaying() {
  //   if (!project.video) return;
  //   setPlaying(true);
  //   fgVideoRef.current?.play();
  //   if (rafRef.current === null) rafRef.current = requestAnimationFrame(sampleEdgeColors);
  // }
  //
  // function stopPlaying() {
  //   if (!project.video) return;
  //   setPlaying(false);
  //   fgVideoRef.current?.pause();
  //   if (fgVideoRef.current) fgVideoRef.current.currentTime = 0;
  //   if (rafRef.current !== null) {
  //     cancelAnimationFrame(rafRef.current);
  //     rafRef.current = null;
  //   }
  //   setEdgeColors(null);
  // }
  //
  // function handleEnter() {
  //   startPlaying();
  // }
  //
  // // Plain hover (never clicked) stops on mouse-out same as before — a
  // // locked card ignores this and keeps playing regardless of the mouse.
  // function handleLeave() {
  //   if (locked) return;
  //   stopPlaying();
  // }
  //
  // function handleClick() {
  //   if (!project.video) return;
  //   if (locked) {
  //     setLocked(false);
  //     stopPlaying();
  //   } else {
  //     setLocked(true);
  //     if (!playing) startPlaying();
  //   }
  // }

  const isClaw = project.interactive === "claw";

  return (
    <motion.div
      // Landing surface for the paint drips from "odd" in the Archive title.
      data-archive-card
      initial={{ opacity: 0, y: "2rem", scale: 0.97 }}
      whileInView={{ opacity: 1, y: "0rem", scale: 1 }}
      viewport={{ once: false, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
      // "Interactive claw machine": grab cursor invites the hover, whileTap
      // gives a little squeeze-down-and-release like actually pressing the
      // machine's button — a small, real nod to the theme instead of a
      // generic hover state.
      whileTap={isClaw ? { scale: 0.96 } : undefined}
      className={`group overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.12),0px_1px_2px_0px_rgba(0,0,0,0.08)] transition-shadow duration-300 hover:shadow-[0px_1px_3px_0px_rgba(0,0,0,0.30),0px_4px_8px_3px_rgba(0,0,0,0.15)] ${isClaw ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
      // Feeds the glass panel's moving highlight (.liquid-glass::before in
      // globals.css) — written straight to CSS vars, no React re-render.
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--glass-x", `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty("--glass-y", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      // onMouseEnter={handleEnter}
      // onMouseLeave={handleLeave}
      // onClick={handleClick}
    >
      <div className="relative">
        {project.layout === "row" ? (
          // flex-grow = each photo's aspect ratio, so every photo ends up the
          // same height with its natural width — no cropping.
          <div className="flex gap-0.5 transition-[scale] duration-500 ease-soft group-hover:scale-[1.03] group-hover:duration-700 motion-reduce:transition-none">
            {project.images.map((img, i) => (
              <img
                loading="lazy"
                decoding="async"
                key={img.src}
                src={img.src}
                alt={`${project.title} — photo ${i + 1}`}
                style={{ aspectRatio: img.aspectRatio, flex: `${img.aspectRatio} 1 0%` }}
                className="min-w-0 object-cover"
              />
            ))}
          </div>
        ) : project.layout === "stack" ? (
          <div className="flex flex-col gap-0.5 transition-[scale] duration-500 ease-soft group-hover:scale-[1.03] group-hover:duration-700 motion-reduce:transition-none">
            {project.images.map((img, i) => (
              <img
                loading="lazy"
                decoding="async"
                key={img.src}
                src={img.src}
                alt={`${project.title} — photo ${i + 1}`}
                style={{ aspectRatio: img.aspectRatio }}
                className="w-full object-cover"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 transition-[scale] duration-500 ease-soft group-hover:scale-[1.03] group-hover:duration-700 motion-reduce:transition-none">
            <img
              loading="lazy"
              decoding="async"
              src={first.src}
              alt={`${project.title} — photo 1`}
              style={{ aspectRatio: first.aspectRatio }}
              className="w-full object-cover"
            />
            {/* Even split regardless of each photo's own aspect ratio — cropped
                to match via object-cover, so the row reads as one balanced
                line instead of one photo dominating over a squeezed other. */}
            <div className="flex h-48 gap-0.5 sm:h-56">
              {rest.map((img, i) => (
                <div key={img.src} className="flex-1 overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={img.src}
                    alt={`${project.title} — photo ${i + 2}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hover-to-play video preview — temporarily disabled, bring back later.
        {project.video && (
          <div
            className={`absolute inset-0 overflow-hidden transition-opacity duration-150 ${
              playing ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            style={{
              background: edgeColors
                ? `linear-gradient(to bottom, ${edgeColors.top}, transparent 25%, transparent 75%, ${edgeColors.bottom})`
                : undefined,
            }}
          >
            <video
              ref={fgVideoRef}
              src={project.video}
              muted
              loop
              playsInline
              style={project.videoScale ? { transform: `scale(${project.videoScale})` } : undefined}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>
        )}
        */}

        {/* Liquid-glass sheet over the whole photo area: on hover it fades
            in, so the photos defocus behind glass (blurred, slightly bent,
            colors kept and boosted — see .liquid-glass in globals.css). The
            title + caption then pop in on top with a small springy
            overshoot, a beat after the glass. Touch screens can't hover
            (Tailwind's group-hover only fires on hover-capable devices), so
            there the glass stays off and the title sits on a small glass
            label in the bottom-left corner instead. */}
        <div className="liquid-glass pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-hover:duration-500 group-hover:ease-soft motion-reduce:transition-none [@media(hover:none)]:hidden" />
        <div className="liquid-glass-refract pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-hover:duration-700 group-hover:ease-soft motion-reduce:transition-none [@media(hover:none)]:hidden" />
        <div className="liquid-glass-rim pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-hover:duration-500 group-hover:ease-soft motion-reduce:transition-none [@media(hover:none)]:hidden" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 [@media(hover:none)]:items-end [@media(hover:none)]:justify-start [@media(hover:none)]:p-3">
          <div className="translate-y-2 scale-[0.94] text-center opacity-0 transition-[opacity,scale,translate] duration-200 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-hover:delay-75 group-hover:duration-[650ms] group-hover:ease-spring motion-reduce:transition-none [@media(hover:none)]:liquid-glass-label [@media(hover:none)]:translate-y-0 [@media(hover:none)]:scale-100 [@media(hover:none)]:text-left [@media(hover:none)]:opacity-100">
            {project.title && (
              <h2 className="font-serif text-[length:var(--text-greeting)] leading-tight font-bold text-balance text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.25),0_2px_18px_rgb(0_0_0/0.35)]">
                {project.title}
              </h2>
            )}
            {project.caption && (
              <p className="mx-auto mt-2 max-w-[32ch] text-[length:var(--text-caption)] leading-snug text-pretty text-white/95 [text-shadow:0_1px_2px_rgb(0_0_0/0.3),0_1px_12px_rgb(0_0_0/0.45)] [@media(hover:none)]:hidden">
                {project.caption}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
