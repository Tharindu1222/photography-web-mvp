"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type CategorySlide = {
  id: number;
  label: string;
  copy: string;
  image: string;
};

const PACKAGE_CATEGORY_BY_LABEL: Record<string, string> = {
  Weddings: "Wedding",
  Wedding: "Wedding",
  Engagement: "Engagement",
  "Casual Shoots": "Pre-Shoot",
  "Pre-Shoot": "Pre-Shoot",
  "Special Offer": "Special Offer",
};

function packagesHrefForLabel(label: string) {
  const category = PACKAGE_CATEGORY_BY_LABEL[label] ?? label;
  return `/packages?category=${encodeURIComponent(category)}`;
}

export default function CategorySlides({ slides }: { slides: CategorySlide[] }) {
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);
  const root = useRef<HTMLElement>(null);

  // Text blocks rise as you scroll through them (desktop, motion allowed).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          blocks.current.forEach((el) => {
            if (!el) return;
            // Text rises in from the bottom quarter of the screen as it enters,
            // and reverses when scrolling back up.
            gsap.fromTo(
              el,
              { y: "25vh", opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top 100%",
                  end: "top 75%",
                  scrub: 0.6,
                },
              },
            );
          });

          // Re-measure once fonts and images have settled, so the positions don't go stale.
          const refresh = () => ScrollTrigger.refresh();
          window.addEventListener("load", refresh);
          document.fonts?.ready.then(refresh);
          return () => window.removeEventListener("load", refresh);
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  // Track which text block sits at the viewport centre; it drives the sticky image.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = blocks.current.indexOf(entry.target as HTMLDivElement);
            if (idx >= 0) setActive(idx);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    blocks.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={root} className="bg-black">
      <div className="mx-auto grid max-w-[1440px] gap-16 px-6 lg:grid-cols-2 lg:px-12">
        {/* Sticky image stack (desktop) */}
        <div className="sticky top-0 hidden h-screen lg:block">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="absolute inset-x-0 top-[calc(5rem+4vh)] bottom-[4vh] mx-auto w-[90%] overflow-hidden rounded-2xl transition-all duration-700 ease-out"
              style={{
                opacity: active === i ? 1 : 0,
                transform: `scale(${active === i ? 1 : 0.9})`,
              }}
            >
              <Image
                src={slide.image}
                alt={slide.label}
                fill
                sizes="45vw"
                priority={i === 0}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>
          ))}
        </div>

        {/* Text blocks — each one a full viewport tall on desktop */}
        <div className="lg:-order-1">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              ref={(el) => {
                blocks.current[i] = el;
              }}
              className="flex flex-col justify-center py-20 lg:min-h-screen lg:py-0"
            >
              <SplitHeading className="font-display text-5xl leading-tight text-white lg:text-6xl">
                {slide.label}
              </SplitHeading>

              <LuxuryFadeIn delay={0.1}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85">
                  {slide.copy}
                </p>
              </LuxuryFadeIn>

              {/* Inline image for small screens */}
              <div className="relative mt-8 aspect-[4/5] w-full overflow-hidden rounded-2xl lg:hidden">
                <Image
                  src={slide.image}
                  alt={slide.label}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>

              <LuxuryFadeIn delay={0.2}>
                <Link
                  href={packagesHrefForLabel(slide.label)}
                  className="mt-8 inline-flex items-center gap-3 rounded-lg border border-white/10 bg-black/75 px-6 py-3 text-base text-white backdrop-blur-md transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  View packages <span aria-hidden>→</span>
                </Link>
              </LuxuryFadeIn>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
