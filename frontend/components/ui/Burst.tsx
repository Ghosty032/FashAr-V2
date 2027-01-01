const SPIKES = 15;
const REACH = [50, 41, 47, 36, 49, 43, 38, 50, 40, 46, 35, 48, 42, 50, 37];

// Uneven spikes around a 100 × 100 box. Rounded so the server and browser agree on the digits.
const POINTS = Array.from({ length: SPIKES * 2 }, (_, i) => {
  const radius = i % 2 ? 25 + (i % 3) * 2 : REACH[i / 2];
  const angle = (i / (SPIKES * 2)) * Math.PI * 2;
  return `${(50 + radius * Math.cos(angle)).toFixed(1)},${(50 + radius * Math.sin(angle)).toFixed(1)}`;
}).join(" ");

/** A comic-book impact star. Colour it with `text-*`. */
export default function Burst({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points={POINTS} fill="currentColor" />
    </svg>
  );
}
