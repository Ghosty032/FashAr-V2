"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { OUTFITS } from "@/lib/outfits";
import Figure from "./Figure";
import Ransom from "./Ransom";
import Shards from "./Shards";
import Burst from "./Burst";

const ITEMS = [
  { href: "/scan", label: "Scan", text: "Show FashAr your outfit. Get a score and the one piece it's missing.", outfit: "rooftop-dinner", indent: "0em" },
  { href: "/explore", label: "Explore", text: "Twelve complete outfits to start from, for every occasion.", outfit: "concert-night", indent: "0.55em" },
  { href: "/history", label: "History", text: "Every outfit you've scored, with its suggestions.", outfit: "garden-wedding", indent: "0.2em" },
  { href: "/onboarding", label: "Profile", text: "Set your sizes and build, so suggestions fit you.", outfit: "denim-and-rust", indent: "0.8em" },
];

/** The landing page as a game menu. Arrow keys move the selection, and Enter follows the link. */
export default function MainMenu() {
  const [active, setActive] = useState(0);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const item = ITEMS[active];
  const outfit = OUTFITS.find((o) => o.slug === item.outfit) ?? OUTFITS[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    links.current[(active + step + ITEMS.length) % ITEMS.length]?.focus();
  };

  return (
    <section className="relative isolate bg-red text-white [--ink:#fff] flex min-h-dvh flex-col justify-center overflow-hidden pb-28 pt-20">
      <Shards />

      <div aria-hidden="true" className="slash-out absolute -right-[24%] top-[11%] -z-10 h-[72%] [--push:-22vw] sm:right-[2%] sm:top-[9%] sm:h-[96%] lg:right-[7%]">
        <Burst className="animate-turn absolute left-1/2 top-1/2 -z-10 h-[118%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 text-night" />
        <div className="animate-drift h-full">
          <Figure key={outfit.slug} outfit={outfit} className="animate-figure h-full w-auto rotate-6" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <div className="animate-enter w-fit bg-night py-3 pl-3 pr-6 [clip-path:polygon(0_8%,100%_0,97%_90%,2%_100%)] sm:-ml-3">
          <h1 className="display text-2xl sm:text-4xl">Ditch outfit anxiety.<br />Dress with Aura.</h1>
        </div>

        <nav aria-label="Main menu" onKeyDown={onKeyDown} className="mt-[3svh] w-fit -rotate-6">
          <ul>
            {ITEMS.map(({ href, label, indent }, i) => (
              <li key={href} className="slash-out" style={{ "--push": `${-26 - i * 16}vw` } as React.CSSProperties}>
                <div className="animate-enter" style={{ animationDelay: `${80 + i * 60}ms` }}>
                  <Link
                    ref={(el) => { links.current[i] = el; }}
                    href={href}
                    prefetch={false}
                    data-active={i === active}
                    onFocus={() => setActive(i)}
                    // Hovering focuses too, so the highlighted word is always the one Enter opens.
                    onMouseEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
                    style={{ marginLeft: indent }}
                    className={`pick block w-fit text-[min(17vw,11svh)] leading-none outline-none transition-[translate,scale] duration-200 [--pick-under:#0b0b0b] [--pick:#fff] sm:text-[clamp(2.75rem,min(10.5vw,11.5svh),8rem)] ${
                      i === active ? "z-10 translate-x-5 scale-105 sm:translate-x-9" : "scale-[0.86] origin-left"
                    }`}
                  >
                    <Ransom>{label}</Ransom>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-night [clip-path:polygon(0_30%,38%_12%,61%_24%,100%_0,100%_100%,0_100%)]">
        <p className="mx-auto max-w-6xl px-5 pb-6 pt-9 text-lg font-semibold sm:px-6 sm:text-xl" aria-live="polite">{item.text}</p>
      </div>
    </section>
  );
}
