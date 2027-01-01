"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import imageCompression from "browser-image-compression";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadZoneProps {
  onImageReady: (file: File, previewUrl: string) => void;
  onClear: () => void;
  previewUrl: string | null;
}

export default function ImageUploadZone({ onImageReady, onClear, previewUrl }: ImageUploadZoneProps) {
  const [isCompressing, setIsCompressing] = useState(false);

  const processFile = useCallback(async (file: File) => {
    // Validate type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("That file type isn't supported. Use a JPEG, PNG or WebP photo.");
      return;
    }

    setIsCompressing(true);
    try {
      // Compress to max 2MB
      const compressed = await imageCompression(file, {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      });

      const url = URL.createObjectURL(compressed);
      onImageReady(compressed, url);
    } catch {
      toast.error("That photo couldn't be opened. Try another one.");
    } finally {
      setIsCompressing(false);
    }
  }, [onImageReady]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted, rejected) => {
      if (accepted.length > 0) processFile(accepted[0]);
      // Without this, dropping an unsupported file does nothing at all.
      else if (rejected.length > 0) toast.error("Add one JPEG, PNG or WebP photo.");
    },
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxFiles: 1,
    disabled: isCompressing,
  });

  if (previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-line bg-sheet">
        {/* A local blob: next/image has nothing to optimize here. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={previewUrl} alt="Your outfit" className="h-80 w-full object-contain lg:h-[420px]" />
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-paper"
        >
          <X className="h-4 w-4" aria-hidden="true" /> Remove photo
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps({
        role: "button",
        "aria-label": "Choose an outfit photo",
        className: `pattern-paper flex h-80 cursor-pointer flex-col items-center justify-center rounded-xl border-2 p-6 text-center transition-colors lg:h-[420px] ${
          isDragActive ? "border-ink" : "border-line hover:border-muted"
        }`,
      })}
    >
      <input {...getInputProps()} />
      {isCompressing ? (
        <p className="flex items-center gap-2 rounded-md bg-sheet px-3 py-1 font-medium">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Preparing your photo
        </p>
      ) : (
        <div className="rounded-md bg-sheet px-4 py-2">
          <p className="text-lg font-semibold">{isDragActive ? "Drop it here" : "Add a full-length photo"}</p>
          <p className="mt-1 text-sm text-muted">Drag one in, or tap to choose. JPEG, PNG or WebP.</p>
        </div>
      )}
    </div>
  );
}
