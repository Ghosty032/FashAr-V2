"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Compass, History, Ruler } from "lucide-react";

const LINKS = [
  { href: "/scan", label: "Scan", Icon: Camera },
  { href: "/explore", label: "Explore", Icon: Compass },
  { href: "/history", label: "History", Icon: History },
  { href: "/onboarding", label: "Style profile", Icon: Ruler },
];

/** In the top pill on wide screens; a thumb-reach bar at the bottom on phones. */
export default function AppNav({ placement }: { placement: "header" | "bottom" }) {
  const pathname = usePathname();
  const bottom = placement === "bottom";

  return (
    <nav
      aria-label="App"
      className={bottom
        ? "fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 bg-night pb-[env(safe-area-inset-bottom)] sm:hidden"
        : "hidden gap-2 sm:flex"}
    >
      {LINKS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            prefetch={bottom ? undefined : false}
            aria-current={active ? "page" : undefined}
            className={bottom
              ? `flex flex-col items-center gap-1 py-2.5 text-xs font-bold -outline-offset-2 ${active ? "text-white [&_svg]:bg-red [&_svg]:outline-4 [&_svg]:outline-red" : "text-white/75"}`
              : `relative isolate whitespace-nowrap px-3.5 py-1.5 text-sm font-bold transition-colors before:absolute before:inset-0 before:-z-10 before:transition-[background-color,transform] before:[clip-path:polygon(3%_10%,98%_0,100%_86%,0_100%)] ${
                  active ? "text-white before:-rotate-3 before:scale-105 before:bg-red" : "text-white/80 hover:text-white hover:before:bg-white/15"
                }`}
          >
            {bottom && <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 1.75} aria-hidden="true" />}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
