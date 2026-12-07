import type { Metadata } from "next";
import AnimatedButton from "@/components/home/AnimatedButton";
import { H2, TEXT } from "@/components/home/styles";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] items-center justify-center bg-black px-6 pb-24 pt-36 text-center text-white">
      <div className="max-w-xl">
        <p className="font-display text-xl italic text-white/75">Error 404</p>
        <h1 className={`${H2} mt-3`}>This page has wandered off</h1>
        <p className={`${TEXT} mt-6 text-white/85`}>
          The page you are looking for does not exist or has moved. Let us take
          you back to the keepsakes.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <AnimatedButton href="/">Back to home</AnimatedButton>
          <AnimatedButton href="/contact">Contact us</AnimatedButton>
        </div>
      </div>
    </section>
  );
}
