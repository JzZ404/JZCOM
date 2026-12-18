// Diagonal-stripe placeholder for images/screenshots that haven't been
// supplied yet — labeled so it's obvious what real asset needs to replace it.
export default function PlaceholderBlock({
  label,
  height = 220,
  className = "",
}: {
  label: string;
  height?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      style={{
        height: `${height / 16}rem`,
        backgroundImage:
          "repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-fg) 8%, var(--color-bg)), color-mix(in srgb, var(--color-fg) 8%, var(--color-bg)) 0.5rem, color-mix(in srgb, var(--color-fg) 14%, var(--color-bg)) 0.5rem, color-mix(in srgb, var(--color-fg) 14%, var(--color-bg)) 1rem)",
      }}
      className={`flex items-center justify-center rounded-xl px-3 text-center font-mono text-[length:calc(0.6875*var(--tr))] leading-tight text-[var(--color-muted)] ${className}`}
    >
      [ {label} ]
    </div>
  );
}
