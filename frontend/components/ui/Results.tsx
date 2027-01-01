"use client";

import { useState } from "react";
import type { FinalAnalysis } from "@/lib/types/ai";
import { Cloud, CloudRain, ExternalLink, Snowflake, Star, Sun } from "lucide-react";
import { toast } from "sonner";
import { GAP_COPY, isGap, swatch } from "@/lib/gaps";
import Piece from "./Pieces";
import ScoreBar from "./ScoreBar";
import Burst from "./Burst";

const RUBRICS = [
  ["color_cohesion", "Color"],
  ["occasion_appropriateness", "Occasion"],
  ["silhouette_and_fit", "Fit"],
  ["completeness", "Completeness"],
] as const;

function verdict(score: number): string {
  if (score >= 90) return "Complete. Wear it.";
  if (score >= 70) return "Nearly there.";
  if (score >= 40) return "Good base, needs work.";
  return "Needs a rethink.";
}

function WeatherIcon({ condition }: { condition: string }) {
  const Icon = ["rain", "drizzle", "thunderstorm"].includes(condition)
    ? CloudRain
    : condition === "snow" ? Snowflake : condition === "clear" ? Sun : Cloud;
  return <Icon className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />;
}

/** `photoUrl` is only there right after a scan: photos are not stored. */
export default function Results({ data, photoUrl }: { data: FinalAnalysis; photoUrl?: string | null }) {
  const { style_score, score_breakdown, narrative_critique, gap_type, recommended_products, weather } = data;
  // Older history rows can have nulls here.
  const detected_items = data.detected_items ?? [];
  const color_palette = data.color_palette ?? [];

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [ratingLoading, setRatingLoading] = useState<string | null>(null);

  const handleRate = async (productId: string, rating: number) => {
    const previous = ratings[productId];
    setRatings((prev) => ({ ...prev, [productId]: rating }));
    setRatingLoading(productId);

    try {
      const res = await fetch("/api/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, rating }),
      });
      if (!res.ok) throw new Error("Failed to save rating");
      toast.success(`Rated ${rating} out of 5`);
    } catch {
      toast.error("Your rating wasn't saved. Try again.");
      setRatings((prev) => {
        const next = { ...prev };
        if (previous) next[productId] = previous;
        else delete next[productId];
        return next;
      });
    } finally {
      setRatingLoading(null);
    }
  };

  const gap = style_score < 90 && isGap(gap_type) ? gap_type : null;
  const products = style_score < 90 ? recommended_products ?? [] : [];
  // In hot weather the backend may recommend for a different gap than the critic named.
  const swappedForWeather = gap !== null && products.length > 0 && products.every((p) => !p.gap_type.includes(gap));

  return (
    <div className="space-y-10">
      <section className={`grid gap-4 ${photoUrl ? "lg:grid-cols-[240px_1fr_240px]" : "lg:grid-cols-[1fr_300px]"}`}>
        {photoUrl && (
          <div className="panel tray lg:relative">
            {/* A local blob: next/image has nothing to optimize here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="The outfit you scanned" className="h-72 w-full object-contain lg:absolute lg:inset-0 lg:h-full lg:object-cover" />
          </div>
        )}
        <div className="panel deep p-6 sm:p-8">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="animate-slam relative isolate px-6 py-5 text-[7.5rem] font-black font-stretch-[70%] leading-[0.78] tracking-tighter tabular-nums sm:text-[9.5rem]">
              <Burst className="absolute -inset-[16%] -z-10 h-[132%] w-[132%] text-night" />
              {style_score}
            </p>
            <h1 className="display pb-1 text-3xl sm:text-4xl">{verdict(style_score)}</h1>
          </div>
          <div className="mt-7"><ScoreBar big value={style_score} label="Style score" /></div>

          <p className="mt-7 max-w-[62ch] text-lg leading-relaxed">{narrative_critique}</p>

          <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
            {RUBRICS.filter(([key]) => score_breakdown?.[key] != null).map(([key, label]) => (
              <div key={key}>
                <dt className="text-sm font-semibold text-white">{label}</dt>
                <dd>
                  <span className="display block text-3xl tabular-nums">{score_breakdown[key]}</span>
                  <div className="mt-2"><ScoreBar value={score_breakdown[key]} label={label} /></div>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="panel flex flex-col">
          {gap && (
            <div className="tray flex flex-1 items-center justify-center p-6">
              <Piece name={gap} missing className="h-48 w-full max-w-[220px]" />
            </div>
          )}
          <div className={`p-5 ${gap ? "" : "my-auto"}`}>
            <h2 className={`display text-2xl ${gap ? "w-fit bg-stitch px-2 py-1 text-night" : ""}`}>
              {gap ? `Missing: ${GAP_COPY[gap].label.toLowerCase()}` : "Nothing missing"}
            </h2>
            <p className="mt-2 text-muted">
              {gap ? `This outfit needs ${GAP_COPY[gap].means}.` : "This outfit doesn't need another piece."}
            </p>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section>
          <h2 className="display text-3xl sm:text-4xl">
            {swappedForWeather ? "Better for today's weather" : "Pieces that would finish it"}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {products.map((product) => {
              const shape = (gap && product.gap_type.includes(gap) ? gap : product.gap_type.find(isGap)) ?? "structure";
              const rated = ratings[product.product_id] ?? 0;
              return (
                <li key={product.product_id} className="panel flex flex-col">
                  <a href={product.buy_link} target="_blank" rel="noreferrer" className="group flex flex-1 flex-col p-4">
                    <div className="flex h-44 items-center justify-center tray p-5">
                      <Piece name={shape} fill={swatch(product.color_family)} className="h-full w-full transition-transform duration-300 group-hover:-translate-y-1" />
                    </div>
                    <p className="mt-4 text-sm text-muted">{product.brand}</p>
                    <h3 className="font-semibold leading-snug group-hover:underline">{product.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{product.description}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold">
                      View at {product.brand} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </a>
                  <div role="group" aria-label={`Rate ${product.title}`} className="flex items-center gap-2 border-t border-line px-3 py-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRate(product.product_id, star)}
                          disabled={ratingLoading === product.product_id}
                          aria-pressed={rated === star}
                          aria-label={`${star} star${star > 1 ? "s" : ""}`}
                          className="rounded-sm p-1.5"
                        >
                          <Star className={`h-4 w-4 ${rated >= star ? "fill-red text-red" : "text-muted"}`} strokeWidth={1.5} />
                        </button>
                      ))}
                    </div>
                    <span className="text-sm text-muted">{rated ? `You rated it ${rated}` : "Good match?"}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="grid gap-8 border-t border-line pt-8 md:grid-cols-[2fr_1fr]">
        <div>
          <h2 className="display text-2xl">What we saw</h2>
          {detected_items.length === 0 && <p className="mt-2 text-sm text-muted">No garments were recognized.</p>}
          <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {detected_items.map((item, idx) => (
              <li key={idx}>
                <p className="font-medium first-letter:uppercase">{item.color} {item.garment_type}</p>
                <p className="text-sm text-muted first-letter:uppercase">
                  {item.fit} fit, {item.texture_or_fabric}
                  {item.confidence_score <= 0.8 && " (not certain)"}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {color_palette.length > 0 && (
            <div>
              <h2 className="display text-2xl">Palette</h2>
              <ul className="mt-3 space-y-2">
                {color_palette.map((color, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm">
                    <span className="h-7 w-12 shrink-0 -rotate-3 ring-2 ring-line" style={{ backgroundColor: color.hex_code }} />
                    {color.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {weather && (
            <div>
              <h2 className="display text-2xl">Weather in {weather.city}</h2>
              <p className="mt-2 flex items-center gap-2 text-sm">
                <WeatherIcon condition={weather.condition} />
                {Math.round(weather.temp_c)}°C, {weather.description}
              </p>
              {weather.weather_note && <p className="mt-1 text-sm text-muted">{weather.weather_note}</p>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
