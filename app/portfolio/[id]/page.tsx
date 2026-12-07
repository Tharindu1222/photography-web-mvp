import { notFound } from "next/navigation";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import ShootMagazineGallery from "@/components/ShootMagazineGallery";
import ShootPageDock from "@/components/ShootPageDock";
import PageHero from "@/components/home/PageHero";
import AnimatedButton from "@/components/home/AnimatedButton";
import { getSpotlightById, getShootImages } from "@/lib/data";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const shoot = await getSpotlightById(Number(id));
  return { title: shoot ? `${shoot.couple} · ${shoot.type}` : "Shoot" };
}

export default async function ShootDetailPage({ params }: Props) {
  const { id } = await params;
  const shoot = await getSpotlightById(Number(id));
  if (!shoot) notFound();

  const extraImages = await getShootImages(shoot.id);
  const gallery = [
    shoot.image,
    ...extraImages.map((i) => i.image).filter((img) => img !== shoot.image),
  ];

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow={shoot.type}
        title={shoot.couple}
        copy={shoot.location}
        image={shoot.image}
      />

      <section className="pb-20 pt-10 lg:pb-28">
        {gallery.length === 0 ? (
          <div className="mx-auto mt-10 w-full max-w-[90rem] px-6 lg:px-12">
            <p className="text-base leading-6 text-white/85">
              No photos in this shoot yet.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <AnimatedButton
                href={`/contact?shoot=${encodeURIComponent(shoot.couple)}`}
              >
                Inquire
              </AnimatedButton>
              <AnimatedButton href="/portfolio">View other shoots</AnimatedButton>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[90rem]">
            <ShootMagazineGallery images={gallery} couple={shoot.couple} />
          </div>
        )}

        {gallery.length > 0 && (
          <div
            id="shoot-end-cta"
            className="mx-auto w-full max-w-[90rem] px-6 lg:px-12"
          >
            <LuxuryFadeIn>
              <div className="mt-16 flex flex-wrap gap-4">
                <AnimatedButton
                  href={`/contact?shoot=${encodeURIComponent(shoot.couple)}`}
                >
                  Inquire
                </AnimatedButton>
                <AnimatedButton href="/portfolio">Back to portfolio</AnimatedButton>
              </div>
            </LuxuryFadeIn>
          </div>
        )}
      </section>
      {gallery.length > 2 && <ShootPageDock couple={shoot.couple} />}
    </div>
  );
}
