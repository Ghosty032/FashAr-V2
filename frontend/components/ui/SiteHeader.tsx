"use client";

import Link from "next/link";
import { UserButton, useUser } from "@clerk/nextjs";
import AppNav from "./AppNav";
import { ThemeToggle } from "./ThemeToggle";

/** A floating pill that stays at the top of every page. */
export default function SiteHeader({ hideLogin }: { hideLogin?: boolean }) {
  const { isLoaded, isSignedIn } = useUser();

  return (
    <header className="sticky top-3 z-20 px-3 sm:top-4">
      <div className="mx-auto flex h-14 w-full items-center gap-2 rounded-full border border-line bg-sheet pl-5 pr-2 shadow-lg shadow-black/8 sm:w-fit sm:gap-5 dark:shadow-black/40">
        <Link href="/" className="rounded-full text-xl font-bold font-stretch-expanded tracking-tight">FashAr</Link>
        {/* Signed-out visitors see it too: each link asks them to log in, then continues. */}
        <AppNav placement="header" />

        <div className="ml-auto flex items-center gap-1 sm:min-w-20 sm:justify-end">
          <ThemeToggle />
          {isLoaded && isSignedIn && <UserButton />}
          {isLoaded && !isSignedIn && !hideLogin && (
            <Link href="/sign-in" className="whitespace-nowrap rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-opacity hover:opacity-85">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
