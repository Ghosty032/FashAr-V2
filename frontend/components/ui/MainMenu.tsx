"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { OUTFITS } from "@/lib/outfits";
import Figure from "./Figure";
import Water from "./Water";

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
    <section className="deep relative isolate flex min-h-dvh flex-col justify-center overflow-hidden pb-28 pt-24 sm:pb-32">
      <Water />

      {/* A black slash for the figure to stand against. */}
      <div aria-hidden="true" className="absolute -inset-y-10 right-[4%] -z-10 w-[46%] -skew-x-[16deg] bg-night/55 sm:right-[10%] sm:w-[24%]" />
      <div aria-hidden="true" className="slash-out absolute -right-[22%] top-[9%] -z-10 h-[96%] opacity-60 [--push:-22vw] sm:right-[2%] sm:opacity-100 lg:right-[7%]">
        <div className="animate-drift h-full">
          <Figure key={outfit.slug} outfit={outfit} className="animate-figure h-full w-auto rotate-6 drop-shadow-[18px_14px_0_rgb(3_8_38/0.55)]" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <div className="animate-enter">
          <h1 className="display text-2xl sm:text-4xl">Ditch outfit anxiety.<br />Dress with Aura.</h1>
        </div>

        <nav aria-label="Main menu" onKeyDown={onKeyDown} className="mt-7 w-fit -rotate-6 sm:mt-9">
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
                    className={`pick block w-fit text-[min(18vw,13svh)] sm:text-[clamp(3.6rem,min(12.5vw,15svh),8.6rem)] font-black font-stretch-[70%] uppercase leading-[0.86] tracking-[-0.03em] outline-none transition-[color,translate] duration-200 ${
                      i === active ? "z-10 translate-x-5 text-night sm:translate-x-9" : "text-[#9fe9ff]"
                    }`}
                  >
                    {label}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-night/90 [clip-path:polygon(0_22%,100%_0,100%_100%,0_100%)]">
        <p className="mx-auto max-w-6xl px-5 pb-6 pt-9 text-lg font-semibold sm:px-6 sm:text-xl" aria-live="polite">{item.text}</p>
      </div>
    </section>
  );
}
