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
        ? "fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-sheet pb-[env(safe-area-inset-bottom)] sm:hidden"
        : "hidden gap-1 sm:flex"}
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
              ? `flex flex-col items-center gap-1 py-2.5 text-xs font-semibold -outline-offset-2 ${active ? "text-ink" : "text-muted"}`
              : `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-ink text-paper" : "text-muted hover:bg-paper hover:text-ink"}`}
          >
            {bottom && <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 1.75} aria-hidden="true" />}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
