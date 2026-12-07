"use client";

import type { Ref } from "react";

type Props = { visible: boolean; barRef: Ref<HTMLSpanElement> };

/** Minimal loading state shown over the dark stage while textures load. */
export default function HeroLoader({ visible, barRef }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="font-display text-lg italic tracking-wide text-[#fbf3ea]/70">
        Preparing the world
      </span>
      <span className="relative block h-px w-40 overflow-hidden bg-white/15">
        <span
          ref={barRef}
          className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#f4b183] to-[#fbf3ea] transition-transform duration-500"
        />
      </span>
      <span className="sr-only">{visible ? "Loading" : "Loaded"}</span>
    </div>
  );
}
