import SplitHeading from "@/components/SplitHeading";
import ShutterPortfolio, { type ShutterFrame } from "@/components/shutter/ShutterPortfolio";
import { shutterBrand } from "@/lib/content";
import { getShutterFrames } from "@/lib/data";

export const revalidate = 60;

export const metadata = {
  title: { absolute: "Shutter Vibes Portfolio" },
  description:
    "Portraits, events, and brand frames from Shutter Vibes by Pamod Chithraka. Filter by category or search by keyword.",
};

const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/55";

export default async function ShutterPortfolioPage() {
  const rows = await getShutterFrames();
  const frames: ShutterFrame[] = rows.map((f) => ({
    id: String(f.id),
    title: f.title,
    category: f.category,
    image: f.image,
  }));

  return (
    <div className="bg-black px-6 pb-24 pt-32 text-white lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-[90rem]">
        <div className={`flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4 ${LABEL}`}>
          <span>{shutterBrand.name}</span>
          <span>Portfolio</span>
          <span>{shutterBrand.byline}</span>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <SplitHeading
            as="h1"
            immediate
            className="font-display text-[clamp(4.5rem,12vw,11rem)] font-semibold uppercase leading-[0.84] tracking-tight text-[#F5EEDC] lg:col-span-8"
          >
            Portfolio
          </SplitHeading>
          <p className="text-base leading-7 text-white/80 lg:col-span-3 lg:col-start-10">
            Portraits, events, and brand frames. Filter by category or search by keyword.
          </p>
        </div>

        <div className="mt-16">
          <ShutterPortfolio frames={frames} />
        </div>
      </div>
    </div>
  );
}
