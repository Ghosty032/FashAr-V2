"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiErrorMessage, errorMessage } from "@/lib/errors";
import type { FinalAnalysis, Look } from "@/lib/types/ai";

/** What the person gave us to look at. Never uploaded anywhere except for the analysis itself. */
export interface Source {
  mode: "image" | "text";
  file: File | null;
  previewUrl: string | null;
  text: string;
}

export interface Draft extends Source {
  occasion: string;
  occasionDetail: string;
  persona: string;
  useWeather: boolean;
}

/** Id of a result that could not be saved. It is a real route, but only works until a reload. */
export const UNSAVED = "unsaved";

const EMPTY_SOURCE: Source = { mode: "image", file: null, previewUrl: null, text: "" };
const PREFS_KEY = "fashar:scan-preferences";

function loadPrefs(): Pick<Draft, "persona" | "useWeather"> {
  const defaults = { persona: "Minimalist", useWeather: true };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}");
    return {
      persona: typeof saved.persona === "string" ? saved.persona : defaults.persona,
      useWeather: typeof saved.useWeather === "boolean" ? saved.useWeather : defaults.useWeather,
    };
  } catch {
    return defaults;
  }
}

/** Null when location is denied or unavailable: the analysis runs without weather. */
function locate(): Promise<GeolocationCoordinates | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition((p) => resolve(p.coords), () => resolve(null), { timeout: 5000 });
  });
}

async function saveLook(look: Omit<Look, "id">): Promise<string | null> {
  try {
    const res = await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(look),
    });
    if (!res.ok) return null;
    return (await res.json()).id ?? null;
  } catch {
    return null;
  }
}

function useAppStateValue() {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  const [draft, setDraft] = useState<Draft>(() => ({
    ...EMPTY_SOURCE, occasion: "Casual", occasionDetail: "", ...loadPrefs(),
  }));
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [looks, setLooks] = useState<Record<string, Look>>({});
  const [sources, setSources] = useState<Record<string, Source>>({});
  const controller = useRef<AbortController | null>(null);

  // A preview can be shown by both the scan form and a result, so neither can safely revoke it.
  const previewUrls = useRef<string[]>([]);
  useEffect(() => () => {
    controller.current?.abort();
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const updateDraft = (patch: Partial<Draft>) => {
    setError("");
    setDraft((prev) => ({ ...prev, ...patch }));
    if (patch.persona === undefined && patch.useWeather === undefined) return;
    try {
      const { persona, useWeather } = { ...draft, ...patch };
      localStorage.setItem(PREFS_KEY, JSON.stringify({ persona, useWeather }));
    } catch {
      // Storage can be blocked. The choice still holds for this visit.
    }
  };

  const setPhoto = (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.push(previewUrl);
    updateDraft({ file, previewUrl });
  };

  const rememberLooks = (list: Look[]) =>
    setLooks((prev) => ({ ...prev, ...Object.fromEntries(list.map((look) => [look.id, look])) }));

  const forgetLook = (id: string) =>
    setLooks((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)));

  /** Lives here rather than in the form, so leaving the scan page does not lose the result. */
  const analyze = async () => {
    const { mode, file, previewUrl, text, occasion, occasionDetail, persona, useWeather } = draft;
    const detail = occasionDetail.trim();
    const abort = new AbortController();
    controller.current = abort;
    setError("");
    setAnalyzing(true);

    try {
      const coords = useWeather ? await locate() : null;
      if (abort.signal.aborted) return;

      // Field names match the FastAPI endpoint.
      const form = new FormData();
      if (mode === "image" && file) form.append("image", file);
      else form.append("text_description", text.trim());
      form.append("occasion_tier_1", occasion);
      if (detail) form.append("occasion_tier_2", detail);
      form.append("style_persona", persona);
      if (coords) {
        form.append("latitude", String(coords.latitude));
        form.append("longitude", String(coords.longitude));
      }

      const res = await fetch("/api/analyze", { method: "POST", body: form, signal: abort.signal });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.error("[Scan] Analysis failed:", res.status, body);
        throw new Error(apiErrorMessage(body, "The analysis didn't finish. Try again."));
      }

      const analysis: FinalAnalysis = await res.json();
      const look = {
        ...analysis,
        occasion: detail ? `${occasion} - ${detail}` : occasion,
        persona,
        created_at: new Date().toISOString(),
      };
      const id = (await saveLook(look)) ?? UNSAVED;
      if (abort.signal.aborted) return;

      rememberLooks([{ ...look, id }]);
      setSources((prev) => ({ ...prev, [id]: { mode, file, previewUrl, text } }));
      setDraft((prev) => ({ ...prev, ...EMPTY_SOURCE, mode, occasionDetail: "" }));

      const href = `/history/${id}`;
      if (pathRef.current === "/scan") router.push(href);
      else toast.success("Your outfit is scored", { duration: 15000, action: { label: "See result", onClick: () => router.push(href) } });
    } catch (err) {
      if (abort.signal.aborted) return;
      const message = err instanceof TypeError
        ? "FashAr couldn't be reached. Check your connection, then try again."
        : errorMessage(err, "The analysis didn't finish. Try again.");
      setError(message);
      if (pathRef.current !== "/scan") toast.error(message);
    } finally {
      // A cancelled run must not switch off the one that replaced it.
      if (controller.current === abort) setAnalyzing(false);
    }
  };

  const cancel = () => {
    controller.current?.abort();
    setAnalyzing(false);
  };

  /** Save a result whose first save failed. True when it worked. */
  const retrySave = async (): Promise<boolean> => {
    const id = await saveLook(looks[UNSAVED]);
    if (!id) return false;
    rememberLooks([{ ...looks[UNSAVED], id }]);
    setSources((prev) => ({ ...prev, [id]: prev[UNSAVED] }));
    router.replace(`/history/${id}`);
    return true;
  };

  /** Put a past outfit's photo or description back in the form. */
  const reuse = (source: Source) => {
    updateDraft({ ...source, occasionDetail: "" });
    router.push("/scan");
  };

  return { draft, updateDraft, setPhoto, analyzing, error, analyze, cancel, looks, rememberLooks, forgetLook, sources, retrySave, reuse };
}

const AppStateContext = createContext<ReturnType<typeof useAppStateValue> | null>(null);

/**
 * State shared by the signed-in pages. Mount it only for a signed-in user and key it by their id,
 * so one person's photos and results never outlive their session in a shared browser tab.
 */
export function AppStateProvider({ children }: { children: React.ReactNode }) {
  return <AppStateContext value={useAppStateValue()}>{children}</AppStateContext>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
