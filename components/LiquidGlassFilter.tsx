// Hidden SVG filter used by .liquid-glass (globals.css) as a backdrop-filter:
// low-frequency noise pushes the pixels behind the glass around a little,
// so the photo looks bent through it the way it would through real glass.
// Render once per page — the id is global.
export default function LiquidGlassFilter() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id="liquid-glass-refraction" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="48" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
