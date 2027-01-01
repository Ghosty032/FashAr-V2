"use client";

import { useCallback, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import imageCompression from "browser-image-compression";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ImageUploadZoneProps {
  onImageReady: (file: File) => void;
  onClear: () => void;
  previewUrl: string | null;
}

export default function ImageUploadZone({ onImageReady, onClear, previewUrl }: ImageUploadZoneProps) {
  const [isCompressing, setIsCompressing] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!TYPES.includes(file.type)) {
      toast.error("That file type isn't supported. Use a JPEG, PNG or WebP photo.");
      return;
    }

    setIsCompressing(true);
    try {
      onImageReady(await imageCompression(file, { maxSizeMB: 2, maxWidthOrHeight: 1920, useWebWorker: true }));
    } catch {
      toast.error("That photo couldn't be opened. Try another one.");
    } finally {
      setIsCompressing(false);
    }
  }, [onImageReady]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: (accepted, rejected) => {
      if (accepted.length > 0) processFile(accepted[0]);
      // Without this, dropping an unsupported file does nothing at all.
      else if (rejected.length > 0) toast.error("Add one JPEG, PNG or WebP photo.");
    },
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxFiles: 1,
    disabled: isCompressing,
    // The buttons inside open the picker, so the area itself is only a drop target.
    noClick: true,
    noKeyboard: true,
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

  const button = "inline-flex items-center gap-2 rounded-md px-4 py-2.5 font-semibold";

  return (
    <div
      {...getRootProps({
        className: `pattern-paper flex h-64 flex-col items-center justify-center rounded-xl border-2 p-6 text-center transition-colors lg:h-[420px] ${
          isDragActive ? "border-ink" : "border-line"
        }`,
      })}
    >
      <input {...getInputProps({ "aria-label": "Outfit photo" })} />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // so retaking the same photo still fires a change
          if (file) processFile(file);
        }}
      />
      {isCompressing ? (
        <p role="status" className="flex items-center gap-2 rounded-md bg-sheet px-3 py-1 font-medium">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Preparing your photo
        </p>
      ) : (
        <div className="rounded-md bg-sheet px-4 py-2">
          <p className="text-lg font-semibold">{isDragActive ? "Drop it here" : "Add a full-length photo"}</p>
          <p className="mt-1 text-sm text-muted">JPEG, PNG or WebP. Photos aren&apos;t kept in your history.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {/* Only phones and tablets have a camera worth pointing at an outfit. */}
            <button type="button" onClick={() => cameraRef.current?.click()} className={`${button} hidden border border-line pointer-coarse:inline-flex`}>
              <Camera className="h-4 w-4" aria-hidden="true" /> Take a photo
            </button>
            <button type="button" onClick={open} className={`${button} bg-ink text-paper`}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" /> Choose a photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
