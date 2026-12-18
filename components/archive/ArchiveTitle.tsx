import ParticleTitle from "./ParticleTitle";
import RandomDice from "./RandomDice";
import ConfettiWord from "./ConfettiWord";
import WiggleWord from "./WiggleWord";

// Archive page title, drawn as particles that scatter from the pointer
// (ParticleTitle). The subtitle's three words are small Easter eggs,
// and each one's typography is its own hint that it's different:
// - "fun": a big fat balloon face, each letter a confetti color — hover and
//   the letters bounce; click and a different confetti burst pops out.
// - "odd": a dripping paint face, stretched tall, with wavy edges (an SVG
//   displacement filter) and letters off the baseline — hover and they
//   sway and droop further, melting; click and paint drips off them.
// - "random": six letter dice tossed on the page — hover and they rattle;
//   click and they roll, landing in a new random scatter (RandomDice).
const WORD =
  "relative inline-block cursor-pointer leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]";

const FUN_COLORS = ["#679c1b", "#e7b65a", "#e5863a"];
const FUN_TILT = [-6, 4, -3];
const ODD_OFFSET = ["0em", "0.08em", "-0.06em"];

export default function ArchiveTitle() {
  return (
    <div className="mx-auto max-w-page-wide text-center">
      {/* Wavy, liquid edges for "odd": low-frequency noise nudges the
          letter outlines sideways more than up/down. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="odd-melt">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.12" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <ParticleTitle text="Archive" className="text-[length:calc(4*var(--tr))] font-semibold tracking-tight" />
      <p className="mt-3 text-[length:var(--text-body)] text-[var(--color-muted)]">
        Something{" "}
        <ConfettiWord
          label="fun"
          letters={"fun".split("").map((ch, i) => ({ ch, color: FUN_COLORS[i], tilt: FUN_TILT[i] }))}
          className={`${WORD} px-[0.05em] font-[family-name:var(--font-fun)] text-[1.6em]`}
        />
        , something{" "}
        <WiggleWord
          word="odd"
          className={`${WORD} px-[0.05em] font-[family-name:var(--font-odd)] text-[1.3em] text-[var(--color-fg)] [filter:url(#odd-melt)]`}
          letterStyles={ODD_OFFSET.map((top) => ({ top, transform: "scaleY(1.35)", transformOrigin: "top" }))}
          dripColor="var(--color-fg)"
        />
        , something{" "}
        <RandomDice word="random" className={`${WORD} text-[1.1em]`} />.
      </p>
    </div>
  );
}
