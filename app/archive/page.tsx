import type { Metadata } from "next";
import { archiveProjects } from "@/data/archive";
import ArchiveWaterfallGrid from "@/components/ArchiveWaterfallGrid";
// Cats-on-glass scene (components/archive/) — parked for now. To bring it
// back, render <ArchiveCatsScene> around the grid instead of this section's
// own header (it supplies the title, subtitle, and "Make your cat" panel).
// import ArchiveCatsScene from "@/components/archive/ArchiveCatsScene";

export const metadata: Metadata = {
  title: "Archive — Joyce Zhou",
};

// max-w-page-wide matches the Work page's grid width.
export default function ArchivePage() {
  return (
    <section className="px-3 pt-8 pb-16">
      <div className="mx-auto max-w-page-wide text-center">
        <h1 className="text-[length:var(--text-h1)] font-semibold tracking-tight">Archive</h1>
        <p className="mt-3 text-[length:var(--text-body)] text-[var(--color-muted)]">
          Something fun, something odd, something random.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-page-wide">
        <ArchiveWaterfallGrid projects={archiveProjects} />
      </div>
    </section>
  );
}
