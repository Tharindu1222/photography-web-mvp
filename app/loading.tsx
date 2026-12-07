import Link from "next/link";

export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex min-h-[80vh] flex-col items-center justify-center bg-black px-6 text-center text-white"
    >
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border border-white/20 border-t-white motion-reduce:animate-none"
      />
      <p className="mt-6 font-display text-3xl text-white">Loading</p>
      <p className="mt-2 font-display text-xl italic text-white/75">
        Preparing your keepsakes…
      </p>
      <Link
        href="/"
        className="mt-8 text-base text-white/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Back to home
      </Link>
    </section>
  );
}
