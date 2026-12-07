import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "@/components/home/AnimatedButton";

type Props = {
  /** Omit to render a purely visual button (when a parent already links). */
  href?: string;
  children?: ReactNode;
  className?: string;
  tabIndex?: number;
};

/** "Read More..." style button: square arrow tile + label, colour wipe on hover. */
export default function CircleButton({
  href,
  children = "Read More...",
  className = "",
  tabIndex,
}: Props) {
  const cls = `group/btn relative inline-flex h-10 items-center gap-4 overflow-hidden rounded-lg pr-7 text-base text-white ${className}`;

  const inner = (
    <>
      <span className="relative z-[1] flex h-full w-10 items-center justify-center rounded-lg bg-[#202622]">
        <ArrowIcon className="h-4 w-4" />
      </span>
      <span className="relative z-[1]">{children}</span>
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 z-0 w-0 rounded-lg bg-[#202622] transition-[width] duration-500 ease-out group-hover/btn:w-full group-hover/card:w-full"
      />
    </>
  );

  return href ? (
    <Link href={href} tabIndex={tabIndex} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
