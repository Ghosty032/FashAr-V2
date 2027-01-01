"use client";

import { useEffect, useRef } from "react";

/**
 * Scrolls from one full-screen scene to the next by cutting across it. Both scenes are pinned on
 * top of each other while the page scrolls one `.slash-track`; that distance sets --p from 0 to 1,
 * and the CSS turns --p into the moving edge. With reduced motion they simply follow each other.
 */
export default function SlashReveal({ first, second }: { first: React.ReactNode; second: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const goTo = (scene: 0 | 1) => {
    if (!root.current || !track.current) return;
    const top = root.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + scene * track.current.offsetHeight });
  };

  const progress = () => {
    const distance = track.current?.offsetHeight ?? 0;
    if (!root.current || distance === 0) return 1;
    const p = Math.max(0, -root.current.getBoundingClientRect().top / distance);
    // The page ends where the cut does, and rounding can leave the last scroll position just short.
    return p > 0.995 ? 1 : p;
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    let shown = progress();
    const show = () => {
      el.style.setProperty("--p", shown.toFixed(4));
      el.dataset.done = String(shown === 1);
    };
    // Ease towards the scroll position, so a notched mouse wheel doesn't make the edge jump.
    const step = () => {
      const target = progress();
      shown += (target - shown) * 0.2;
      if (Math.abs(target - shown) < 0.002) shown = target;
      show();
      frame = shown === target ? 0 : requestAnimationFrame(step);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    show();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={root} className="slash-reveal relative -mt-14">
      {/* Both scenes count as on screen, so the browser won't scroll to a focused link that is covered. */}
      <div className="slash-first" onFocus={() => progress() > 0.6 && goTo(0)}>
        {first}
        <div aria-hidden="true" className="slash-bar bg-night [--from:15vw] [--to:27vw]" />
        <div aria-hidden="true" className="slash-bar bg-white [--from:10vw] [--to:15.5vw]" />
        <div aria-hidden="true" className="slash-bar bg-red [--from:-1vw] [--to:10.5vw]" />
      </div>
      <div className="slash-second page-backdrop" onFocus={() => progress() < 1 && goTo(1)}>{second}</div>
      <div ref={track} aria-hidden="true" className="slash-track" />
    </div>
  );
}
