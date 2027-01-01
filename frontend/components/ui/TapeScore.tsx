/** A 0–100 score as a tape measure pulled out to that length. */
export default function TapeScore({ score, label }: { score: number; label: string }) {
  const value = Math.max(0, Math.min(100, score));
  const marks = [10, 20, 30, 40, 50, 60, 70, 80, 90];

  return (
    <div role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}
      className="@container relative h-12 w-full rounded-sm bg-paper">
      <div className="animate-tape relative h-full overflow-hidden rounded-l-sm bg-tape" style={{ width: `${value}%` }}>
        {/* Full-length scale behind a cropped window, so 50 is always in the same place. */}
        <div className="tape-ticks absolute inset-y-0 left-0 w-[100cqw]">
          {marks.map((m) => (
            <span key={m} style={{ left: `${m}%` }}
              className="absolute bottom-0.5 -translate-x-full pr-1 text-xs font-semibold font-stretch-condensed text-[#182038]">
              {m}
            </span>
          ))}
        </div>
      </div>
      {/* The metal tip. */}
      <div className="animate-tape pointer-events-none absolute inset-y-0 left-0" style={{ width: `${value}%` }}>
        <div className="absolute -right-1 -top-1 -bottom-1 w-2 rounded-xs bg-ink" />
      </div>
    </div>
  );
}
