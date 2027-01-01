import type { Metadata } from "next";
import AppNav from "@/components/ui/AppNav";
import Explore from "@/components/ui/Explore";
import SiteHeader from "@/components/ui/SiteHeader";

export const metadata: Metadata = {
  title: "Explore outfits | FashAr",
  description: "Complete outfits for every occasion, and why each one works.",
};

/** Public: nothing here is personal, so visitors can browse before signing up. */
export default function ExplorePage() {
  return (
    <>
      <SiteHeader />
      <main className="animate-enter mx-auto max-w-6xl px-4 pb-28 pt-10 sm:px-6 sm:pb-20 sm:pt-12">
        <Explore />
      </main>
      <AppNav placement="bottom" />
    </>
  );
}
