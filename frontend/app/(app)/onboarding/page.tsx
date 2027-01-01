"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import ChoiceChips from "@/components/ui/ChoiceChips";

export default function Onboarding() {
  const router = useRouter();

  const [gender, setGender] = useState("unisex");
  const [bodyType, setBodyType] = useState<string[]>([]);
  const [sizeRange, setSizeRange] = useState<string[]>([]);
  const [brands, setBrands] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  // New accounts start here; everyone else comes back to change something, so prefill.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) return;
        const { profile } = await res.json();
        if (cancelled || !profile) return;
        setHasProfile(true);
        setGender(profile.gender_filter ?? "unisex");
        setBodyType(profile.body_type ?? []);
        setSizeRange(profile.size_range ?? []);
        setBrands((profile.preferred_brands ?? []).join(", "));
      } catch {
        // A failed prefill is not worth blocking the form over.
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const bodyTypeOptions = ["slim", "regular", "athletic", "plus", "petite", "tall"].map((value) => ({
    value,
    label: value[0].toUpperCase() + value.slice(1),
  }));
  const sizeOptions = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL"];

  const toggleArrayItem = (item: string, currentArray: string[], setFunction: (val: string[]) => void) => {
    if (currentArray.includes(item)) {
      setFunction(currentArray.filter(i => i !== item));
    } else {
      setFunction([...currentArray, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      // Saved server-side, where the Clerk session is verified. The id and email are taken
      // from that session, so they are not sent from here.
      const brandArray = brands.split(',').map(b => b.trim()).filter(b => b !== '');

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender_filter: gender,
          body_type: bodyType,
          size_range: sizeRange,
          preferred_brands: brandArray,
        }),
      });

      if (!res.ok) {
        const { error: msg } = await res.json().catch(() => ({ error: "" }));
        throw new Error(msg || "Failed to save profile.");
      }

      toast.success("Style profile saved");
      router.push("/scan");
    } catch (err: unknown) {
      console.error(err);
      setError(errorMessage(err, "Failed to save profile. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const missing = [
    bodyType.length === 0 && "a body type",
    sizeRange.length === 0 && "a size",
  ].filter(Boolean).join(" and ");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight sm:text-4xl">Your measurements, roughly</h1>
      <p className="mt-3 max-w-[55ch] text-muted">
        We use these to suggest pieces that come in your size and suit your build. You can change them anytime.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-9">
        <ChoiceChips legend="Show me" name="gender"
          options={[{ value: "mens", label: "Menswear" }, { value: "womens", label: "Womenswear" }, { value: "unisex", label: "Everything" }]}
          selected={gender} onToggle={setGender} />

        <ChoiceChips multiple legend="Body type" hint="Choose all that apply." name="body-type" options={bodyTypeOptions}
          selected={bodyType} onToggle={(v) => toggleArrayItem(v, bodyType, setBodyType)} />

        <ChoiceChips multiple legend="Sizes you wear" hint="Choose all that apply." name="sizes" options={sizeOptions}
          selected={sizeRange} onToggle={(v) => toggleArrayItem(v, sizeRange, setSizeRange)} />

        <div>
          <label htmlFor="brands" className="font-semibold">
            Favorite brands <span className="font-normal text-muted">Optional</span>
          </label>
          <input
            id="brands"
            type="text"
            value={brands}
            onChange={(e) => setBrands(e.target.value)}
            placeholder="Uniqlo, Carhartt, COS"
            className="mt-2.5 w-full rounded-md border border-line bg-sheet px-4 py-2.5 placeholder:text-muted"
          />
        </div>

        <div>
          {error && <p role="alert" className="mb-3 font-medium text-danger">{error}</p>}
          <button
            type="submit"
            disabled={isLoading || isSubmitting || missing !== ""}
            className="w-full rounded-md bg-ink px-6 py-3.5 text-lg font-semibold text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {isLoading ? "Loading…" : isSubmitting ? "Saving…" : "Save profile"}
          </button>
          {!isLoading && !hasProfile && (
            <Link href="/scan" className="ml-0 mt-3 inline-block rounded-md px-4 py-2 font-semibold text-muted hover:text-ink sm:ml-2 sm:mt-0">
              Skip for now
            </Link>
          )}
          {!isLoading && missing && <p className="mt-2 text-sm text-muted">Choose {missing} to continue.</p>}
        </div>
      </form>
    </div>
  );
}
