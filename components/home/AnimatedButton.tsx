import Link from "next/link";
import type { ReactNode } from "react";

export function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
};

/** Dark glass button with a colour wipe on hover. */
export default function AnimatedButton({ href, children, className = "" }: Props) {
  return (
    <Link
      href={href}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/5 bg-black/75 bg-[linear-gradient(64deg,#141414,transparent)] px-6 py-3 text-base text-white shadow-[0_2px_5px_rgba(50,50,50,0.2)] backdrop-blur-[10px] ${className}`}
    >
      <span className="relative z-[4]">{children}</span>
      <ArrowIcon className="relative z-[4] h-4 w-4" />
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 z-[3] w-0 bg-[#202622] transition-[width] duration-500 ease-out group-hover:w-full"
      />
    </Link>
  );
}
