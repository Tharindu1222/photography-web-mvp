"use client";

import Image from "next/image";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";

type Props = {
  images: string[];
  couple: string;
};

/** Same 12-col magazine rhythm as Shutter Vibes portfolio: wide/narrow + staggered rows. */
const rhythm = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-32",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-32",
];

export default function ShootMagazineGallery({ images, couple }: Props) {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 px-6 lg:grid-cols-12 lg:gap-y-16 lg:px-12">
      {images.map((img, i) => (
        <li key={`${img}-${i}`} className={rhythm[i % rhythm.length]}>
          <LuxuryFadeIn delay={(i % 2) * 0.08}>
            <figure>
              <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#141414]">
                <Image
                  src={img}
                  alt={`${couple} — photo ${i + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
                <span className="text-[11px] uppercase tracking-[0.3em] text-white/55">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-xl italic text-white/75">{couple}</span>
              </figcaption>
            </figure>
          </LuxuryFadeIn>
        </li>
      ))}
    </ul>
  );
}
