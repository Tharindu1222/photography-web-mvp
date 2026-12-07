"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import AnimatedButton from "@/components/home/AnimatedButton";
import Wordmark from "@/components/home/Wordmark";
import type { HeroSlide } from "@/lib/db";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Props = {
  slides: Pick<HeroSlide, "image" | "place">[];
  /** Tagline under the logo (admin: Hero Section → Tagline). */
  tagline: string;
};

/**
 * Sticky full-viewport hero. The page content below slides over it
 * (the following wrapper is `relative z-10 bg-black`).
 */
export default function HomeHero({ slides, tagline }: Props) {
  const root = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 6000);
    return () => window.clearInterval(id);
  }, [slides.length]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-in]", {
          y: 36,
          opacity: 0,
          duration: 1.2,
          stagger: 0.14,
          ease: "power3.out",
          delay: 0.2,
        });
        gsap.to(content.current, {
          opacity: 0,
          y: -60,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "+=70%",
            scrub: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const current = slides[slide] ?? slides[0];

  return (
    <section
      ref={root}
      aria-label="Introduction"
      className="sticky top-0 z-0 h-svh w-full overflow-hidden bg-black"
    >
      <AnimatePresence initial={false}>
        {current && (
          <motion.div
            key={current.image}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={current.image}
              alt={`Wedding photography in ${current.place}, Sri Lanka`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70" />

      <div
        ref={content}
        className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
      >
        <h1 data-hero-in className="m-0">
          <span className="sr-only">Velvet Keepsake</span>
          <Wordmark size="hero" />
        </h1>
        {tagline && (
          <p
            data-hero-in
            className="mt-8 max-w-xl font-display text-[clamp(1.125rem,2vw,1.5rem)] italic text-white/90"
          >
            {tagline}
          </p>
        )}
        <div data-hero-in className="mt-10">
          <AnimatedButton href="/contact">Inquire</AnimatedButton>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.25em] text-white/80"
      >
        <span>Scroll Down</span>
        <span className="relative block h-9 w-5 rounded-full border border-white/60">
          <span className="absolute left-1/2 top-2 h-2 w-px -translate-x-1/2 bg-white [animation:wl-scroll-cue_1.8s_ease-in-out_infinite]" />
        </span>
      </div>

      {current && (
        <p className="absolute bottom-8 right-6 z-10 hidden text-sm text-white/80 lg:block lg:right-12">
          {current.place}
        </p>
      )}
    </section>
  );
}
