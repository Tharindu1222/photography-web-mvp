"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { destinations } from "@/lib/content";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const fadeMask =
  "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)";

function Row({
  places,
  reverse = false,
  className = "",
}: {
  places: string[];
  reverse?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const doubled = [...places, ...places];

  useGSAP(() => {
    const el = track.current;
    if (!el) return;

    const tween = gsap.fromTo(
      el,
      { xPercent: reverse ? -50 : 0 },
      {
        xPercent: reverse ? 0 : -50,
        duration: 45,
        ease: "none",
        repeat: -1,
      }
    );

    const pause = () => tween.pause();
    const resume = () => tween.resume();
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Scroll velocity leans the row and speeds the loop, then both settle.
    let reset = 0;
    const scroller = reduce
      ? null
      : ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate(self) {
        const velocity = self.getVelocity();
        const speed = 1 + Math.min(Math.abs(velocity) / 2200, 2.4);
        const skew = gsap.utils.clamp(-14, 14, velocity / 700);
        gsap.to(tween, { timeScale: speed, duration: 0.3, overwrite: "auto" });
        gsap.to(el, { skewX: reverse ? -skew : skew, duration: 0.3, overwrite: "auto" });
        window.clearTimeout(reset);
        reset = window.setTimeout(() => {
          gsap.to(tween, { timeScale: 1, duration: 0.9, overwrite: "auto" });
          gsap.to(el, { skewX: 0, duration: 0.9, ease: "power2.out", overwrite: "auto" });
        }, 140);
      },
    });

    const chips = reduce
      ? null
      : gsap.from(el.children, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.035,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });

    return () => {
      window.clearTimeout(reset);
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      scroller?.kill();
      chips?.kill();
      tween.kill();
    };
  }, [reverse]);

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ maskImage: fadeMask, WebkitMaskImage: fadeMask }}
    >
      <div
        ref={track}
        className="flex w-max items-center gap-14 whitespace-nowrap will-change-transform"
      >
        {doubled.map((place, i) => (
          <div
            key={`${place}-${i}`}
            className="font-display text-2xl leading-none text-white sm:text-3xl"
          >
            <span>{place}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DestinationsMarquee() {
  const shuffled = [...destinations].reverse();

  return (
    <section className="mt-16 flex flex-col gap-6" aria-label="Locations we photograph">
      <Row places={destinations} />
      <Row places={shuffled} reverse className="lg:hidden" />
    </section>
  );
}
