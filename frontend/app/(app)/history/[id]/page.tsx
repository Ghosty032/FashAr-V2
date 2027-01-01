import type { Metadata } from "next";
import SavedLook from "@/components/ui/SavedLook";

export const metadata: Metadata = { title: "Outfit result | FashAr" };

export default async function LookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SavedLook key={id} id={id} />;
}
