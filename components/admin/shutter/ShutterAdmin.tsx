"use client";

import { KeyboardEvent, useRef, useState } from "react";
import ShutterFramesManager from "@/components/admin/shutter/ShutterFramesManager";
import ShutterPageImagesManager from "@/components/admin/shutter/ShutterPageImagesManager";
import ShutterContactManager from "@/components/admin/shutter/ShutterContactManager";
import ShutterInquiriesManager from "@/components/admin/shutter/ShutterInquiriesManager";

const TABS = [
  { id: "frames", label: "Portfolio frames" },
  { id: "images", label: "Page images" },
  { id: "contact", label: "Contact details" },
  { id: "inquiries", label: "Inquiries" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ShutterAdmin() {
  const [active, setActive] = useState<TabId>("frames");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setActive(TABS[next].id);
    refs.current[TABS[next].id]?.focus();
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">Site</p>
        <h1 className="mt-2 font-display text-3xl font-light">Shutter Vibes</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#8E8E93]">
          Everything on the Shutter Vibes pages: portfolio, photos, contact details, and inquiries.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Shutter Vibes sections"
        className="mb-8 flex gap-1 overflow-x-auto border-b border-white/10"
      >
        {TABS.map((tab, i) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`shutter-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`shutter-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-[11px] tracking-[0.15em] uppercase transition ${
                selected
                  ? "border-[#E5A93C] text-[#E5A93C]"
                  : "border-transparent text-[#8E8E93] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {TABS.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`shutter-panel-${tab.id}`}
          aria-labelledby={`shutter-tab-${tab.id}`}
          hidden={tab.id !== active}
          tabIndex={0}
        >
          {tab.id === active && (
            <>
              {tab.id === "frames" && <ShutterFramesManager />}
              {tab.id === "images" && <ShutterPageImagesManager />}
              {tab.id === "contact" && <ShutterContactManager />}
              {tab.id === "inquiries" && <ShutterInquiriesManager />}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
