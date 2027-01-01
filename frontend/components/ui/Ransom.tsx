// Each letter is a scrap from a different headline: [tile, letter, width, serif?].
const SCRAPS: [background: string, color: string, stretch: string, serif?: boolean][] = [
  ["#0b0b0b", "#ffffff", "70%"],
  ["#ffffff", "#0b0b0b", "62%"],
  ["#d90614", "#ffffff", "82%"],
  ["#ffffff", "#0b0b0b", "100%", true],
  ["#0b0b0b", "#ffffff", "62%"],
  ["#ffffff", "#d90614", "78%"],
  ["#0b0b0b", "#ffffff", "100%", true],
];
const TILTS = [-5, 3, -2, 6, -4, 2, 5, -3];
const SIZES = [1.06, 0.9, 1, 0.86, 1.1, 0.94];
const LIFTS = [0, -0.05, 0.03, -0.02, 0.05];
const CUTS = [
  "polygon(4% 3%, 100% 0, 95% 97%, 0 100%)",
  "polygon(0 6%, 94% 0, 100% 95%, 7% 100%)",
  "polygon(6% 0, 97% 5%, 100% 100%, 0 94%)",
];

/** A word cut out letter by letter. Fixed by position, so the server and browser draw the same. */
export default function Ransom({ children, className = "" }: { children: string; className?: string }) {
  let n = children.length;

  return (
    <span className={`uppercase ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, w) => (
          <span key={w} className="mr-[0.3em] inline-block whitespace-nowrap last:mr-0">
            {[...word].map((letter, i) => {
              n += letter.charCodeAt(0) + 3;
              const [backgroundColor, color, fontStretch, serif] = SCRAPS[(n + i) % SCRAPS.length];
              return (
                <span
                  key={i}
                  className="scrap"
                  style={{
                    backgroundColor,
                    color,
                    fontStretch,
                    fontFamily: serif ? "Georgia, 'Times New Roman', serif" : undefined,
                    fontWeight: 900,
                    fontSize: `${SIZES[(n + i) % SIZES.length] * (serif ? 0.9 : 1)}em`,
                    clipPath: CUTS[n % CUTS.length],
                    transform: `translateY(${LIFTS[n % LIFTS.length]}em) rotate(${TILTS[(n + i) % TILTS.length]}deg)`,
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
}
