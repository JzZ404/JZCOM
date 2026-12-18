"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CAT_COATS,
  CAT_SIZES,
  FUR_SWATCHES,
  MAX_VISITOR_CATS,
  PAW_SWATCHES,
  findSwatch,
  type CatCoat,
  type CatSize,
  type GlassCat,
  type Swatch,
} from "@/data/glassCats";
import GlassCatsCanvas from "./GlassCatsCanvas";

// Folded by default — just a small "Make your cat" button under the glass
// band. Opening it unfolds a panel: pick fur / size / paw color, see a
// preview cat walking in place, add it to the glass, remove your cats.

function SwatchGroup({
  name,
  label,
  swatches,
  value,
  onChange,
}: {
  name: string;
  label: string;
  swatches: Swatch[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[length:var(--text-caption)] font-medium text-[var(--color-fg)]">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2.5">
        {swatches.map((s) => (
          <label
            key={s.id}
            title={s.label}
            className="relative size-8 cursor-pointer rounded-full border border-[var(--color-border)] transition-transform hover:scale-110 has-[:checked]:ring-2 has-[:checked]:ring-[var(--color-primary)] has-[:checked]:ring-offset-2 has-[:checked]:ring-offset-[var(--color-card)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[var(--color-fg)]"
            style={{ background: s.color }}
          >
            <input
              type="radio"
              name={name}
              value={s.id}
              checked={value === s.id}
              onChange={() => onChange(s.id)}
              className="sr-only"
              aria-label={s.label}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SegmentedGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[length:var(--text-caption)] font-medium text-[var(--color-fg)]">{label}</legend>
      <div className="mt-2 inline-flex rounded-full border border-[var(--color-border)] p-1">
        {options.map((o) => (
          <label
            key={o.id}
            className="cursor-pointer rounded-full px-3.5 py-1 text-[length:var(--text-caption)] text-[var(--color-muted)] transition-colors has-[:checked]:bg-[var(--color-primary-light)] has-[:checked]:text-[var(--color-fg)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-fg)]"
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CatCustomizer({
  cats,
  onAdd,
  onRemove,
}: {
  cats: GlassCat[];
  onAdd: (cat: Omit<GlassCat, "id">) => void;
  onRemove: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [fur, setFur] = useState(FUR_SWATCHES[1].id);
  const [size, setSize] = useState<CatSize>("medium");
  const [paw, setPaw] = useState(PAW_SWATCHES[0].id);
  const [coat, setCoat] = useState<CatCoat>("short");
  const [announcement, setAnnouncement] = useState("");
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const full = cats.length >= MAX_VISITOR_CATS;
  const describe = (c: Omit<GlassCat, "id">) =>
    `${CAT_SIZES.find((s) => s.id === c.size)?.label} ${c.coat === "long" ? "long-haired " : ""}${findSwatch(FUR_SWATCHES, c.fur)?.label.toLowerCase()} cat`;

  return (
    <div className="mt-4 flex flex-col items-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="cat-customizer"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-[length:var(--text-caption)] font-medium text-[var(--color-fg)] shadow-sm transition-colors hover:bg-[var(--color-primary-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
      >
        Make your cat
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="cat-customizer"
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="w-full max-w-2xl overflow-hidden"
          >
            <div className="glass-panel mt-4 grid gap-6 rounded-2xl p-5 sm:grid-cols-[1fr_1.1fr] sm:p-6">
              <div className="glass-band relative h-36 overflow-hidden rounded-xl sm:h-auto sm:min-h-40">
                <GlassCatsCanvas cats={[{ id: "preview", fur, size, paw, coat }]} preview className="absolute inset-0" />
              </div>

              <div className="flex flex-col gap-5">
                <SwatchGroup name="cat-fur" label="Fur color" swatches={FUR_SWATCHES} value={fur} onChange={setFur} />

                <SegmentedGroup name="cat-size" label="Size" options={CAT_SIZES} value={size} onChange={setSize} />

                <SegmentedGroup name="cat-coat" label="Hair" options={CAT_COATS} value={coat} onChange={setCoat} />

                <SwatchGroup name="cat-paw" label="Paw color" swatches={PAW_SWATCHES} value={paw} onChange={setPaw} />

                <div>
                  {/* aria-disabled (not disabled) so keyboard focus stays on
                      the button when the third cat fills the glass. */}
                  <button
                    ref={addButtonRef}
                    type="button"
                    aria-disabled={full}
                    aria-describedby={full ? "cat-limit-note" : undefined}
                    onClick={() => {
                      if (full) return;
                      onAdd({ fur, size, paw, coat });
                      setAnnouncement(`Added a ${describe({ fur, size, paw, coat }).toLowerCase()} to the glass.`);
                    }}
                    className="rounded-full bg-[var(--color-primary)] px-5 py-2 text-[length:var(--text-caption)] font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-fg)] aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:opacity-40"
                  >
                    Add my cat
                  </button>
                  {full && (
                    <p id="cat-limit-note" className="mt-2 text-[length:var(--text-caption)] text-[var(--color-muted)]">
                      You can keep up to {MAX_VISITOR_CATS} cats. Remove one to add another.
                    </p>
                  )}
                </div>

                {cats.length > 0 && (
                  <div>
                    <p className="text-[length:var(--text-caption)] font-medium text-[var(--color-fg)]">Your cats</p>
                    <ul className="mt-2 flex flex-col gap-2">
                      {cats.map((c) => (
                        <li key={c.id} className="flex items-center gap-3 text-[length:var(--text-caption)] text-[var(--color-fg)]">
                          <span className="flex">
                            <span
                              className="size-4 rounded-full border border-[var(--color-border)]"
                              style={{ background: findSwatch(FUR_SWATCHES, c.fur)?.color }}
                            />
                            <span
                              className="-ml-1.5 size-4 rounded-full border border-[var(--color-border)]"
                              style={{ background: findSwatch(PAW_SWATCHES, c.paw)?.color }}
                            />
                          </span>
                          <span className="flex-1">{describe(c)}</span>
                          <button
                            type="button"
                            onClick={() => {
                              onRemove(c.id);
                              setAnnouncement(`Removed the ${describe(c).toLowerCase()}.`);
                              // This button unmounts — hand focus to Add instead of losing it.
                              addButtonRef.current?.focus();
                            }}
                            aria-label={`Remove ${describe(c)}`}
                            className="rounded-full px-2.5 py-0.5 text-[var(--color-muted)] underline-offset-2 hover:text-[var(--color-fg)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
