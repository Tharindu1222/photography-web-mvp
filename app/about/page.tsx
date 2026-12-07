import Image from "next/image";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
import CountUpStat from "@/components/CountUpStat";
import AnimatedButton from "@/components/home/AnimatedButton";
import { H2, TEXT } from "@/components/home/styles";
import { getServicesData, getHeroStats, getAboutSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata = {
  title: "About Us",
};

// CountUpStat ships its own small uppercase label; render it in the site's body style here.
const statClass =
  "items-start text-left [&_p:last-child]:!text-base [&_p:last-child]:!normal-case [&_p:last-child]:!tracking-normal [&_p:last-child]:!text-white/75";

export default async function AboutPage() {
  const [services, heroStats, aboutSettings] = await Promise.all([
    getServicesData(),
    getHeroStats(),
    getAboutSettings(),
  ]);

  return (
    <div className="bg-black text-white">
      {/* Centred title hero */}
      <section className="mx-auto w-full max-w-[90rem] px-6 pb-20 pt-36 text-center lg:px-12 lg:pb-28 lg:pt-44">
        <LuxuryFadeIn>
          <p className="font-display text-xl italic text-white/75">About us</p>
        </LuxuryFadeIn>
        <SplitHeading
          as="h1"
          immediate
          className="mx-auto mt-4 max-w-4xl font-display text-[clamp(2.75rem,6vw,5.5rem)] font-normal leading-[1.05] text-white"
        >
          Crafting timeless wedding stories across Sri Lanka
        </SplitHeading>

      </section>

      {/* Story / stats / services scroll on the right while the photo stays on the left */}
      <section className="mx-auto grid w-full max-w-[90rem] gap-12 px-6 py-20 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-28">
        <div className="hidden lg:block">
          <div className="sticky top-28 aspect-[4/5] max-h-[calc(100svh-9rem)] overflow-hidden rounded-2xl border border-white/10">
            <Image
              src={aboutSettings.about_intro_image}
              alt=""
              fill
              sizes="45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </div>
        </div>

        <div className="space-y-24 lg:space-y-32">
          {/* Story */}
          <div>
            <div className="relative mb-10 aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 lg:hidden">
              <Image
                src={aboutSettings.about_intro_image}
                alt=""
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            <LuxuryFadeIn>
              <p className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.1] text-white">
                Elegance and emotion, wherever it happens.
              </p>
            </LuxuryFadeIn>
            <div className="mt-10 max-w-xl space-y-6">
              <LuxuryFadeIn>
                <p className={`${TEXT} text-white/85`}>
                  Velvet Keepsake specializes in capturing the elegance and
                  emotion of your wedding, wherever on the island it takes
                  place. From coastal forts in Galle to misty tea estates in the
                  hill country, we make your special moments unforgettable with
                  fine-art photography and a personal touch.
                </p>
              </LuxuryFadeIn>
              <LuxuryFadeIn delay={0.1}>
                <p className={`${TEXT} text-white/85`}>
                  Our approach blends documentary instinct with editorial craft —
                  natural light when it sings, sculpted shadow when it tells the
                  truth, and a quiet camera that lets emotion lead.
                </p>
              </LuxuryFadeIn>
            </div>
          </div>

          {/* Stats */}
          {heroStats.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {heroStats.map((stat, i) => (
                <LuxuryFadeIn key={stat.id} delay={i * 0.06}>
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:p-8">
                    <CountUpStat
                      value={stat.value}
                      suffix={stat.suffix}
                      label={stat.label}
                      delay={i * 0.08}
                      className={statClass}
                    />
                  </div>
                </LuxuryFadeIn>
              ))}
            </div>
          )}

          {/* Services */}
          <div>
            <SplitHeading className={H2}>What we offer</SplitHeading>

            {services.length === 0 ? (
              <div className="mt-10 max-w-xl">
                <p className={`${TEXT} text-white/85`}>
                  Our service list is being updated. Reach out and we will walk you through what we can cover for your day.
                </p>
                <div className="mt-10">
                  <AnimatedButton href="/contact">Inquire</AnimatedButton>
                </div>
              </div>
            ) : (
              <>
                <ol className="mt-10 space-y-4">
                  {services.map((s, i) => (
                    <li key={s.id}>
                      <LuxuryFadeIn delay={i * 0.05}>
                        <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-500 hover:bg-[#202622]">
                          {s.image && (
                            <div className="relative aspect-[16/9] overflow-hidden">
                              <Image
                                src={s.image}
                                alt={s.title}
                                fill
                                sizes="(max-width: 1024px) 100vw, 45vw"
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                            </div>
                          )}
                          <div className="p-8">
                            <p className="font-display text-lg italic text-white/60">
                              {String(i + 1).padStart(2, "0")}
                            </p>
                            <h2 className="mt-2 font-display text-3xl leading-tight text-white">
                              {s.title}
                            </h2>
                            <p className={`${TEXT} mt-4 text-white/85`}>{s.copy}</p>
                          </div>
                        </article>
                      </LuxuryFadeIn>
                    </li>
                  ))}
                </ol>

                <div className="mt-10">
                  <AnimatedButton href="/contact">Inquire</AnimatedButton>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
