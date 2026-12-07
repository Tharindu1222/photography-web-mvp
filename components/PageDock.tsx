"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type DockAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
};

type Props = {
  actions: DockAction[];
  /** Show after scrolling this many pixels (default 320). */
  showAfter?: number;
  /** Hide when this element id is near the viewport bottom (e.g. end CTA). */
  hideNearId?: string;
};

/**
 * Page-local bottom dock for dense long pages.
 * Not a sitewide tab bar — use on portfolios, packages, galleries only.
 */
export default function PageDock({ actions, showAfter = 320, hideNearId }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const near = hideNearId ? document.getElementById(hideNearId) : null;

    const update = () => {
      const past = window.scrollY > showAfter;
      let blocked = false;
      if (near) {
        const rect = near.getBoundingClientRect();
        blocked = rect.top < window.innerHeight - 48;
      }
      setVisible(past && !blocked);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [showAfter, hideNearId]);

  if (!visible || actions.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Page shortcuts"
        className="pointer-events-auto mx-auto flex max-w-lg items-center justify-center gap-1 rounded-full border border-white/15 bg-black/85 p-1.5 shadow-[0_-8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
      >
        {actions.map((action) => {
          const className = action.primary
            ? "rounded-full bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-black transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            : "rounded-full px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

          if (action.href) {
            return (
              <Link key={action.label} href={action.href} className={className}>
                {action.label}
              </Link>
            );
          }
          return (
            <button key={action.label} type="button" onClick={action.onClick} className={className}>
              {action.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
