import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import DensePageDock from "@/components/DensePageDock";
import PageHero from "@/components/home/PageHero";
import { CONTAINER } from "@/components/home/styles";
import { getSpotlightData } from "@/lib/data";
import Image from "next/image";
import Link from "next/link";

export const revalidate = 60;

export const metadata = {
  title: "Portfolio",
};

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4 shrink-0"
      aria-hidden
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export default async function PortfolioPage() {
  const spotlight = await getSpotlightData();

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Portfolio"
        title="Our spotlight"
        copy="Exclusive pieces of work — click a shoot to see every photo."
        image={spotlight[0]?.image}
      />

      <section className={CONTAINER}>
        {spotlight.length === 0 ? (
          <div className="rounded-2xl border border-white/15 px-6 py-16 text-center">
            <p className="font-display text-3xl text-white">No shoots yet</p>
            <p className="mx-auto mt-3 max-w-md text-base text-white/75">
              New work is on the way. Browse packages or inquire about a date.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/packages"
                className="inline-flex items-center rounded-lg border border-white/20 px-6 py-3 text-base text-white transition hover:bg-[#202622]"
              >
                View packages
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center rounded-lg border border-white/20 px-6 py-3 text-base text-white transition hover:bg-[#202622]"
              >
                Inquire
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:gap-x-16">
            {spotlight.map((item, i) => (
              <LuxuryFadeIn key={item.id} delay={(i % 2) * 0.08}>
                <Link
                  href={`/portfolio/${item.id}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Image
                    src={item.image}
                    alt={item.couple}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="scale-105 object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-[13px] text-white backdrop-blur-sm">
                    <PinIcon />
                    {item.location}
                  </div>

                  <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center rounded-full border border-white text-xl text-white transition duration-500 group-hover:bg-[#202622]">
                    <span aria-hidden>↗</span>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="font-display text-base italic lowercase text-white/75">
                      {item.type}
                    </p>
                    <h2 className="mt-1 font-display text-3xl text-white">{item.couple}</h2>
                  </div>
                </Link>
              </LuxuryFadeIn>
            ))}
          </div>
        )}
      </section>
      {spotlight.length > 4 && (
        <DensePageDock hideNearId="portfolio-end" />
      )}
      <div id="portfolio-end" className="h-px w-full" aria-hidden />
    </div>
  );
}
