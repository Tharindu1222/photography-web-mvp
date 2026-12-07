import Image from "next/image";
import Link from "next/link";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
import InquiryForm from "@/components/InquiryForm";
import PageHero from "@/components/home/PageHero";
import SocialLinks from "@/components/home/SocialLinks";
import AnimatedButton from "@/components/home/AnimatedButton";
import { CONTAINER, H2, TEXT } from "@/components/home/styles";
import { brand } from "@/lib/content";
import { getPageBlocks, getSingletonBlock } from "@/lib/data";

export const metadata = {
  title: "Contact",
};

const SEE_OUR_WORK_LIMIT = 3;

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  className: "h-5 w-5",
  "aria-hidden": true,
} as const;

function PhoneIcon() {
  return (
    <svg {...iconProps}>
      <path
        d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" strokeLinejoin="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

const cardClass =
  "group flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-500 hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const staticCardClass =
  "flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5";

const iconWrapClass =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-white";

const steps = [
  {
    title: "Send your details",
    copy: "Tell us your date, your city and what you have in mind using the form.",
  },
  {
    title: "We get back to you",
    copy: "Our team reaches out within a day or two to discuss packages, availability, and your vision.",
  },
  {
    title: "We tailor your day",
    copy: "We guide package selection and tailor the services to your vision, wherever in Sri Lanka you celebrate.",
  },
];

export default async function ContactPage() {
  const tel = brand.phone.replace(/\s/g, "");
  const [hero, categories] = await Promise.all([
    getSingletonBlock("contact_hero"),
    getPageBlocks("category"),
  ]);

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        copy={hero.body}
        image={hero.image}
      />

      {/* Contact details + form */}
      <section className={CONTAINER}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <LuxuryFadeIn>
            <div className="lg:sticky lg:top-28">
              <SplitHeading className={H2}>Talk to us</SplitHeading>
              <p className={`${TEXT} mt-5 max-w-md text-white/85`}>
                Call, write or message us, or send the form and we will get back to you.
              </p>

              <ul className="mt-10 space-y-4">
                <li>
                  <a href={`tel:${tel}`} className={cardClass}>
                    <span className={iconWrapClass}>
                      <PhoneIcon />
                    </span>
                    <span>
                      <span className="block font-display text-lg italic text-white/75">
                        Call us
                      </span>
                      <span className="block text-lg text-white">{brand.phone}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${brand.email}`} className={cardClass}>
                    <span className={iconWrapClass}>
                      <MailIcon />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg italic text-white/75">
                        Email us
                      </span>
                      <span className="block break-words text-lg text-white">{brand.email}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <div className={staticCardClass}>
                    <span className={iconWrapClass}>
                      <PinIcon />
                    </span>
                    <span>
                      <span className="block font-display text-lg italic text-white/75">
                        Based in
                      </span>
                      <span className="block text-lg text-white">{brand.address}</span>
                    </span>
                  </div>
                </li>
              </ul>

              <div className="mt-10">
                <p className="mb-4 font-display text-lg italic text-white/75">Follow along</p>
                <SocialLinks />
              </div>
            </div>
          </LuxuryFadeIn>

          <LuxuryFadeIn delay={0.1}>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:p-10">
              <InquiryForm submitLabel="Get in touch" />
            </div>
          </LuxuryFadeIn>
        </div>
      </section>

      {/* How it works */}
      <section className={`${CONTAINER} pt-0 lg:pt-0`}>
        <SplitHeading className={`${H2} text-center`}>What happens next</SplitHeading>
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <LuxuryFadeIn delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-8">
                  <p className="font-display text-6xl leading-none text-white/30">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-6 font-display text-3xl text-white">{step.title}</h3>
                  <p className={`${TEXT} mt-4 text-white/85`}>{step.copy}</p>
                </div>
              </LuxuryFadeIn>
            </li>
          ))}
        </ol>
      </section>

      {/* See our work */}
      <section className={`${CONTAINER} pt-0 lg:pt-0`}>
        <div className="text-center">
          <SplitHeading className={H2}>See our work</SplitHeading>
          <p className={`${TEXT} mx-auto mt-5 max-w-xl text-white/85`}>
            Let us take you through some of our exclusive pieces of work.
          </p>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {categories.slice(0, SEE_OUR_WORK_LIMIT).map((slide, i) => (
            <li key={slide.id}>
              <LuxuryFadeIn delay={i * 0.08}>
                <Link
                  href="/portfolio"
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="scale-105 object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
                  <p className="absolute bottom-0 left-0 right-0 p-6 font-display text-3xl text-white">
                    {slide.title}
                  </p>
                </Link>
              </LuxuryFadeIn>
            </li>
          ))}
        </ul>

        <div className="mt-14 flex justify-center">
          <AnimatedButton href="/portfolio">View Portfolio</AnimatedButton>
        </div>
      </section>
    </div>
  );
}
