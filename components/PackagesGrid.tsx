"use client";

import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import AnimatedButton from "@/components/home/AnimatedButton";
import type { PackageRow } from "@/lib/db";

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

type Props = {
  packages: PackageRow[];
};

export default function PackagesGrid({ packages }: Props) {
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {packages.map((pkg, i) => {
        const featured = !!pkg.is_featured;
        const features = pkg.features.split("\n").filter(Boolean);
        return (
          <LuxuryFadeIn key={pkg.id} delay={(i % 3) * 0.1} className="h-full">
            <article
              className={`group/card relative flex h-full flex-col overflow-hidden rounded-2xl border p-8 transition duration-500 hover:-translate-y-2 hover:border-white/25 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                featured
                  ? "border-white/30 bg-white/[0.06]"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              {pkg.badge && (
                <span className="absolute right-6 top-6 rounded-full bg-black/40 px-3 py-1.5 text-[13px] text-white backdrop-blur-sm">
                  {pkg.badge}
                </span>
              )}
              {featured && !pkg.badge && (
                <span className="absolute right-6 top-6 rounded-full bg-black/40 px-3 py-1.5 text-[13px] text-white backdrop-blur-sm">
                  Featured
                </span>
              )}
              <h3 className="pr-24 font-display text-3xl text-white">{pkg.name}</h3>
              {pkg.subtitle && (
                <p className="mt-1 font-display text-xl italic text-white/75">
                  {pkg.subtitle}
                </p>
              )}
              <p className="mt-4 text-lg text-white">{formatLKR(pkg.price)}</p>
              <ul className="mt-8 flex-1 space-y-3">
                {features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-3 border-t border-white/10 pt-3 text-base leading-6 text-white/85"
                  >
                    <span
                      aria-hidden
                      className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-white/60"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <AnimatedButton
                  href={`/book?packageId=${pkg.id}`}
                  className="w-full"
                >
                  Book
                </AnimatedButton>
              </div>
            </article>
          </LuxuryFadeIn>
        );
      })}
    </div>
  );
}
