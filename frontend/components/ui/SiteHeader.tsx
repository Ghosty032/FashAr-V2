"use client";

import Link from "next/link";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { ThemeToggle } from "./ThemeToggle";

/** `onHome` lets the home page return to its landing view without a navigation. */
export default function SiteHeader({ onHome, hideLogin }: { onHome?: () => void; hideLogin?: boolean }) {
  const { isLoaded, isSignedIn } = useUser();

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
      <Link
        href="/"
        onClick={(e) => {
          if (!onHome) return;
          e.preventDefault();
          onHome();
        }}
        className="text-2xl font-bold font-stretch-expanded tracking-tight"
      >
        FashAr
      </Link>

      <div className="flex min-h-10 items-center gap-2">
        <ThemeToggle />
        {isLoaded && isSignedIn && <UserButton />}
        {isLoaded && !isSignedIn && !hideLogin && (
          <SignInButton mode="modal" signUpForceRedirectUrl="/onboarding">
            <button type="button" className="rounded-md px-3 py-2 font-semibold hover:bg-sheet">Log in</button>
          </SignInButton>
        )}
      </div>
    </header>
  );
}
