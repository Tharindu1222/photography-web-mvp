"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroState } from "./heroState";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Options = {
  enabled: boolean;
  /** Static fallback: zoom the flat artwork into the portal instead of flying a camera. */
  art?: RefObject<HTMLDivElement | null>;
};

/**
 * Scroll journey through the pinned (sticky) hero. Progress is mapped as:
 * 0–0.2 artwork + copy fades, 0.2–0.5 camera moves forward past the woman,
 * 0.5–0.8 approach the portal, 0.8–1 light floods in and hands over to the next section.
 * The camera itself reads `heroState.progress`; DOM layers are scrubbed here.
 */
export function useHeroScroll(section: RefObject<HTMLElement | null>, { enabled, art }: Options) {
  useGSAP(
    () => {
      const el = section.current;
      if (!el || !enabled) return;

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          heroState.progress = self.progress;
        },
        onRefresh: (self) => {
          heroState.progress = self.progress;
        },
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.to("[data-hero-indicator]", { autoAlpha: 0, duration: 0.06 }, 0)
        .to("[data-hero-copy]", { autoAlpha: 0, y: -60, duration: 0.18 }, 0.02)
        .fromTo(
          "[data-hero-gold]",
          { autoAlpha: 0, scale: 0.55 },
          { autoAlpha: 1, scale: 1.5, duration: 0.14, ease: "power1.in" },
          0.8,
        )
        .fromTo("[data-hero-dark]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.94);

      if (art?.current) {
        tl.fromTo(art.current, { scale: 1 }, { scale: 4, duration: 0.8, ease: "power2.in" }, 0.15);
      }
      tl.set({}, {}, 1);

      return () => {
        trigger.kill();
        heroState.progress = 0;
      };
    },
    { scope: section, dependencies: [enabled], revertOnUpdate: true },
  );
}
