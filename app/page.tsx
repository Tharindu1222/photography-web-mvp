import HomeHero from "@/components/HomeHero";
import CategorySlides from "@/components/CategorySlides";
import SpotlightGrid from "@/components/SpotlightGrid";
import TestimonialsGrid from "@/components/TestimonialsGrid";
import IntroSection from "@/components/home/IntroSection";
import HomeFaq from "@/components/home/HomeFaq";
import CtaSection from "@/components/home/CtaSection";
import { getHeroSettings, getHeroSlides, getPageBlocksMany, getSpotlightData } from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [heroSlides, heroSettings, spotlight, blocks] = await Promise.all([
    getHeroSlides(),
    getHeroSettings(),
    getSpotlightData(6),
    getPageBlocksMany(["category", "testimonial", "cta"]),
  ]);

  const categories = blocks.category;
  const quotes = blocks.testimonial;
  const cta = blocks.cta[0];

  return (
    <div className="wl-home relative bg-black text-white">
      <HomeHero slides={heroSlides} tagline={heroSettings.hero_kicker} />

      <div className="relative z-10 bg-black">
        <IntroSection />
        <CategorySlides
          slides={categories.map((b) => ({
            id: b.id,
            label: b.title,
            copy: b.body,
            image: b.image,
          }))}
        />
        <SpotlightGrid items={spotlight} />
        <TestimonialsGrid
          items={quotes.map((b) => ({
            id: b.id,
            name: b.title,
            photo: b.image,
            quote: b.body,
          }))}
        />
        {cta && <CtaSection title={cta.title} copy={cta.body} image={cta.image} />}
        <HomeFaq />
      </div>
    </div>
  );
}
