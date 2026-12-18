// Archive: grouped photo sets for older/miscellaneous projects. Each entry
// is a full shoot (2-3 photos) for one project, rendered as a single card
// with a title/caption instead of a flat single-image wall.

export type ArchiveProjectImage = { src: string; aspectRatio: number };

export type ArchiveProject = {
  id: string;
  title: string;
  caption: string; // one-phrase description
  // "stack": images shown one above another at full width, each at its own
  // natural aspect ratio — used for straightforward 2-photo sets.
  // "featured": first image full-width on top, the rest in a row below
  // sized proportionally to their own aspect ratios (wide photos get more
  // width, tall ones less) — used when a set mixes landscape and portrait.
  // "row": all images side by side at one shared height, each as wide as
  // its own aspect ratio needs — used for pairs of portrait photos.
  layout: "stack" | "featured" | "row";
  images: ArchiveProjectImage[];
  // Optional demo/process video — plays on hover over the card in place of
  // the static images, pauses and hides back to the images on mouse-leave
  // (or on click, while it's playing).
  video?: string;
  // Zoom on the foreground (object-contain, uncropped) video — 1 = exact
  // fit with full letterbox, >1 trims some of the blurred-fill margin by
  // zooming in slightly. Per-project since it depends on how far the
  // video's own aspect ratio is from the card's image area.
  videoScale?: number;
  // Playful per-card touch, opt-in — right now just "claw" (grab/grabbing
  // cursor + a press animation on click, nodding at the actual claw
  // machine in the photos instead of a generic hover state).
  interactive?: "claw";
  // Pins this card to a specific desktop masonry column (0-2) instead of
  // letting the height-balancing algorithm place it — set when Joyce wants
  // an exact reading order in a column. Leave unset to let a card fall
  // wherever balances the columns.
  column?: 0 | 1 | 2;
};

export const archiveProjects: ArchiveProject[] = [
  {
    id: "top-shelf",
    title: "Top Shelf",
    caption: "A gamified, fridge-mounted companion that helps roommates keep track of shared groceries.",
    layout: "stack",
    images: [{ src: "/images/archive/web/fridge-device.webp", aspectRatio: 960 / 540 }],
    column: 0,
  },
  {
    id: "ouroboros",
    title: "Ouroboros",
    caption: "An interactive Arduino installation.",
    layout: "stack",
    images: [
      { src: "/images/archive/web/ouroborous1.webp", aspectRatio: 6000 / 4000 },
      { src: "/images/archive/web/ouroborous2.webp", aspectRatio: 5360 / 3644 },
    ],
    video: "/images/archive/ourobous.mov",
    videoScale: 1.3,
    column: 0,
  },
  {
    id: "momento",
    title: "Momento",
    caption: "An AR walk down memory lane that keeps fleeting moments around for good.",
    layout: "featured",
    images: [
      { src: "/images/archive/web/momento.webp", aspectRatio: 6000 / 4000 },
      { src: "/images/archive/web/momento2.webp", aspectRatio: 6000 / 4000 },
      { src: "/images/archive/web/momento3.webp", aspectRatio: 4000 / 6000 },
    ],
    column: 1,
  },
  {
    id: "safetrack",
    title: "SafeTrack",
    caption: "A real-time disaster tracking platform with emergency updates and on-demand services.",
    layout: "stack",
    images: [{ src: "/images/archive/web/safetrack-poster.webp", aspectRatio: 1728 / 2592 }],
    column: 2,
  },
  {
    id: "claw",
    title: "Claw",
    caption: "An interactive claw machine built on an ESP32.",
    layout: "row",
    images: [
      { src: "/images/archive/web/claw1.webp", aspectRatio: 1108 / 1446 },
      { src: "/images/archive/web/claw2.webp", aspectRatio: 1060 / 1474 },
    ],
    interactive: "claw",
    column: 1,
  },
  {
    id: "godzilla",
    title: "G-Spikes",
    caption: "A wearable kinetic sculpture of Godzilla's spine spikes.",
    layout: "stack",
    images: [
      { src: "/images/archive/web/godzilla.webp", aspectRatio: 2811 / 3828 },
      { src: "/images/archive/web/godzilla2.webp", aspectRatio: 4032 / 3024 },
    ],
    video: "/images/archive/godzilla-video.mov",
    column: 2,
  },
  {
    id: "branding",
    title: "Packaging Branding",
    caption: "A laser-cut packaging concept for Caesars Palace, with plaster-cast mooncakes inside.",
    layout: "stack",
    images: [
      { src: "/images/archive/web/branding.webp", aspectRatio: 4032 / 3024 },
      { src: "/images/archive/web/branding2.webp", aspectRatio: 5712 / 4284 },
    ],
    column: 0,
  },
  {
    id: "sticker-ucsd",
    title: "Sticker Branding",
    caption: "A sticker set designed for UCSD.",
    layout: "stack",
    images: [{ src: "/images/archive/web/stickerucsd.webp", aspectRatio: 1402 / 1122 }],
    column: 1,
  },
  {
    id: "octodesk",
    title: "Octopus Desk",
    caption: "A clamp-on, multi-layer desk that slides and rotates between project surfaces, so you never have to reset your setup.",
    layout: "stack",
    images: [{ src: "/images/archive/web/octodesk.webp", aspectRatio: 2380 / 3570 }],
    column: 2,
  },
  {
    id: "grubhub",
    title: "Grubhub Merchant Redesign",
    caption: "A redesign of the Grubhub for Restaurants tablet app that helps staff confirm and track orders.",
    layout: "stack",
    images: [{ src: "/images/archive/web/grubhub.webp", aspectRatio: 1924 / 1080 }],
    column: 0,
  },
];
