"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Wipes the wrapped media open from the bottom once it scrolls into view. */
export function ClipReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      let completed = false;
      const open = () => {
        if (completed) return;
        completed = true;
        gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" });
      };

      // Failsafe: if the reveal never finishes (or never starts), force open.
      const failsafe = window.setTimeout(open, 2500);

      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          delay,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none",
          },
          onComplete: () => {
            completed = true;
            window.clearTimeout(failsafe);
          },
        }
      );

      return () => {
        window.clearTimeout(failsafe);
      };
    },
    { dependencies: [delay], scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Scrubbed parallax for a photo. The inner layer is taller than the frame,
 * so it can drift without showing an edge.
 */
export function ParallaxMedia({
  children,
  className = "",
  strength = 16,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const inner = innerRef.current;
      if (!wrap || !inner || prefersReducedMotion()) return;

      const tween = gsap.fromTo(
        inner,
        { yPercent: -strength / 2 },
        {
          yPercent: strength / 2,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { dependencies: [strength], scope: wrapRef }
  );

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <div ref={innerRef} className="absolute left-0 right-0 top-[-12%] bottom-[-12%] will-change-transform">
        {children}
      </div>
    </div>
  );
}
