"use client";

type Props = { onEnter: () => void };

/**
 * Hero typography. Elements start hidden (`invisible`) and are revealed by the entrance
 * timeline; data attributes are the animation hooks.
 */
export default function HeroCopy({ onEnter }: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/45 lg:bg-gradient-to-r lg:from-black/45 lg:via-black/5 lg:to-transparent"
      />

      <div
        data-hero-copy
        className="relative mx-auto flex h-full w-full max-w-[90rem] flex-col justify-between px-6 pb-32 pt-28 sm:px-10 lg:justify-center lg:px-12 lg:py-0"
      >
        <div>
          <p
            data-hero-fade
            className="invisible text-[0.68rem] font-medium uppercase tracking-[0.42em] text-[#fbf3ea]/80 sm:text-xs"
          >
            An immersive experience
          </p>
          <h1 className="mt-5 font-display text-[clamp(3.6rem,15vw,6rem)] font-light leading-[0.88] tracking-[-0.01em] text-[#fbf3ea] sm:text-[clamp(4.5rem,10vw,7rem)] lg:text-[clamp(5rem,8.4vw,9.5rem)]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-word className="invisible inline-block">
                Beyond
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-word className="invisible inline-block italic">
                Reality.
              </span>
            </span>
          </h1>
        </div>

        <div className="lg:mt-10">
          <p
            data-hero-fade
            className="invisible max-w-[17rem] font-display text-[clamp(1.2rem,1.7vw,1.6rem)] italic leading-snug text-[#fbf3ea]/85"
          >
            Step into a world beyond imagination.
          </p>
          <button
            data-hero-fade
            type="button"
            onClick={onEnter}
            className="group pointer-events-auto invisible mt-7 inline-flex items-center gap-4 rounded-full border border-white/25 bg-white/[0.08] py-2 pl-7 pr-2 text-sm tracking-[0.08em] text-[#fbf3ea] shadow-[0_10px_40px_-12px_rgba(30,10,60,0.6)] backdrop-blur-md transition-colors duration-500 hover:border-white/40 hover:bg-white/[0.16] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbf3ea]"
          >
            Enter the World
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fbf3ea] text-[#2a1838] transition-transform duration-500 group-hover:translate-x-0.5">
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div data-hero-indicator className="absolute inset-x-0 bottom-7 flex justify-center">
        <div
          data-hero-fade
          className="invisible flex flex-col items-center gap-3 text-[0.65rem] uppercase tracking-[0.35em] text-[#fbf3ea]/75"
        >
          <span>Scroll to Discover</span>
          <span className="relative block h-10 w-px overflow-hidden bg-white/20">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-[#fbf3ea] [animation:beyond-scroll-line_2.2s_ease-in-out_infinite]" />
          </span>
        </div>
      </div>
    </div>
  );
}
