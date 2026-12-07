"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
gsap.registerPlugin(useGSAP, ScrollTrigger);

export type Testimonial = {
  id: number;
  name: string;
  photo: string;
  quote: string;
};

const columnMask =
  "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)";

function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9 text-white/25" aria-hidden>
      <path d="M7.2 6C4.9 6 3 7.9 3 10.2V18h6.6v-7.8H6.4c0-1.1.9-2 2-2V6H7.2Zm9.6 0c-2.3 0-4.2 1.9-4.2 4.2V18h6.6v-7.8h-3.2c0-1.1.9-2 2-2V6h-1.2Z" />
    </svg>
  );
}

function Card({ t, decorative = false }: { t: Testimonial; decorative?: boolean }) {
  if (decorative) {
    return (
      <article
        aria-hidden
        className="group/card relative overflow-hidden rounded-2xl border border-[#202622] bg-[#202622] transition-transform duration-500 hover:-translate-y-3"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40 grayscale"
          style={{ backgroundImage: `url(${t.photo})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        <div className="relative p-6">
          <div className="flex items-start justify-between">
            <QuoteIcon />
            <div
              className="h-16 w-16 shrink-0 rounded-full bg-cover bg-center grayscale"
              style={{ backgroundImage: `url(${t.photo})` }}
            />
          </div>

          <h3 className="mt-4 font-display text-xl text-white">{t.name}</h3>
          <p className="mt-3 text-base leading-6 text-white line-clamp-6">{t.quote}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="group/card relative overflow-hidden rounded-2xl border border-[#202622] bg-[#202622] transition-transform duration-500 hover:-translate-y-3">
      <Image
        src={t.photo}
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 30vw"
        className="object-cover opacity-40 grayscale"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="relative p-6">
        <div className="flex items-start justify-between">
          <QuoteIcon />
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
            <Image
              src={t.photo}
              alt={t.name}
              fill
              sizes="64px"
              className="object-cover grayscale"
            />
          </div>
        </div>

        <h3 className="mt-4 font-display text-xl text-white">{t.name}</h3>
        <p className="mt-3 text-base leading-6 text-white line-clamp-6">{t.quote}</p>
      </div>
    </article>
  );
}
export default function TestimonialsGrid({ items }: { items: Testimonial[] }) {
  const root = useRef<HTMLElement>(null);
  const colA = useRef<HTMLDivElement>(null);
  const colB = useRef<HTMLDivElement>(null);

  // Two columns drift in opposite directions as the section scrolls past (desktop only).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const trigger = {
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        };
        gsap.fromTo(colA.current, { yPercent: 0 }, { yPercent: -28, ease: "none", scrollTrigger: trigger });
        gsap.fromTo(colB.current, { yPercent: -28 }, { yPercent: 0, ease: "none", scrollTrigger: trigger });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const odd = items.filter((_, i) => i % 2 === 0);
  const even = items.filter((_, i) => i % 2 === 1);
  const repeat = (list: Testimonial[]) => [...list, ...list, ...list];

  if (items.length === 0) {
    return (
      <section className="bg-black px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-md">
          <SplitHeading className="font-display text-5xl leading-tight text-white lg:text-6xl">
            Wedding testimonials
          </SplitHeading>
          <LuxuryFadeIn delay={0.1}>
            <p className="mt-6 text-base text-white/85">
              Client stories will appear here soon. Tell us about your day in the meantime.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-3 rounded-lg border border-white/10 bg-black/75 px-6 py-3 text-base text-white backdrop-blur-md transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Inquire <span aria-hidden>→</span>
            </Link>
          </LuxuryFadeIn>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} className="bg-black px-6 py-24 lg:px-12 lg:py-0">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 lg:min-h-screen lg:grid-cols-[0.43fr_0.57fr]">
        <div className="max-w-md">
          <SplitHeading className="font-display text-5xl leading-tight text-white lg:text-6xl">
            Wedding testimonials
          </SplitHeading>
          <LuxuryFadeIn delay={0.1}>
            <p className="mt-6 text-base text-white/85">
              Check out what our clients have to say about their experience with us
            </p>
            <Link
              href="/reviews"
              className="mt-8 inline-flex items-center gap-3 rounded-lg border border-white/10 bg-black/75 px-6 py-3 text-base text-white backdrop-blur-md transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              View all reviews <span aria-hidden>→</span>
            </Link>
          </LuxuryFadeIn>
        </div>

        {/* Mobile / tablet: simple stack */}
        <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
          {items.map((t) => (
            <Card key={t.id} t={t} />
          ))}
        </div>

        {/* Desktop: scroll-driven parallax columns */}
        <div
          className="hidden h-screen grid-cols-2 gap-4 overflow-hidden lg:grid"
          style={{ maskImage: columnMask, WebkitMaskImage: columnMask }}
        >
          <div ref={colA} className="flex flex-col gap-3">
            {repeat(odd).map((t, i) => (
              <Card key={`a-${t.name}-${i}`} t={t} decorative={i >= odd.length} />
            ))}
          </div>
          <div ref={colB} className="flex flex-col gap-3">
            {repeat(even).map((t, i) => (
              <Card key={`b-${t.name}-${i}`} t={t} decorative={i >= even.length} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
