import Link from "next/link";
import GapDemo from "@/components/ui/GapDemo";
import SiteHeader from "@/components/ui/SiteHeader";

const STEPS = [
  ["Show it", "Upload a mirror selfie, or describe what you're wearing, and say where you're going."],
  ["Score it", "Get a score out of 100 for color, occasion, fit and completeness, with the reasons behind it."],
  ["Finish it", "See the one piece that would help most, with suggestions in your size that suit today's weather."],
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid items-center gap-10 py-8 lg:grid-cols-[6fr_7fr] lg:gap-14 lg:py-12">
          <div>
            <h1 className="text-[2.6rem] font-bold font-stretch-expanded leading-[1.04] tracking-tight sm:text-6xl lg:text-[3.4rem]">
              Ditch outfit anxiety. Dress with Aura.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted">
              Show FashAr what you&apos;re wearing. It scores the look, tells you why, and finds the one piece
              that&apos;s missing.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3">
              {/* Signed-out visitors are sent to log in first, then on to the scanner. */}
              <Link
                href="/scan"
                prefetch={false}
                className="inline-block rounded-md bg-ink px-8 py-4 text-lg font-semibold text-paper transition-opacity hover:opacity-85"
              >
                Start analyzing
              </Link>
              <Link href="/explore" className="rounded-md px-5 py-4 text-lg font-semibold underline-offset-4 hover:underline">
                Browse outfits
              </Link>
            </div>
          </div>
          <GapDemo />
        </section>

        <section aria-label="How it works" className="grid gap-8 border-t border-line py-12 md:grid-cols-3">
          {STEPS.map(([title, text]) => (
            <div key={title}>
              <h2 className="text-xl font-bold font-stretch-expanded tracking-tight">{title}</h2>
              <p className="mt-2 leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-muted sm:px-6">
        © FashAr
      </footer>
    </>
  );
}
