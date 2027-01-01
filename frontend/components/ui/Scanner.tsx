"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppState } from "@/components/AppState";
import { describeOutfit, OCCASIONS, OUTFITS } from "@/lib/outfits";
import ChoiceChips from "./ChoiceChips";
import ImageUploadZone from "./ImageUploadZone";
import Piece from "./Pieces";

const STYLE_PERSONAS = ["Minimalist", "Streetwear", "Old Money", "Business Core", "Y2K", "Outdoor / Utilitarian"] as const;

// Fewer words than this rarely name enough garments to score.
const MIN_WORDS = 6;

/** True once we know this person has no style profile, so their suggestions are unfiltered. */
function useProfileMissing() {
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => { if (!cancelled && body) setMissing(body.profile === null); })
      .catch(() => {}); // Only a hint, so not worth reporting.
    return () => { cancelled = true; };
  }, []);
  return missing;
}

export default function Scanner({ outfitSlug }: { outfitSlug?: string }) {
  const { draft, updateDraft, setPhoto, analyzing, error, analyze, cancel } = useAppState();
  const profileMissing = useProfileMissing();
  const outfit = OUTFITS.find((o) => o.slug === outfitSlug);

  useEffect(() => {
    if (outfit) updateDraft({ mode: "text", text: describeOutfit(outfit), occasion: outfit.occasion });
    // Only when a different outfit is chosen: running again would overwrite the person's edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outfit]);

  if (analyzing) {
    return (
      <div className="pattern-paper flex flex-col items-center rounded-xl border border-line px-6 py-14 text-center">
        <Piece name="structure" missing sewing className="h-48 w-48" />
        <div role="status" className="mt-8 rounded-md bg-sheet px-4">
          <h1 className="text-2xl font-bold font-stretch-expanded tracking-tight">Looking for the missing piece</h1>
          <p className="mt-2 max-w-[48ch] text-muted">
            This can take up to a minute. You can look around FashAr meanwhile, and we&apos;ll tell you when it&apos;s done.
          </p>
        </div>
        <button type="button" onClick={cancel} className="mt-6 rounded-md border border-line bg-sheet px-5 py-2.5 font-semibold hover:border-muted">
          Cancel
        </button>
      </div>
    );
  }

  const words = draft.text.trim() ? draft.text.trim().split(/\s+/).length : 0;
  const blocker = draft.mode === "image"
    ? (draft.file ? "" : "Add a photo to continue.")
    : words === 0 ? "Describe your outfit to continue."
    : words < MIN_WORDS ? "Add a bit more detail: name each piece with its color and fit." : "";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!blocker) analyze();
      }}
      className="grid items-start gap-8 lg:grid-cols-[5fr_6fr] lg:gap-12"
    >
      <div>
        <div role="group" aria-label="How to show your outfit" className="mb-3 flex gap-5">
          {([["image", "Use a photo"], ["text", "Describe it"]] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={draft.mode === value}
              onClick={() => updateDraft({ mode: value })}
              className={`border-b-2 pb-1 font-semibold transition-colors ${draft.mode === value ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {draft.mode === "image" ? (
          <ImageUploadZone
            onImageReady={setPhoto}
            onClear={() => updateDraft({ file: null, previewUrl: null })}
            previewUrl={draft.previewUrl}
          />
        ) : (
          <>
            {outfit && <p className="mb-3 text-sm text-muted">Started from {outfit.name}. Change it to match what you own.</p>}
            <textarea
              value={draft.text}
              onChange={(e) => updateDraft({ text: e.target.value })}
              aria-label="Describe your outfit"
              placeholder="Dark navy slim jeans, a white oversized linen shirt worn untucked, and brown leather Chelsea boots"
              className="h-64 w-full resize-none rounded-xl border border-line bg-sheet p-5 leading-relaxed placeholder:text-muted lg:h-[420px]"
            />
          </>
        )}
      </div>

      <div className="space-y-7">
        <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight">Where are you wearing it?</h1>

        <ChoiceChips legend="Occasion" name="occasion" options={OCCASIONS} selected={draft.occasion} onToggle={(occasion) => updateDraft({ occasion })} />

        <div>
          <label htmlFor="occasion-detail" className="font-semibold">
            Anything more specific? <span className="font-normal text-muted">Optional</span>
          </label>
          <input
            id="occasion-detail"
            type="text"
            value={draft.occasionDetail}
            onChange={(e) => updateDraft({ occasionDetail: e.target.value })}
            placeholder="Rooftop bar, law firm interview, outdoor wedding"
            className="mt-2.5 w-full rounded-md border border-line bg-sheet px-4 py-2.5 placeholder:text-muted"
          />
        </div>

        <ChoiceChips legend="Your style" name="persona" options={STYLE_PERSONAS} selected={draft.persona} onToggle={(persona) => updateDraft({ persona })} />

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={draft.useWeather}
            onChange={(e) => updateDraft({ useWeather: e.target.checked })}
            className="mt-1 h-4 w-4 shrink-0 accent-ink"
          />
          <span>
            <span className="font-semibold">Suggest for today&apos;s weather</span>
            <span className="block text-sm text-muted">Uses your location for this scan. Your browser will ask first.</span>
          </span>
        </label>

        <div>
          {profileMissing && (
            <p className="mb-4 text-sm">
              Suggestions aren&apos;t filtered to your size yet.{" "}
              <Link href="/onboarding" className="font-semibold underline underline-offset-4">Add your sizes</Link>
            </p>
          )}
          {error && <p role="alert" className="mb-3 font-medium text-danger">{error}</p>}
          <button
            type="submit"
            disabled={blocker !== ""}
            aria-describedby={blocker ? "scan-blocker" : undefined}
            className="w-full rounded-md bg-ink px-6 py-4 text-lg font-semibold text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {error ? "Try again" : "Analyze my outfit"}
          </button>
          {blocker && <p id="scan-blocker" className="mt-2 text-sm text-muted">{blocker}</p>}
        </div>
      </div>
    </form>
  );
}
