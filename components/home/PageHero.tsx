import Image from "next/image";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";

type Props = {
  /** Small italic line above the title. */
  eyebrow?: string;
  title: string;
  copy?: string;
  /** Optional background photo (kept dark so the title stays readable). */
  image?: string;
};

/**
 * Shared hero for every inner page: black stage, display title, optional photo.
 * Leaves room for the fixed site header.
 */
export default function PageHero({ eyebrow, title, copy, image }: Props) {
  return (
    <section
      className={`relative isolate flex items-end overflow-hidden bg-black ${
        image ? "min-h-[60vh]" : "min-h-[44vh]"
      }`}
    >
      {image && (
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/40" />

      <div className="relative z-10 mx-auto w-full max-w-[90rem] px-6 pb-14 pt-36 lg:px-12 lg:pb-20">
        {eyebrow && (
          <LuxuryFadeIn>
            <p className="font-display text-xl italic text-white/75">{eyebrow}</p>
          </LuxuryFadeIn>
        )}
        <SplitHeading
          as="h1"
          immediate
          className="mt-3 max-w-4xl font-display text-[clamp(2.75rem,6vw,5rem)] font-normal leading-[1.05] text-white"
        >
          {title}
        </SplitHeading>
        {copy && (
          <LuxuryFadeIn delay={0.15}>
            <p className="mt-6 max-w-xl text-base leading-6 text-white/85">{copy}</p>
          </LuxuryFadeIn>
        )}
      </div>
    </section>
  );
}
