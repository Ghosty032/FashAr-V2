"use client";

import { useState } from "react";
import ImageUploadZone from "./ImageUploadZone";
import ChoiceChips from "./ChoiceChips";
import Piece from "./Pieces";
import { toast } from "sonner";
import { FinalAnalysis } from "@/lib/types/ai";
import { apiErrorMessage, errorMessage } from "@/lib/errors";

// PRD §5.1.3 — Two-tier occasion system
const OCCASIONS_TIER1 = ["Casual", "Smart Casual", "Business", "Formal", "Event", "Active"] as const;
const STYLE_PERSONAS = ["Minimalist", "Streetwear", "Old Money", "Business Core", "Y2K", "Outdoor / Utilitarian"] as const;

type InputMode = "image" | "text";

export interface AnalysisContext {
  occasion: string;
  persona: string;
}

interface ScannerProps {
  onAnalysisComplete: (data: FinalAnalysis, context: AnalysisContext) => void;
}

export default function Scanner({ onAnalysisComplete }: ScannerProps) {
  // Input state
  const [mode, setMode] = useState<InputMode>("image");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [textDescription, setTextDescription] = useState("");

  // Context modifiers
  const [occasionTier1, setOccasionTier1] = useState<string>(OCCASIONS_TIER1[0]);
  const [occasionTier2, setOccasionTier2] = useState("");
  const [persona, setPersona] = useState<string>(STYLE_PERSONAS[0]);

  // Submit state
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageReady = (file: File, url: string) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(url);
  };

  const handleClearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
  };

  const canSubmit = mode === "image" ? !!imageFile : textDescription.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    // Text validation: PRD §5.1.2 — need >= 3 garment descriptors
    if (mode === "text") {
      const words = textDescription.trim().split(/\s+/);
      if (words.length < 6) {
        toast.error("Add a bit more detail: name each piece with its color and fit.");
        return;
      }
    }

    setIsAnalyzing(true);
    try {
      // Phase 5: Capture geolocation (non-blocking — skip if denied)
      let latitude: number | null = null;
      let longitude: number | null = null;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch {
        console.log("[Scanner] Geolocation denied or unavailable, proceeding without weather.");
      }

      // Build FormData exactly matching FastAPI expectations
      const formData = new FormData();
      if (mode === "image" && imageFile) {
        formData.append("image", imageFile);
      } else if (mode === "text") {
        formData.append("text_description", textDescription);
      }

      formData.append("occasion_tier_1", occasionTier1);
      if (occasionTier2.trim()) formData.append("occasion_tier_2", occasionTier2.trim());
      formData.append("style_persona", persona);

      // Phase 5: Append coordinates if available
      if (latitude !== null && longitude !== null) {
        formData.append("latitude", latitude.toString());
        formData.append("longitude", longitude.toString());
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("[Scanner] Analysis failed:", response.status, errorData);
        throw new Error(apiErrorMessage(errorData, "Failed to analyze outfit. Please try again."));
      }

      const data: FinalAnalysis = await response.json();
      handleClearImage(); // clean up memory

      // The occasion and persona are only known here, and the history record wants them.
      // They were previously read off the analysis response, which never carried them, so
      // both columns were always null.
      onAnalysisComplete(data, {
        occasion: occasionTier2.trim()
          ? `${occasionTier1} - ${occasionTier2.trim()}`
          : occasionTier1,
        persona,
      });
      
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Analysis failed. Please try again."));
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div role="status" className="pattern-paper flex flex-col items-center rounded-xl border border-line px-6 py-16 text-center">
        <Piece name="structure" missing sewing className="h-48 w-48" />
        <div className="mt-8 rounded-md bg-sheet px-4">
          <h1 className="text-2xl font-bold font-stretch-expanded tracking-tight">Looking for the missing piece</h1>
          <p className="mt-2 text-muted">Reading each garment, then scoring the look. This can take up to a minute.</p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="grid items-start gap-8 lg:grid-cols-[5fr_6fr] lg:gap-12"
    >
      <div>
        <div role="group" aria-label="How to show your outfit" className="mb-3 flex gap-5">
          {([["image", "Use a photo"], ["text", "Describe it"]] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={`border-b-2 pb-1 font-semibold transition-colors ${mode === value ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "image" ? (
          <ImageUploadZone onImageReady={handleImageReady} onClear={handleClearImage} previewUrl={previewUrl} />
        ) : (
          <textarea
            value={textDescription}
            onChange={(e) => setTextDescription(e.target.value)}
            aria-label="Describe your outfit"
            placeholder="Dark navy slim jeans, a white oversized linen shirt worn untucked, and brown leather Chelsea boots"
            className="h-80 w-full resize-none rounded-xl border border-line bg-sheet p-5 leading-relaxed placeholder:text-muted lg:h-[420px]"
          />
        )}
      </div>

      <div className="space-y-7">
        <h1 className="text-3xl font-bold font-stretch-expanded tracking-tight">Where are you wearing it?</h1>

        <ChoiceChips legend="Occasion" name="occasion" options={OCCASIONS_TIER1} selected={occasionTier1} onToggle={setOccasionTier1} />

        <div>
          <label htmlFor="occasion-detail" className="font-semibold">
            Anything more specific? <span className="font-normal text-muted">Optional</span>
          </label>
          <input
            id="occasion-detail"
            type="text"
            value={occasionTier2}
            onChange={(e) => setOccasionTier2(e.target.value)}
            placeholder="Rooftop bar, law firm interview, outdoor wedding"
            className="mt-2.5 w-full rounded-md border border-line bg-sheet px-4 py-2.5 placeholder:text-muted"
          />
        </div>

        <ChoiceChips legend="Your style" name="persona" options={STYLE_PERSONAS} selected={persona} onToggle={setPersona} />

        <div>
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-md bg-ink px-6 py-4 text-lg font-semibold text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Analyze my outfit
          </button>
          <p className="mt-2 text-sm text-muted">
            {canSubmit
              ? "We'll ask for your location to check the weather. You can say no."
              : mode === "image" ? "Add a photo to continue." : "Describe your outfit to continue."}
          </p>
        </div>
      </div>
    </form>
  );
}
