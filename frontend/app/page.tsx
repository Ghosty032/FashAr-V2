import GapDemo from "@/components/ui/GapDemo";
import MainMenu from "@/components/ui/MainMenu";
import Ransom from "@/components/ui/Ransom";
import SiteHeader from "@/components/ui/SiteHeader";
import SlashReveal from "@/components/ui/SlashReveal";

const STEPS = [
  ["Show it", "Upload a mirror selfie, or describe what you're wearing, and say where you're going."],
  ["Score it", "Get a score out of 100 for color, occasion, fit and completeness, with the reasons behind it."],
  ["Finish it", "See the one piece that would help most, with suggestions in your size that suit today's weather."],
];

function HowItWorks() {
  return (
    // Exactly one screen, so the page ends where the cut does. It only grows if the text can't fit.
    <section className="relative mx-auto flex h-dvh min-h-min max-w-6xl flex-col gap-5 px-4 pb-11 pt-24 max-lg:[@media(max-height:620px)]:gap-3 max-lg:[@media(max-height:620px)]:pt-20 sm:px-6 lg:grid lg:grid-cols-[5fr_6fr] lg:grid-rows-[minmax(0,1fr)] lg:items-center lg:gap-16 lg:pb-14">
      <div>
        <h2 className="slash-in text-[8.6vw] leading-none [--push:22vw] sm:text-6xl"><Ransom>One piece away</Ransom></h2>
        <dl className="mt-5 space-y-3 lg:mt-10 lg:space-y-7">
          {STEPS.map(([title, text], i) => (
            <div key={title} className="slash-in border-l-[6px] border-red pl-4 lg:pl-5" style={{ "--push": `${32 + i * 12}vw` } as React.CSSProperties}>
              <dt className="display text-xl lg:text-2xl">{title}</dt>
              <dd className="mt-1 max-w-[46ch] text-sm leading-snug text-muted max-lg:[@media(max-height:620px)]:hidden lg:mt-2 lg:text-base lg:leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="slash-in flex flex-1 flex-col lg:min-h-0 [--push:14vw] lg:h-full lg:max-h-[660px]"><GapDemo /></div>
      <footer className="absolute bottom-3 left-4 text-sm text-muted sm:left-6">© FashAr</footer>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <SlashReveal first={<MainMenu />} second={<HowItWorks />} />
      </main>
    </>
  );
}
