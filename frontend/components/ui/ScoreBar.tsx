/** A 0–100 value as a slanted bar that charges up. */
export default function ScoreBar({ value, label, big = false }: { value: number; label: string; big?: boolean }) {
  const width = Math.max(0, Math.min(100, value));

  return (
    <div role="meter" aria-valuenow={width} aria-valuemin={0} aria-valuemax={100} aria-label={label}
      className={`-skew-x-[20deg] overflow-hidden bg-night/50 ${big ? "h-6" : "h-2.5"}`}>
      <div className={`animate-fill h-full bg-cyan ${big ? "border-r-8 border-white" : ""}`} style={{ width: `${width}%` }} />
    </div>
  );
}
