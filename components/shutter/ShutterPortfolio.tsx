"use client";

import Image from "next/image";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import { ClipReveal } from "@/components/shutter/ShutterMotion";

export type ShutterFrame = {
  id: string;
  title: string;
  category: "Portraits" | "Events" | "Brand";
  image: string;
};

const categories = ["All", "Portraits", "Events", "Brand"] as const;

// Magazine rhythm: tiles alternate between wide and narrow, with offsets on every other row.
const rhythm = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-32",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-32",
];

const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/65";

function ShutterPortfolioInner({ frames }: { frames: ShutterFrame[] }) {
  const searchParams = useSearchParams();
  const initialQuery = (searchParams.get("q") ?? "").trim();
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return frames.filter((f) => {
      const matchesCategory = category === "All" || f.category === category;
      const matchesQuery =
        q === "" || f.title.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [frames, category, query]);

  const filtersActive = category !== "All" || query.trim() !== "";

  function clearAll() {
    setCategory("All");
    setQuery("");
  }

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-6 border-y border-white/15 bg-black/85 px-6 py-5 backdrop-blur-md lg:top-20 lg:-mx-12 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:px-12">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-nowrap gap-x-6 gap-y-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-x-8"
        >
          {categories.map((c) => {
            const selected = c === category;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(c)}
                className={`font-display text-2xl uppercase tracking-tight transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EEDC] ${
                  selected ? "text-[#F5EEDC] underline underline-offset-8" : "text-white/65 hover:text-white/90"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-6 lg:mt-0">
          <input
            type="search"
            aria-label="Keyword"
            placeholder="Keyword"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border-b border-white/30 bg-transparent py-2 text-sm text-white placeholder:text-white/55 focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EEDC]/40 lg:w-72"
          />
          {filtersActive && (
            <button
              type="button"
              onClick={clearAll}
              className={`shrink-0 ${LABEL} transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <p className={`mt-6 ${LABEL}`} aria-live="polite">
        {String(visible.length).padStart(2, "0")} {visible.length === 1 ? "frame" : "frames"}
      </p>

      {visible.length === 0 ? (
        <div className="py-32">
          <p className="font-display text-5xl uppercase text-[#F5EEDC]">Nothing here yet.</p>
          <p className="mt-4 text-white/70">Try another keyword or pick a different category.</p>
          {filtersActive && (
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 text-sm uppercase tracking-[0.2em] text-white/80 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-16 lg:grid-cols-12">
          {visible.map((frame, i) => (
            <li key={frame.id} className={rhythm[i % rhythm.length]}>
              <LuxuryFadeIn delay={(i % 2) * 0.08}>
                <figure>
                  <ClipReveal className="relative aspect-[4/5] overflow-hidden bg-[#141414]">
                    <Image
                      src={frame.image}
                      alt={frame.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover transition duration-700 ease-out hover:scale-105"
                    />
                  </ClipReveal>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
                    <span className={LABEL}>
                      {String(i + 1).padStart(2, "0")} — {frame.category}
                    </span>
                    <h3 className="font-display text-2xl uppercase tracking-tight text-white">{frame.title}</h3>
                  </figcaption>
                </figure>
              </LuxuryFadeIn>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Underline-style category index and keyword field, with a magazine-style grid of frames. */
export default function ShutterPortfolio({ frames }: { frames: ShutterFrame[] }) {
  return (
    <Suspense
      fallback={
        <p className="text-base text-white/70" role="status">
          Loading portfolio…
        </p>
      }
    >
      <ShutterPortfolioInner frames={frames} />
    </Suspense>
  );
}
