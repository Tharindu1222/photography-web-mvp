"use client";

import { useMemo, useSyncExternalStore } from "react";

export type HeroCapabilities = {
  reducedMotion: boolean;
  webgl: boolean;
  /** Touch, low core/memory counts or small screens: fewer particles, cheaper water, lower DPR. */
  low: boolean;
  finePointer: boolean;
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const FINE = "(hover: hover) and (pointer: fine)";
const SERVER = "server";

let webglSupport: boolean | null = null;
function hasWebGL() {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    const ctx = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
    webglSupport = !!ctx;
    ctx?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

function snapshot() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const low =
    coarse ||
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4 ||
    Math.min(window.screen.width, window.screen.height) < 700;
  return [
    window.matchMedia(REDUCED).matches ? 1 : 0,
    hasWebGL() ? 1 : 0,
    low ? 1 : 0,
    window.matchMedia(FINE).matches ? 1 : 0,
  ].join("");
}

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(REDUCED), window.matchMedia(FINE)];
  for (const q of queries) q.addEventListener("change", onChange);
  return () => {
    for (const q of queries) q.removeEventListener("change", onChange);
  };
}

/** Client capabilities, or null during SSR / hydration. */
export function useHeroCapabilities(): HeroCapabilities | null {
  const snap = useSyncExternalStore(subscribe, snapshot, () => SERVER);
  return useMemo(() => {
    if (snap === SERVER) return null;
    return {
      reducedMotion: snap[0] === "1",
      webgl: snap[1] === "1",
      low: snap[2] === "1",
      finePointer: snap[3] === "1",
    };
  }, [snap]);
}

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** Viewport aspect ratio (width / height), 16:9 on the server. */
export function useViewportAspect() {
  return useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth / Math.max(window.innerHeight, 1),
    () => 16 / 9,
  );
}
