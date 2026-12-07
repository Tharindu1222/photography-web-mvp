"use client";

import { useEffect } from "react";
import AnimatedButton, { ArrowIcon } from "@/components/home/AnimatedButton";
import { H2, TEXT } from "@/components/home/styles";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      className="flex min-h-[80vh] items-center justify-center bg-black px-6 pb-24 pt-36 text-center text-white"
    >
      <div className="max-w-xl">
        <p className="font-display text-xl italic text-white/75">
          Something went wrong
        </p>
        <h1 className={`${H2} mt-3`}>A moment, please</h1>
        <p className={`${TEXT} mt-6 text-white/85`}>
          We hit an unexpected problem loading this page. You can try again, or
          head back to the beginning.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => retry()}
            className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/5 bg-black/75 bg-[linear-gradient(64deg,#141414,transparent)] px-6 py-3 text-base text-white shadow-[0_2px_5px_rgba(50,50,50,0.2)] backdrop-blur-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="relative z-[4]">Try again</span>
            <ArrowIcon className="relative z-[4] h-4 w-4" />
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 z-[3] w-0 bg-[#202622] transition-[width] duration-500 ease-out group-hover:w-full motion-reduce:transition-none"
            />
          </button>
          <AnimatedButton href="/">Back to home</AnimatedButton>
        </div>
      </div>
    </section>
  );
}
