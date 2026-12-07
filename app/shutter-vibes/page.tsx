import Image from "next/image";
import Link from "next/link";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
import AnimatedButton, { ArrowIcon } from "@/components/home/AnimatedButton";
import ShutterServices, { type ShutterService } from "@/components/shutter/ShutterServices";
import { ClipReveal, ParallaxMedia } from "@/components/shutter/ShutterMotion";
import { getDepositPercent } from "@/lib/bookings";
import { shutterBrand } from "@/lib/content";
import { getFeaturedShutterFrames, getShutterServices, getShutterSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata = {
  title: { absolute: "Shutter Vibes" },
  description:
    "Shutter Vibes by Pamod Chithraka: portraits, events, and brand photography. Weddings stay with Velvet Keepsake.",
};

const CREAM = "text-[#F5EEDC]";
const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/65";

// Asymmetric spans so the gallery reads like a magazine spread.
const spreadLayout = [
  { span: "lg:col-span-7", aspect: "aspect-[4/5]", offset: "" },
  { span: "lg:col-span-4 lg:col-start-9", aspect: "aspect-[3/4]", offset: "lg:mt-32" },
  { span: "lg:col-span-5", aspect: "aspect-[4/5]", offset: "" },
  { span: "lg:col-span-6 lg:col-start-7", aspect: "aspect-[16/11]", offset: "lg:mt-24" },
  { span: "lg:col-span-6", aspect: "aspect-[16/11]", offset: "" },
];

const steps = [
  { title: "Tell us the brief", copy: "Who is in front of the camera, and what the pictures are for." },
  { title: "We plan the frame", copy: "Place, time, and look. Simple, or a full set. Your call." },
  { title: "Delivered", copy: "Retouched images in an online gallery, the same week." },
];

export default async function ShutterVibesPage() {
  const [settings, serviceRows, featured, depositPercent] = await Promise.all([
    getShutterSettings(),
    getShutterServices(),
    getFeaturedShutterFrames(),
    getDepositPercent(),
  ]);
  const services: ShutterService[] = serviceRows.map((s) => ({
    id: s.slug,
    label: s.label,
    copy: s.copy,
    images: [s.image_1, s.image_2],
  }));
  const spread = featured.slice(0, spreadLayout.length).map((f, i) => ({
    id: f.id,
    title: f.title,
    image: f.image,
    ...spreadLayout[i],
  }));

  return (
    <div className="bg-black text-white">
      {/* Masthead + hero */}
      <section className="px-6 pt-32 lg:px-12 lg:pt-40">
        <div className="mx-auto max-w-[90rem]">
          <div className={`flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4 ${LABEL}`}>
            <span>Portraits / Events / Brand</span>
            <span>Colombo, Sri Lanka</span>
          </div>

          <h1
            className={`mt-10 font-display text-[clamp(3.5rem,10vw,9rem)] font-semibold uppercase leading-[0.9] tracking-tight ${CREAM}`}
          >
            {shutterBrand.name}
          </h1>
          <p className="mt-4 font-display text-[clamp(1.75rem,4vw,3.5rem)] leading-tight text-white/85">
            Every other frame.
          </p>

          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <ClipReveal className="lg:col-span-7" delay={0.2}>
              <ParallaxMedia className="aspect-[4/5]">
                <Image src={settings.shutter_hero_image} alt="Shutter Vibes featured photography" fill priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
              </ParallaxMedia>
            </ClipReveal>
            <div className="flex flex-col justify-between gap-10 lg:col-span-4 lg:col-start-9">
              <LuxuryFadeIn delay={0.1}>
                <p className="font-display text-3xl leading-tight text-white/90">
                  Portraits, events, and brand work. Weddings stay with Velvet Keepsake.
                </p>
              </LuxuryFadeIn>
              <LuxuryFadeIn delay={0.2}>
                <div className="flex flex-col items-start gap-5">
                  <AnimatedButton href="/shutter-vibes/book">Book a session</AnimatedButton>
                  <Link
                    href="/shutter-vibes/portfolio"
                    className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-sm uppercase tracking-[0.2em] transition hover:border-white"
                  >
                    See the portfolio
                    <ArrowIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/shutter-vibes/contact"
                    className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-sm uppercase tracking-[0.2em] transition hover:border-white"
                  >
                    Or send an enquiry
                    <ArrowIcon className="h-4 w-4" />
                  </Link>
                </div>
              </LuxuryFadeIn>
              <p className={LABEL}>{shutterBrand.byline}</p>
            </div>
          </div>
        </div>
      </section>

      {/* What we shoot */}
      <section id="services" className="px-6 pt-32 lg:px-12 lg:pt-44">
        <div className="mx-auto max-w-[90rem]">
          <p className={LABEL}>01 — What we shoot</p>
          <div className="mt-8">
            {services.length === 0 ? (
              <p className="max-w-md text-base leading-7 text-white/75">
                Service details are being updated. Send an enquiry and we will outline what we can shoot.
              </p>
            ) : (
              <ShutterServices items={services} />
            )}
          </div>
        </div>
      </section>

      {/* Gallery spread */}
      <section id="work" className="px-6 pt-32 lg:px-12 lg:pt-44">
        <div className="mx-auto max-w-[90rem]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className={LABEL}>02 — Selected frames</p>
            <Link href="/shutter-vibes/portfolio" className={`${LABEL} transition hover:text-white`}>
              Full portfolio &rarr;
            </Link>
          </div>
          {spread.length === 0 ? (
            <div className="mt-10 max-w-md space-y-6">
              <p className="text-base leading-7 text-white/75">
                Featured frames will appear here soon. Browse the full portfolio or start an enquiry.
              </p>
              <div className="flex flex-wrap gap-6">
                <Link
                  href="/shutter-vibes/portfolio"
                  className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-sm uppercase tracking-[0.2em] transition hover:border-white"
                >
                  Portfolio
                  <ArrowIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/shutter-vibes/contact"
                  className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-sm uppercase tracking-[0.2em] transition hover:border-white"
                >
                  Contact
                  <ArrowIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-16 lg:grid-cols-12">
              {spread.map((item, i) => (
                <li key={item.id} className={`${item.span} ${item.offset}`}>
                  <LuxuryFadeIn delay={(i % 2) * 0.08}>
                    <Link
                      href={`/shutter-vibes/portfolio?q=${encodeURIComponent(item.title)}`}
                      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EEDC]"
                    >
                      <figure>
                        <ClipReveal className={`relative ${item.aspect} overflow-hidden bg-[#141414]`}>
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover transition duration-700 ease-out group-hover:scale-105"
                          />
                        </ClipReveal>
                        <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
                          <span className={LABEL}>{String(i + 1).padStart(2, "0")}</span>
                          <span className="font-display text-2xl text-white">{item.title}</span>
                        </figcaption>
                      </figure>
                    </Link>
                  </LuxuryFadeIn>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Process: three columns with rules */}
      <section className="px-6 pt-32 lg:px-12 lg:pt-44">
        <div className="mx-auto max-w-[90rem]">
          <p className={LABEL}>03 — How a shoot works</p>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-white/20 pt-6">
                <LuxuryFadeIn delay={i * 0.08}>
                  <p className={`font-display text-7xl font-semibold leading-none ${CREAM}`}>
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-6 font-display text-3xl uppercase tracking-tight text-white">{step.title}</h3>
                  <p className="mt-3 max-w-xs text-base leading-7 text-white/75">{step.copy}</p>
                </LuxuryFadeIn>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing band */}
      <section id="enquiry" className="relative mt-32 flex min-h-[80svh] items-end overflow-hidden px-6 pb-16 pt-40 lg:px-12 lg:pb-24">
        <div className="absolute inset-0">
          <ParallaxMedia className="h-full">
            <Image
              src={settings.shutter_closing_image}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-50"
            />
          </ParallaxMedia>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
        <div className="relative mx-auto w-full max-w-[90rem]">
          <p className={LABEL}>04 — Book</p>
          <SplitHeading
            className={`mt-6 font-display text-[clamp(3.5rem,9vw,9rem)] font-semibold uppercase leading-[0.86] tracking-tight ${CREAM}`}
          >
            Book a frame.
          </SplitHeading>
          <div className="mt-10 flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-md text-base leading-7 text-white/85">
              Pick a free date on the shared calendar, choose a session package, and pay a {depositPercent}% deposit online.
            </p>
            <AnimatedButton href="/shutter-vibes/book">Book a session</AnimatedButton>
          </div>
        </div>
      </section>
    </div>
  );
}
