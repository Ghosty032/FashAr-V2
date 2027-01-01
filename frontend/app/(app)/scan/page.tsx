import type { Metadata } from "next";
import Scanner from "@/components/ui/Scanner";

export const metadata: Metadata = { title: "Scan an outfit | FashAr" };

/** `?outfit=` starts the form from one of the Explore outfits. */
export default async function ScanPage({ searchParams }: { searchParams: Promise<{ outfit?: string | string[] }> }) {
  const { outfit } = await searchParams;
  return <Scanner outfitSlug={typeof outfit === "string" ? outfit : undefined} />;
}
