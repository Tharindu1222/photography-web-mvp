"use client";

import { useState } from "react";
import { CONTAINER, H2 } from "@/components/home/styles";
import { faqs } from "@/lib/content";

export default function HomeFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className={CONTAINER} aria-labelledby="faq-heading">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <h2 id="faq-heading" className={H2}>
          Frequently Asked Questions
        </h2>

        <div className="divide-y divide-white/15 border-y border-white/15">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    id={`home-faq-trigger-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`home-faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg text-white"
                  >
                    <span>{item.q}</span>
                    <span
                      aria-hidden
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#202622] transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={`home-faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`home-faq-trigger-${i}`}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-500 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 text-base leading-6 text-white/80">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
