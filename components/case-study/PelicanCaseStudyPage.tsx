"use client";

import { Fragment } from "react";
import type { Project } from "@/data/projects";
import type { CaseStudyPelican } from "@/data/caseStudies";
import CaseStudyShell from "./CaseStudyShell";
import CaseStudySection from "./CaseStudySection";
import Reveal from "./Reveal";
import PhotoFan from "./PhotoFan";
import PelicanStory from "./PelicanStory";
import ChallengeSketch from "./ChallengeSketch";
import ExplodedView from "./ExplodedView";
import { usePdfMode } from "./PdfMode";
import IconBadge, { IconGlyph } from "./IconBadge";
import { ICONS } from "@/components/icons";

const PELICAN_TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "why", label: "Why We Built This" },
  { id: "architecture", label: "System Architecture" },
  { id: "process", label: "Design Process" },
  { id: "pipeline", label: "The Pipeline" },
  { id: "demo", label: "Demo" },
  { id: "challenges", label: "Challenges" },
  { id: "whats-next", label: "What's Next" },
];

export default function PelicanCaseStudyPage({
  caseStudy,
  nextProject,
}: {
  caseStudy: CaseStudyPelican;
  nextProject: Project;
}) {
  const pdf = usePdfMode();
  return (
    <CaseStudyShell caseStudy={caseStudy} tocItems={PELICAN_TOC_ITEMS} nextProject={nextProject}>
      <CaseStudySection id="why" number="01 — Why We Built This" title="Why We Built This">
        {/* items-center — the fan's aspect-ratio-locked height doesn't
            play well with the grid's default stretch, so without this the
            text column sat at its own shorter natural height instead of
            matching the taller image's box, reading as misaligned. */}
        <div className="mb-11 grid grid-cols-1 items-center gap-8 sm:grid-cols-2 sm:gap-12">
          <PhotoFan images={caseStudy.whyWeBuiltThis.images} />
          <Reveal variant="right" delay={0.15} className="flex flex-col justify-center gap-4">
            <PelicanStory story={caseStudy.whyWeBuiltThis.story} />
          </Reveal>
        </div>
      </CaseStudySection>

      <CaseStudySection id="architecture" number="02 — System Architecture" title="System Architecture">
        {/* Same 3-stage arrow flow as Drunky's, one fewer stage since
            Pelican's hardware gets its own flat list below instead of
            being stage 4 — the Pi/desktop split earns the dedicated card
            here instead. */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-stretch">
          {caseStudy.systemArchitecture.stages.map((stage, i) => (
            <Fragment key={stage.title}>
              <Reveal delay={i * 0.14} variant="left" className="rounded-xl bg-[var(--color-card)] p-5">
                {/* Icon beside the label + title pair */}
                <div className="mb-2 flex items-center gap-3">
                  {stage.icon && (
                    <IconGlyph name={stage.icon} className="h-7 w-7 shrink-0 text-[var(--color-primary)]" />
                  )}
                  <div>
                    <div className="mb-0.5 font-mono text-[length:calc(0.6875*var(--tr))] font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                      {stage.title}
                    </div>
                    <h3 className="font-serif text-[length:calc(1*var(--tr))] font-bold text-[var(--color-fg)] italic">
                      {stage.body}
                    </h3>
                  </div>
                </div>
                <ul className="flex flex-col gap-1">
                  {stage.items.map((item) => (
                    <li key={item} className="text-[length:calc(0.8125*var(--tr))] leading-snug text-[var(--color-muted)]">
                      • {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
              {i < caseStudy.systemArchitecture.stages.length - 1 && (
                <div
                  aria-hidden
                  className="hidden items-center justify-center text-[length:calc(1.25*var(--tr))] text-[var(--color-border)] sm:flex"
                >
                  →
                </div>
              )}
            </Fragment>
          ))}
        </div>
        <Reveal variant="soft" delay={0.1} className="mb-11 rounded-xl bg-[var(--color-surface)] p-6.5">
          <div className="mb-2 font-mono text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
            Hardware Stack
          </div>
          {/* One part per row with its icon (lighter than the stage badges,
              since these are parts, not stages) */}
          <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {caseStudy.systemArchitecture.hardware.map((part) => {
              const Icon = part.icon ? ICONS[part.icon] : null;
              return (
                <li key={part.name} className="flex items-start gap-2.5 text-[length:calc(0.9375*var(--tr))] leading-snug text-[var(--color-fg)]">
                  {Icon && <Icon aria-hidden className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--color-primary)]" strokeWidth={2} />}
                  {part.name}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </CaseStudySection>

      <CaseStudySection id="process" number="03 — Design Process" title="Design Process">
        {pdf && caseStudy.designProcess.pdfImage && caseStudy.designProcess.parts ? (
          // The PDF portfolio: the exploded view on the left, the build
          // photos stacked in a column on the right
          <div className="mb-11 grid grid-cols-[1.25fr_1fr] items-center gap-10">
            <div>
              <h3 className="mb-4 font-serif text-[length:calc(1.25*var(--tr))] font-bold text-[var(--color-fg)]">
                {caseStudy.designProcess.parts.title}
              </h3>
              <ExplodedView canvas={caseStudy.designProcess.parts.canvas} items={caseStudy.designProcess.parts.items} />
            </div>
            <img
              src={caseStudy.designProcess.pdfImage}
              alt="PELICAN design process — sketch, CAD model, cardboard mockups, 3D-printed shell, final assembly, and live testing"
              className="w-full rounded-xl"
            />
          </div>
        ) : (
          <>
            <Reveal variant="scale" className="mb-11">
              <img
                src={caseStudy.designProcess.image}
                alt="PELICAN design process — sketch, CAD model, cardboard mockup, 3D-printed shell, final assembly, and live testing"
                width={1328}
                height={570}
                className="aspect-[1328/570] w-full rounded-xl object-cover"
              />
            </Reveal>
            {caseStudy.designProcess.parts && (
              <div className="mb-11">
                <h3 className="mb-4 font-serif text-[length:calc(1.25*var(--tr))] font-bold text-[var(--color-fg)]">
                  {caseStudy.designProcess.parts.title}
                </h3>
                <Reveal variant="soft">
                  <ExplodedView canvas={caseStudy.designProcess.parts.canvas} items={caseStudy.designProcess.parts.items} />
                </Reveal>
              </div>
            )}
          </>
        )}
      </CaseStudySection>

      <CaseStudySection id="pipeline" number="04 — The Pipeline" title="The Pipeline">
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {caseStudy.pipeline.states.map((state, i) => (
            <Reveal
              key={state.title}
              delay={i * 0.1}
              variant="scale"
              className="flex flex-col items-center rounded-xl bg-[var(--color-card)] p-5 text-center"
            >
              <div className="mb-3">
                {state.icon ? (
                  <IconBadge name={state.icon} />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] font-serif text-[length:calc(0.9375*var(--tr))] font-bold text-[var(--color-on-primary)]">
                    {i + 1}
                  </div>
                )}
              </div>
              <h3 className="mb-1 font-serif text-[length:calc(1*var(--tr))] font-bold text-[var(--color-fg)]">
                {state.title}
              </h3>
              <p className="text-[length:calc(0.8125*var(--tr))] leading-snug text-[var(--color-muted)]">{state.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal variant="soft" className="mb-11 rounded-xl bg-[var(--color-surface)] p-6.5">
          <div className="mb-2 font-mono text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
            {caseStudy.pipeline.interrupt.title}
          </div>
          <p className="text-[length:calc(0.9375*var(--tr))] leading-relaxed text-[var(--color-fg)]">
            {caseStudy.pipeline.interrupt.body}
          </p>
        </Reveal>
      </CaseStudySection>

      {caseStudy.demo && (
        <CaseStudySection id="demo" number="05 — Demo" title="Demo">
          {/* One group per behavior: its subtitle, then its clips side by
              side, each sliding in from its own side */}
          <div className="mb-11 flex flex-col gap-10">
            {caseStudy.demo.map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 font-serif text-[length:calc(1.25*var(--tr))] font-bold text-[var(--color-fg)]">{group.title}</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {group.srcs.map((src, i) => (
                    <Reveal key={src} delay={i * 0.08} variant={i % 2 === 0 ? "left" : "right"}>
                      {/* The PDF shows a chosen frame (pdfStills) in place of the clip */}
                      {pdf && group.pdfStills?.[i] ? (
                        <img src={group.pdfStills[i]} alt="" className="aspect-video w-full rounded-xl object-cover" />
                      ) : (
                        <video
                          src={src}
                          className="aspect-video w-full rounded-xl object-cover"
                          autoPlay
                          muted
                          loop
                          playsInline
                        />
                      )}
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CaseStudySection>
      )}

      <CaseStudySection id="challenges" number="06 — Challenges" title="Challenges">
        {/* Each challenge beside a small drawing of the problem; the text
            column is kept to a readable line length */}
        <div className="mb-11 flex flex-col">
          {caseStudy.challenges.map((item, i) => (
            <Reveal
              key={item.title}
              delay={i * 0.06}
              className="grid grid-cols-1 items-center gap-5 border-b border-[var(--color-border)] py-7 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-10"
            >
              <div className="max-w-[18rem] rounded-xl bg-[var(--color-surface)] px-4 py-5 sm:max-w-none">
                <ChallengeSketch name={item.sketch} />
              </div>
              <div className="max-w-[62ch]">
                <h3 className="mb-1.5 font-serif text-[length:calc(1.125*var(--tr))] font-bold text-[var(--color-fg)]">{item.title}</h3>
                <p className="text-[length:calc(0.96875*var(--tr))] leading-relaxed text-[var(--color-muted)]">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </CaseStudySection>

      <CaseStudySection id="whats-next" number="07 — What's Next" title="What's Next" className="mb-20">
        {/* Grouped by the part of the robot each improvement is for */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-10">
          {caseStudy.whatsNext.map((group, i) => (
            <Reveal key={group.group} delay={i * 0.08}>
              <div className="mb-4 flex items-center gap-2.5 border-b border-[var(--color-border)] pb-3">
                <IconGlyph name={group.icon} className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
                <h3 className="font-serif text-[length:calc(1.125*var(--tr))] font-bold text-[var(--color-fg)]">{group.group}</h3>
              </div>
              <ul className="flex flex-col gap-4">
                {group.items.map((item) => (
                  <li key={item.title}>
                    <div className="text-[length:calc(0.96875*var(--tr))] font-semibold text-[var(--color-fg)]">{item.title}</div>
                    <p className="text-[length:calc(0.90625*var(--tr))] leading-relaxed text-[var(--color-muted)]">{item.body}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </CaseStudySection>
    </CaseStudyShell>
  );
}
