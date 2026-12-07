"use client";

import Image from "next/image";
import Link from "next/link";
import SplitHeading from "@/components/SplitHeading";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import type { SpotlightRow } from "@/lib/db";

type Props = {
  items: SpotlightRow[];
};

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4 shrink-0"
      aria-hidden
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export default function SpotlightGrid({ items }: Props) {
  return (
    <section className="relative overflow-hidden bg-black py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        <div className="text-center">
          <SplitHeading className="font-display text-5xl text-white lg:text-6xl">
            Our Spotlight
          </SplitHeading>
          <LuxuryFadeIn delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-base text-white/85">
              Let us take you through some of our exclusive pieces of work.
            </p>
          </LuxuryFadeIn>
        </div>

        <div className="mt-16">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-white/15 px-6 py-14 text-center">
              <p className="font-display text-2xl text-white">Spotlight coming soon</p>
              <p className="mx-auto mt-3 max-w-md text-base text-white/75">
                New shoots will appear here. Inquire to reserve a date.
              </p>
              <Link
                href="/contact"
                className="mt-8 inline-flex items-center gap-3 rounded-lg border border-white/10 bg-black/75 px-6 py-3 text-base text-white backdrop-blur-md transition hover:bg-[#202622]"
              >
                Inquire <span aria-hidden>→</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/portfolio/${item.id}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-[#141414]"
                >
                  <Image
                    src={item.image}
                    alt={item.couple}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="scale-105 object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-[13px] text-white backdrop-blur-sm">
                    <PinIcon />
                    {item.location}
                  </div>

                  <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center rounded-full border border-white text-xl text-white transition duration-500 group-hover:bg-[#202622]">
                    <span aria-hidden>↗</span>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="font-display text-base italic lowercase text-white/75">
                      {item.type}
                    </p>
                    <h3 className="mt-1 font-display text-3xl text-white">{item.couple}</h3>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-16 flex justify-center">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-3 rounded-lg border border-white/10 bg-black/75 px-6 py-3 text-base text-white backdrop-blur-md transition hover:bg-[#202622]"
            >
              View More <span aria-hidden>→</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
