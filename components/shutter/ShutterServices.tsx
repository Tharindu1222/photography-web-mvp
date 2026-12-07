"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/components/shutter/ShutterMotion";

export type ShutterService = {
  id: string;
  label: string;
  copy: string;
  images: string[];
};

/** Magazine-style index: numbered rows on the left, a two-image spread on the right. */
export default function ShutterServices({ items }: { items: ShutterService[] }) {
  const [active, setActive] = useState(0);
  const current = items[active];
  const panelRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const hasSwitched = useRef(false);

  // Each tab switch wipes the new photos in, one after another.
  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel || prefersReducedMotion()) return;
      if (!hasSwitched.current) {
        hasSwitched.current = true;
        return;
      }

      const photos = panel.querySelectorAll("[data-svc-photo]");
      gsap.fromTo(
        photos,
        { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08 },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1, stagger: 0.14, ease: "power4.out" }
      );
      gsap.fromTo(
        panel.querySelectorAll("[data-svc-caption]"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.25, ease: "power3.out" }
      );
    },
    { dependencies: [active], scope: panelRef }
  );

  const focusTab = useCallback(
    (index: number) => {
      const next = (index + items.length) % items.length;
      setActive(next);
      const tabs = tablistRef.current?.querySelectorAll<HTMLElement>('[role="tab"]');
      tabs?.[next]?.focus();
    },
    [items.length]
  );

  function onTabKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      focusTab(index + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      focusTab(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusTab(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusTab(items.length - 1);
    }
  }

  if (!current) return null;

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Shutter Vibes services"
          aria-orientation="vertical"
          className="divide-y divide-white/15 border-y border-white/15"
        >
          {items.map((item, i) => {
            const selected = i === active;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`svc-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`svc-panel-${item.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
                className="group flex w-full items-baseline gap-5 py-6 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EEDC]"
              >
                <span className="w-10 shrink-0 font-body text-xs tracking-[0.25em] text-white/60">
                  0{i + 1}
                </span>
                <span
                  className={`font-display text-5xl font-semibold uppercase leading-none tracking-tight transition sm:text-6xl ${
                    selected ? "text-[#F5EEDC] underline underline-offset-8" : "text-white/65 group-hover:text-white/90"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        <p data-svc-caption className="pt-6 text-base leading-7 text-white/80" aria-live="polite">
          {current.copy}
        </p>
      </div>

      <div
        ref={panelRef}
        role="tabpanel"
        id={`svc-panel-${current.id}`}
        aria-labelledby={`svc-tab-${current.id}`}
        className="grid grid-cols-5 gap-4 lg:col-span-7"
      >
        <div data-svc-photo className="relative col-span-3 aspect-[4/5] origin-center overflow-hidden">
          <Image
            src={current.images[0]}
            alt={`${current.label} example photo`}
            fill
            sizes="(max-width: 1024px) 60vw, 40vw"
            className="object-cover"
          />
        </div>
        <div className="col-span-2 flex flex-col justify-end gap-4">
          {current.images[1] && (
            <div data-svc-photo className="relative aspect-square origin-center overflow-hidden">
              <Image
                src={current.images[1]}
                alt={`${current.label} detail photo`}
                fill
                sizes="(max-width: 1024px) 40vw, 20vw"
                className="object-cover"
              />
            </div>
          )}
          <p data-svc-caption className="font-body text-[11px] uppercase tracking-[0.3em] text-white/65">
            {current.label}, {current.images.length} frames
          </p>
        </div>
      </div>
    </div>
  );
}
