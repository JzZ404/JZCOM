"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Project } from "@/data/projects";
import { pickColorsAt } from "./pickColorsAt";
import { useRemScale } from "./useRemScale";

type Sprinkle = { id: number; x: number; y: number; dx: number; dy: number; color: string };

const SPRINKLE_COUNT = 10;
// The burst spans one two-color gradient, each sprinkle a step further along
// it. The colors are eyedropped from the cover where you click (see
// pickColorsAt); if they can't be read, it falls back to the site's dark →
// light green.
const FALLBACK_COLORS: [string, string] = ["var(--color-primary-dark)", "var(--color-primary-light)"];
const sprinkleColor = (i: number, [from, to]: [string, string]) =>
  `color-mix(in oklch, ${to} ${Math.round((i / (SPRINKLE_COUNT - 1)) * 100)}%, ${from})`;
const NAVIGATE_DELAY_MS = 380;

const cardVariants = {
  rest: { y: "0rem" },
  hover: { y: "-0.5rem" },
};

const imageVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.05 },
};

export default function ProjectCard({
  project,
  // Defaults to h3 for the common case (embedded under WorkSection's h2 on
  // the homepage). WorkSection passes h2 here when it's rendering as the
  // whole /work page, so the card title stays one level under whatever
  // heading is actually above it instead of hardcoding a skip.
  titleLevel = "h3",
}: {
  project: Project;
  titleLevel?: "h2" | "h3";
}) {
  const Title = titleLevel;
  const router = useRouter();
  const [sprinkles, setSprinkles] = useState<Sprinkle[]>([]);
  // Falls back to the plain placeholder block if a project's cover image
  // hasn't been dropped into /public/images/<slug>/ yet.
  const [coverFailed, setCoverFailed] = useState(false);
  const remScale = useRemScale();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cover = e.currentTarget.querySelector<HTMLImageElement | HTMLVideoElement>("video, img");
    const colors = (cover && pickColorsAt(cover, e.clientX, e.clientY)) || FALLBACK_COLORS;

    const burst = Array.from({ length: SPRINKLE_COUNT }, (_, i) => {
      const angle = (i / SPRINKLE_COUNT) * Math.PI * 2 + Math.random() * 0.5;
      const distance = (36 + Math.random() * 36) * remScale;
      return {
        id: Date.now() + i,
        x,
        y,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        color: sprinkleColor(i, colors),
      };
    });
    setSprinkles(burst);
    setTimeout(() => router.push(`/work/${project.slug}`), NAVIGATE_DELAY_MS);
  }

  return (
    // No initial/whileInView/viewport here on purpose — this card is a
    // stagger child. Its "hidden"/"show" state comes from the parent grid
    // in WorkSection, which is what makes the cards in a row reveal one
    // after another instead of all at once.
    <motion.div
      variants={{ hidden: { opacity: 0, y: "1rem" }, show: { opacity: 1, y: "0rem" } }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Link
        href={`/work/${project.slug}`}
        onClick={handleClick}
        data-cursor-pill="View Project"
        className="group relative block"
      >
        {/* Two-layer key+ambient shadows follow Material Design 3's elevation
            tokens (rest ≈ M3 level 1, hover ≈ level 3) rather than a single
            flat drop-shadow — that's what gives real M3 elevation its depth. */}
        <motion.div
          className="flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.12),0px_1px_2px_0px_rgba(0,0,0,0.08)] transition-shadow duration-300 group-hover:shadow-[0px_1px_3px_0px_rgba(0,0,0,0.30),0px_4px_8px_3px_rgba(0,0,0,0.15),0_0_45px_color-mix(in_srgb,color-mix(in_srgb,var(--color-primary)_35%,var(--color-bg)_65%)_50%,transparent)]"
          initial="rest"
          whileHover="hover"
          animate="rest"
          variants={cardVariants}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <div className="aspect-[16/9] w-full shrink-0 overflow-hidden bg-[var(--color-border)]">
            {project.video ? (
              <motion.video
                ref={(el) => {
                  if (el) {
                    el.defaultPlaybackRate = el.playbackRate =
                      project.videoPlaybackRate ?? 1;
                  }
                }}
                src={project.video}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
                variants={imageVariants}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            ) : !coverFailed ? (
              <motion.img
                src={project.coverImage}
                alt=""
                aria-hidden
                onError={() => setCoverFailed(true)}
                style={project.coverPosition ? { objectPosition: project.coverPosition } : undefined}
                className="h-full w-full object-cover"
                variants={imageVariants}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            ) : (
              <motion.div
                className="h-full w-full bg-[var(--color-border)]"
                variants={imageVariants}
                transition={{ duration: 0.4, ease: "easeOut" }}
                aria-hidden
              />
            )}
          </div>
          {/* Title/description height hugs its own content now — a short title
              (1 line vs. 2) no longer reserves dead space before the chips, and
              the description no longer stretches to fill leftover row height.
              That's what makes card height track title/copy length instead of
              every card matching its tallest row-mate (see WorkSection's
              items-start on the grid, which is the other half of this). */}
          <div className="flex flex-col p-5">
            <Title className="line-clamp-2 text-[length:calc(2*var(--tr))] leading-tight font-bold text-[var(--color-fg)]">
              {project.title}
            </Title>
            <ul className="mt-2 flex flex-wrap content-start gap-1.5">
              {project.chips.map((chip) => (
                <li
                  key={chip}
                  className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[length:calc(0.8125*var(--tr))] font-normal text-white"
                >
                  {chip}
                </li>
              ))}
            </ul>
            <p className="mt-3 line-clamp-3 text-[length:calc(0.9375*var(--tr))] leading-snug font-normal text-[var(--color-muted)]">
              {project.summary}
            </p>
          </div>
        </motion.div>

        {sprinkles.map((s) => (
          <motion.span
            key={s.id}
            initial={{ x: s.x, y: s.y, opacity: 1, scale: 1 }}
            animate={{ x: s.x + s.dx, y: s.y + s.dy, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ backgroundColor: s.color }}
            className="pointer-events-none absolute top-0 left-0 h-2 w-2 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.12)]"
          />
        ))}
      </Link>
    </motion.div>
  );
}
