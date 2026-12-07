"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToY } from "@/lib/smooth-scroll";
import { ASSETS } from "./layout";
import { heroState, resetHeroState } from "./heroState";
import { useHeroCapabilities } from "./useHeroCapabilities";
import { useHeroScroll } from "./useHeroScroll";
import HeroCopy from "./HeroCopy";
import HeroLoader from "./HeroLoader";
import SceneBoundary from "./SceneBoundary";
import StaticArtwork from "./StaticArtwork";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

type Mode = "pending" | "webgl" | "static" | "still";

/**
 * "Beyond Reality" home hero: a layered 3D painting with a pinned scroll journey into the
 * portal. Falls back to a flat composition when WebGL is missing (with a CSS zoom journey)
 * or when the visitor prefers reduced motion (no journey, no entrance motion).
 */
export default function BeyondHero() {
  const caps = useHeroCapabilities();
  const [sceneFailed, setSceneFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const section = useRef<HTMLElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  for (const src of Object.values(ASSETS)) preload(src, { as: "image", fetchPriority: "high" });

  const mode: Mode = !caps
    ? "pending"
    : caps.reducedMotion
      ? "still"
      : caps.webgl && !sceneFailed
        ? "webgl"
        : "static";
  const journey = mode !== "still";

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => setSceneFailed(true), []);
  const handleProgress = useCallback((value: number) => {
    if (bar.current) bar.current.style.transform = `scaleX(${value})`;
  }, []);

  useEffect(() => () => resetHeroState(), []);

  // Section height differs between modes; let later ScrollTriggers re-measure.
  useEffect(() => {
    if (mode !== "pending") ScrollTrigger.refresh();
  }, [mode]);

  // Pause rendering once the hero is scrolled out of view.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pointer parallax only for fine pointers in the WebGL scene.
  const finePointer = !!caps?.finePointer;
  useEffect(() => {
    if (mode !== "webgl" || !finePointer) return;
    heroState.pointerEnabled = true;
    const onMove = (e: PointerEvent) => {
      heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      heroState.pointerX = 0;
      heroState.pointerY = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      heroState.pointerEnabled = false;
    };
  }, [mode, finePointer]);

  // Cinematic entrance (~2.5s): sky, water, distant portals, main portal, woman, then copy + nav.
  useGSAP(
    () => {
      if (mode === "pending") return;
      const header = document.querySelector<HTMLElement>("header");
      const words = gsap.utils.toArray<HTMLElement>("[data-hero-word]");
      const fades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]");

      if (mode === "still") {
        gsap.set([...words, ...fades], { autoAlpha: 1 });
        return;
      }

      if (mode === "webgl" && !ready) {
        if (header) gsap.set(header, { autoAlpha: 0 });
        // Never leave the navigation hidden if loading stalls.
        const safety = gsap.delayedCall(8, () => {
          if (header) gsap.to(header, { autoAlpha: 1, duration: 0.6 });
        });
        return () => safety.kill();
      }

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      if (mode === "webgl") {
        const intro = heroState.intro;
        tl.to(intro, { sky: 1, duration: 1.3, ease: "power2.inOut" }, 0)
          .to(intro, { water: 1, duration: 1.2, ease: "power2.inOut" }, 0.2)
          .to(intro, { distant: 1, duration: 1.0 }, 0.5)
          .to(intro, { portal: 1, duration: 1.0 }, 0.8)
          .to(intro, { woman: 1, duration: 1.0 }, 1.1)
          .to(intro, { particles: 1, duration: 1.2 }, 1.1);
      } else {
        const layer = (key: string) => `[data-art="${key}"]`;
        tl.fromTo(layer("sky"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.3, ease: "power2.inOut" }, 0)
          .fromTo(layer("water"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 0.2)
          .fromTo(layer("distant"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, 0.5)
          .fromTo(layer("portal"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, 0.8)
          .fromTo(layer("woman"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, 1.1);
      }
      tl.fromTo(
        words,
        { yPercent: 105, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1.0, stagger: 0.12, ease: "power3.out" },
        1.2,
      ).fromTo(fades, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08 }, 1.5);
      if (header) tl.fromTo(header, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.6);
    },
    { scope: section, dependencies: [mode, ready], revertOnUpdate: true },
  );

  useHeroScroll(section, { enabled: journey && mode !== "pending", art: mode === "static" ? art : undefined });

  const enterWorld = useCallback(() => {
    const el = section.current;
    if (!el) return;
    const end = el.getBoundingClientRect().bottom + window.scrollY;
    scrollToY(end, journey ? 5.5 : 1.2);
  }, [journey]);

  return (
    <section
      ref={section}
      aria-label="Beyond Reality"
      className={`relative w-full bg-black ${journey ? "h-[380svh]" : "h-svh"}`}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden bg-black">
        {mode === "webgl" && (
          <div className="absolute inset-0">
            <SceneBoundary onError={handleFail}>
              <HeroScene low={!!caps?.low} active={active} onReady={handleReady} onProgress={handleProgress} />
            </SceneBoundary>
          </div>
        )}
        {(mode === "static" || mode === "still") && <StaticArtwork ref={art} />}

        <div
          data-hero-gold
          aria-hidden
          className="pointer-events-none invisible absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(255,240,214,1) 0%, rgba(255,205,140,0.96) 26%, rgba(236,150,110,0.7) 52%, rgba(120,60,110,0) 78%)",
          }}
        />
        <div data-hero-dark aria-hidden className="pointer-events-none invisible absolute inset-0 z-10 bg-black" />

        <HeroLoader visible={mode === "pending" || (mode === "webgl" && !ready)} barRef={bar} />
        <HeroCopy onEnter={enterWorld} />
      </div>
    </section>
  );
}
