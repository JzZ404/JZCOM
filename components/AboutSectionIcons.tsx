// Joyce's own About-page section icons: rounded green line drawings with a
// pale green fill and little faces. Stroke follows `currentColor` (set to
// the primary green by Section); the fill is a pale tint of it.

type IconProps = { className?: string };

const FILL = "color-mix(in srgb, currentColor 12%, white)";

function IconSvg({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="-1 -1 50 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

// Eyes: short, thick vertical strokes.
function Eyes({ x1, x2, y1, y2, width = 4.2 }: { x1: number; x2: number; y1: number; y2: number; width?: number }) {
  return (
    <g strokeWidth={width}>
      <path d={`M${x1} ${y1}V${y2}`} />
      <path d={`M${x2} ${y1}V${y2}`} />
    </g>
  );
}

// Education: a cat peeking over an open book.
export function BookCatIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path d="M8.8 18.6C8.4 11.6 9.6 3.8 12.2 2.4C13.8 1.8 16.4 3.8 19.2 6.6C22.2 6 25.6 6 28.8 6.6C31.6 3.8 34.2 1.8 35.8 2.4C38.4 3.8 39.6 11.6 39.2 18.6" />
      <Eyes x1={18.2} x2={29.8} y1={13} y2={14.6} width={3.8} />
      <path
        fill={FILL}
        d="M24 24C19.4 20.6 12.8 18.6 6.4 18.6C2.4 18.6 2 21.6 2 29.6C2 39.4 2.6 41.6 7.4 41.6C13.4 41.6 17 42.6 21.6 45C22.4 45.4 23.2 45.6 24 45.6C24.8 45.6 25.6 45.4 26.4 45C31 42.6 34.6 41.6 40.6 41.6C45.4 41.6 46 39.4 46 29.6C46 21.6 45.6 18.6 41.6 18.6C35.2 18.6 28.6 20.6 24 24Z"
      />
      <path d="M24 24V45.2" />
    </IconSvg>
  );
}

// Professional Experience: a smiling briefcase (latches as eyes).
export function BriefcaseFaceIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path d="M14.8 12.6C15.4 6.4 19.2 3 24 3C28.8 3 32.6 6.4 33.2 12.6" />
      <path
        fill={FILL}
        d="M24 12.2C8.8 12.2 3.6 12.8 2.8 21.6C1.4 37.8 2.8 41.4 24 41.4C45.2 41.4 46.6 37.8 45.2 21.6C44.4 12.8 39.2 12.2 24 12.2Z"
      />
      <path d="M3.2 20.4C5 22.4 8.6 24 12.6 24.6" />
      <path d="M44.8 20.4C43 22.4 39.4 24 35.4 24.6" />
      <Eyes x1={12.6} x2={35.4} y1={22} y2={26.6} width={4.4} />
      <path d="M19.8 27.4C22.6 30.6 25.4 30.6 28.2 27.4" />
    </IconSvg>
  );
}

// Hackathons: a trophy with a face.
export function TrophyFaceIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path d="M10 8.6C5.6 7.6 3.4 9.8 3.4 12.8C3.4 16.2 6.8 21 13.8 22" />
      <path d="M38 8.6C42.4 7.6 44.6 9.8 44.6 12.8C44.6 16.2 41.2 21 34.2 22" />
      <path
        fill={FILL}
        d="M24 2.6C11.6 2.6 9.8 3.8 9.8 8.6C9.8 19.4 15.4 27.6 24 27.6C32.6 27.6 38.2 19.4 38.2 8.6C38.2 3.8 36.4 2.6 24 2.6Z"
      />
      <Eyes x1={18.2} x2={29.8} y1={12.6} y2={15} width={4} />
      <path d="M24 27.8V37.6" />
      <path fill="currentColor" d="M15.2 42.2C16.2 40 19.4 38.4 24 38.4C28.6 38.4 31.8 40 32.8 42.2Z" />
    </IconSvg>
  );
}

// Connect: a speech bubble with a cat-mouth "w".
export function ChatFaceIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path
        fill={FILL}
        d="M24.4 3.2C12.6 3.2 3.4 9 3.4 18.4C3.4 23.4 5.6 27 9.8 30.4C10.6 33.6 9.8 36.8 8.4 39.6C7.8 40.8 8.4 41.6 9.8 41.6C13.2 41.6 17 39.8 19.4 37C20.8 37.2 22.2 37.4 23.8 37.4C35.4 37.4 44.6 30.8 44.6 19.6C44.6 9.6 35.8 3.2 24.4 3.2Z"
      />
      <Eyes x1={13.8} x2={34.2} y1={16.8} y2={19.2} width={4} />
      <path strokeWidth={3} d="M19 22.8C19.2 25.6 22.8 25.8 23.9 22.6C25 25.8 28.6 25.6 28.8 22.8" />
    </IconSvg>
  );
}

// Leadership: a group — one person in front (filled), two behind.
export function GroupIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path d="M14.2 17.4C10.8 13.6 6 15.2 6 19.8C6 22.6 7.6 24.8 10.2 26.8C5.6 27.8 2.6 31.6 2.6 36.4C2.6 37.8 3.2 38.4 4.6 38.4H10.4" />
      <path d="M33.8 17.4C37.2 13.6 42 15.2 42 19.8C42 22.6 40.4 24.8 37.8 26.8C42.4 27.8 45.4 31.6 45.4 36.4C45.4 37.8 44.8 38.4 43.4 38.4H37.6" />
      <path fill={FILL} d="M10.8 38C10.2 30.6 15.6 25.8 24 25.8C32.4 25.8 37.8 30.6 37.2 38C37 40.2 31.4 41.2 24 41.2C16.6 41.2 11 40.2 10.8 38Z" />
      <ellipse fill={FILL} cx="24" cy="15" rx="8.6" ry="9.2" />
    </IconSvg>
  );
}

// Certifications: a scalloped rosette with a check, ribbons below.
export function CertificateIcon({ className }: IconProps) {
  return (
    <IconSvg className={className}>
      <path d="M14 32.6L10.4 39.8L15.4 38.4L19.2 41.6L22 35" />
      <path d="M34 32.6L37.6 39.8L32.6 38.4L28.8 41.6L26 35" />
      <path fill={FILL} d="M24.00 2.40 L24.67 2.43 L25.33 2.54 L25.98 2.70 L26.61 2.94 L27.21 3.24 L27.79 3.61 L28.33 4.06 L28.82 4.58 L29.23 5.21 L29.43 6.28 L30.33 5.67 L31.08 5.51 L31.79 5.49 L32.48 5.56 L33.15 5.70 L33.80 5.92 L34.41 6.20 L34.99 6.54 L35.53 6.93 L36.02 7.38 L36.47 7.87 L36.86 8.41 L37.20 8.99 L37.48 9.60 L37.70 10.25 L37.84 10.92 L37.91 11.61 L37.89 12.32 L37.73 13.07 L37.12 13.97 L38.19 14.17 L38.82 14.58 L39.34 15.07 L39.79 15.61 L40.16 16.19 L40.46 16.79 L40.70 17.42 L40.86 18.07 L40.97 18.73 L41.00 19.40 L40.97 20.07 L40.86 20.73 L40.70 21.38 L40.46 22.01 L40.16 22.61 L39.79 23.19 L39.34 23.73 L38.82 24.22 L38.19 24.63 L37.12 24.83 L37.73 25.73 L37.89 26.48 L37.91 27.19 L37.84 27.88 L37.70 28.55 L37.48 29.20 L37.20 29.81 L36.86 30.39 L36.47 30.93 L36.02 31.42 L35.53 31.87 L34.99 32.26 L34.41 32.60 L33.80 32.88 L33.15 33.10 L32.48 33.24 L31.79 33.31 L31.08 33.29 L30.33 33.13 L29.43 32.52 L29.23 33.59 L28.82 34.22 L28.33 34.74 L27.79 35.19 L27.21 35.56 L26.61 35.86 L25.98 36.10 L25.33 36.26 L24.67 36.37 L24.00 36.40 L23.33 36.37 L22.67 36.26 L22.02 36.10 L21.39 35.86 L20.79 35.56 L20.21 35.19 L19.67 34.74 L19.18 34.22 L18.77 33.59 L18.57 32.52 L17.67 33.13 L16.92 33.29 L16.21 33.31 L15.52 33.24 L14.85 33.10 L14.20 32.88 L13.59 32.60 L13.01 32.26 L12.47 31.87 L11.98 31.42 L11.53 30.93 L11.14 30.39 L10.80 29.81 L10.52 29.20 L10.30 28.55 L10.16 27.88 L10.09 27.19 L10.11 26.48 L10.27 25.73 L10.88 24.83 L9.81 24.63 L9.18 24.22 L8.66 23.73 L8.21 23.19 L7.84 22.61 L7.54 22.01 L7.30 21.38 L7.14 20.73 L7.03 20.07 L7.00 19.40 L7.03 18.73 L7.14 18.07 L7.30 17.42 L7.54 16.79 L7.84 16.19 L8.21 15.61 L8.66 15.07 L9.18 14.58 L9.81 14.17 L10.88 13.97 L10.27 13.07 L10.11 12.32 L10.09 11.61 L10.16 10.92 L10.30 10.25 L10.52 9.60 L10.80 8.99 L11.14 8.41 L11.53 7.87 L11.98 7.38 L12.47 6.93 L13.01 6.54 L13.59 6.20 L14.20 5.92 L14.85 5.70 L15.52 5.56 L16.21 5.49 L16.92 5.51 L17.67 5.67 L18.57 6.28 L18.77 5.21 L19.18 4.58 L19.67 4.06 L20.21 3.61 L20.79 3.24 L21.39 2.94 L22.02 2.70 L22.67 2.54 L23.33 2.43 L24.00 2.40Z" />
      <path strokeWidth={3.9} d="M17.4 19.8L22.2 24.6L30.8 15.6" />
    </IconSvg>
  );
}
