"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import PackagesGrid from "@/components/PackagesGrid";
import SplitHeading from "@/components/SplitHeading";
import AnimatedButton from "@/components/home/AnimatedButton";
import { H2 } from "@/components/home/styles";
import type { PackageRow } from "@/lib/db";

const CATEGORY_ORDER = ["Special Offer", "Wedding", "Engagement", "Pre-Shoot"];

const CATEGORY_INTRO: Record<string, string> = {
  "Special Offer": "Limited-time offers with premium value additions.",
  Wedding: "Full wedding day coverage collections, from classic to royal.",
  Engagement: "Celebrate your promise with a dedicated engagement session.",
  "Pre-Shoot": "Romantic pre-wedding sessions across the island's finest backdrops.",
};

const CATEGORY_SLUGS: Record<string, string> = {
  "Special Offer": "special-offer",
  Wedding: "wedding",
  Engagement: "engagement",
  "Pre-Shoot": "pre-shoot",
};

const TAB_LABELS: Record<string, string> = {
  Wedding: "Wedding Packages",
  "Pre-Shoot": "Pre-Shoot",
  Engagement: "Engagement",
  "Special Offer": "Special Offer",
};

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function resolveCategory(raw: string | null, categories: string[]) {
  if (!raw) return "All";
  const decoded = decodeURIComponent(raw).trim();
  if (!decoded || decoded.toLowerCase() === "all") return "All";
  const byName = categories.find((c) => c.toLowerCase() === decoded.toLowerCase());
  if (byName) return byName;
  const bySlug = categories.find(
    (c) => (CATEGORY_SLUGS[c] ?? slugify(c)) === decoded.toLowerCase()
  );
  return bySlug ?? "All";
}

type Props = {
  packages: PackageRow[];
};

function PackagesCategoryTabsInner({ packages }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const extraCategories = Array.from(new Set(packages.map((p) => p.category))).filter(
    (c) => !CATEGORY_ORDER.includes(c)
  );
  const allCategories = [...CATEGORY_ORDER, ...extraCategories].filter((category) =>
    packages.some((p) => p.category === category)
  );

  const active = useMemo(
    () => resolveCategory(searchParams.get("category"), allCategories),
    [searchParams, allCategories]
  );

  const [pending, setPending] = useState(active);
  useEffect(() => {
    setPending(active);
  }, [active]);

  function setActive(next: string) {
    setPending(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "All") params.delete("category");
    else params.set("category", next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const tabs = [
    {
      key: "All",
      label: "All Packages",
      count: packages.length,
    },
    ...allCategories.map((c) => ({
      key: c,
      label: TAB_LABELS[c] ?? c,
      count: packages.filter((p) => p.category === c).length,
    })),
  ];
  const visibleCategories =
    pending === "All" ? allCategories : allCategories.filter((c) => c === pending);

  if (packages.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-white/15 px-6 py-16 text-center">
        <p className="font-display text-3xl text-white">No packages yet</p>
        <p className="mx-auto mt-3 max-w-md text-base text-white/75">
          Collections are being prepared. Check back soon, or start a booking.
        </p>
        <div className="mt-8 flex justify-center">
          <AnimatedButton href="/book">Book</AnimatedButton>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="sticky top-16 z-30 -mx-6 mb-2 border-b border-white/10 bg-black/85 px-6 py-3 backdrop-blur-md lg:top-20 lg:-mx-12 lg:px-12">
        <div
          className="flex flex-nowrap gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filter packages"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActive(tab.key)}
              aria-pressed={pending === tab.key}
              className={`shrink-0 rounded-lg border px-5 py-2.5 text-sm text-white transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:py-3 sm:text-base ${
                pending === tab.key
                  ? "border-white/30 bg-[#202622]"
                  : "border-white/10 bg-white/[0.03] hover:bg-[#202622]"
              }`}
            >
              {tab.label}
              <span className="ml-2 text-white/60">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {visibleCategories.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-white/15 px-6 py-12 text-center">
          <p className="font-display text-2xl text-white">Nothing in this category</p>
          <button
            type="button"
            onClick={() => setActive("All")}
            className="mt-6 text-base text-white/80 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Show all packages
          </button>
        </div>
      ) : (
        visibleCategories.map((category, i) => {
          const items = packages.filter((p) => p.category === category);
          if (items.length === 0) return null;
          return (
            <section
              key={category}
              id={CATEGORY_SLUGS[category] ?? slugify(category)}
              className={`scroll-mt-32 ${i === 0 ? "mt-16" : "mt-28"}`}
            >
              <LuxuryFadeIn>
                <p className="font-display text-xl italic text-white/75">{category}</p>
              </LuxuryFadeIn>
              <SplitHeading className={`mt-3 ${H2}`}>
                {`${category} Packages`}
              </SplitHeading>
              {CATEGORY_INTRO[category] && (
                <LuxuryFadeIn delay={0.08}>
                  <p className="mt-4 max-w-xl text-base leading-6 text-white/85">
                    {CATEGORY_INTRO[category]}
                  </p>
                </LuxuryFadeIn>
              )}
              <PackagesGrid packages={items} />
            </section>
          );
        })
      )}
    </>
  );
}

export default function PackagesCategoryTabs(props: Props) {
  return (
    <Suspense
      fallback={
        <p className="text-base text-white/70" role="status">
          Loading packages…
        </p>
      }
    >
      <PackagesCategoryTabsInner {...props} />
    </Suspense>
  );
}
