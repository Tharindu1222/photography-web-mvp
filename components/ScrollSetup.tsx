"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { getLenis, setLenis, scrollToTopImmediate } from "@/lib/smooth-scroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Mounted once at the root layout. Runs Lenis smooth scrolling on the public site and
 * drives it from GSAP's ticker so ScrollTrigger scrub/pin math reads the same scroll
 * position every frame. Touch devices keep native momentum scrolling (Lenis leaves
 * touch alone by default), reduced-motion users get native scrolling, and the admin
 * panel is excluded because it relies on nested native scroll areas.
 */
export default function ScrollSetup() {
  const pathname = usePathname();
  // Forms + dashboards need native scroll/focus; Lenis can steal input on these routes.
  const skipSmoothScroll =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/book");

  useEffect(() => {
    if ("scrollRestoration" in history) {
      const prev = history.scrollRestoration;
      history.scrollRestoration = "manual";
      return () => {
        history.scrollRestoration = prev;
      };
    }
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (skipSmoothScroll) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.09, allowNestedScroll: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [skipSmoothScroll]);

  // Lenis keeps the previous page's scroll Y across App Router navigations.
  // Reset before paint so each new page opens at the top (hash links still land on the target).
  useLayoutEffect(() => {
    if (skipSmoothScroll) return;

    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const id = decodeURIComponent(hash.slice(1));
      const scrollToHash = () => {
        const target = document.getElementById(id);
        if (!target) return false;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
        else target.scrollIntoView({ behavior: "auto", block: "start" });
        ScrollTrigger.refresh();
        return true;
      };
      if (!scrollToHash()) {
        // PageTransition can mount the target one frame later.
        requestAnimationFrame(() => {
          if (!scrollToHash()) setTimeout(scrollToHash, 560);
        });
      }
      return;
    }

    scrollToTopImmediate();
    ScrollTrigger.refresh();
  }, [pathname, skipSmoothScroll]);

  return null;
}
