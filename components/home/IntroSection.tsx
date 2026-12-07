"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import AnimatedButton from "@/components/home/AnimatedButton";
import DestinationsMarquee from "@/components/DestinationsMarquee";
import { CONTAINER, H2, TEXT } from "@/components/home/styles";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function IntroSection() {
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const copy = useRef<HTMLParagraphElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const marquee = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = SplitText.create(title.current, {
          type: "words,lines",
          mask: "lines",
        });
        const lines = SplitText.create(copy.current, {
          type: "lines",
          mask: "lines",
        });

        gsap.set(heading.words, { yPercent: 130 });
        gsap.set(lines.lines, { yPercent: 130 });
        gsap.set([button.current, marquee.current], { y: 28, opacity: 0 });

        // Each block is tied to the scroll that brings it up over the hero.
        const scrub = { scrub: 0.65 } as const;
        gsap.to(heading.words, {
          yPercent: 0,
          stagger: 0.14,
          ease: "power2.out",
          scrollTrigger: { trigger: title.current, start: "top bottom", end: "top 38%", ...scrub },
        });
        gsap.to(lines.lines, {
          yPercent: 0,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: copy.current, start: "top 95%", end: "top 52%", ...scrub },
        });
        gsap.to(button.current, {
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: button.current, start: "top bottom", end: "top 68%", ...scrub },
        });
        gsap.to(marquee.current, {
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: marquee.current, start: "top bottom", end: "top 78%", ...scrub },
        });

        return () => {
          heading.revert();
          lines.revert();
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={CONTAINER}>
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
        <h2 ref={title} className={H2}>
          Crafting timeless wedding stories across Sri Lanka
        </h2>
        <div className="flex flex-col items-start gap-8">
          <p ref={copy} className={TEXT}>
            Velvet Keepsake specializes in capturing the elegance and emotion of
            your wedding, wherever on the island it takes place. From coastal
            forts to misty tea country, we make your special moments
            unforgettable with fine-art photography and a personal touch.
          </p>
          <div ref={button}>
            <AnimatedButton href="/about">Read More</AnimatedButton>
          </div>
        </div>
      </div>

      <div ref={marquee}>
        <DestinationsMarquee />
      </div>
    </section>
  );
}
