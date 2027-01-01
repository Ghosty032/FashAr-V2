"use client";

import { RedirectToSignIn, useUser } from "@clerk/nextjs";
import { AppStateProvider } from "@/components/AppState";
import AppNav from "@/components/ui/AppNav";
import SiteHeader from "@/components/ui/SiteHeader";

/** Everything behind the login. middleware.ts is what protects these pages; this covers a session that ends while one is open. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isLoaded, user } = useUser();

  return (
    <>
      <SiteHeader />
      <main className="animate-enter mx-auto max-w-6xl px-4 pb-28 pt-10 sm:px-6 sm:pb-20 sm:pt-12">
        {!isLoaded && <p role="status" className="text-muted">Loading…</p>}
        {isLoaded && !user && <RedirectToSignIn />}
        {user && <AppStateProvider key={user.id}>{children}</AppStateProvider>}
      </main>
      {user && <AppNav placement="bottom" />}
    </>
  );
}
