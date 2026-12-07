import Link from "next/link";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
import ShutterInquiryForm from "@/components/shutter/ShutterInquiryForm";
import { shutterBrand } from "@/lib/content";
import { getShutterSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata = {
  title: { absolute: "Shutter Vibes Contact" },
  description:
    "Enquire about portraits, events, or brand photography with Shutter Vibes. Weddings are handled by Velvet Keepsake.",
};

const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/55";

const lineClass = "group flex flex-col gap-2 py-6 transition sm:flex-row sm:items-baseline sm:justify-between sm:gap-8";

export default async function ShutterContactPage() {
  const contact = await getShutterSettings();
  const tel = contact.shutter_phone.replace(/\s/g, "");

  return (
    <div className="bg-black px-6 pb-24 pt-32 text-white lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-[90rem]">
        <div className={`flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4 ${LABEL}`}>
          <span>{shutterBrand.name}</span>
          <span>Contact</span>
          <span>{shutterBrand.byline}</span>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <SplitHeading
            as="h1"
            immediate
            className="font-display text-[clamp(4.5rem,12vw,11rem)] font-semibold uppercase leading-[0.84] tracking-tight text-[#F5EEDC] lg:col-span-8"
          >
            Say hello.
          </SplitHeading>
          <p className="text-base leading-7 text-white/80 lg:col-span-3 lg:col-start-10">
            Tell us what you need photographed. We reply within a day or two.
          </p>
        </div>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <LuxuryFadeIn className="lg:col-span-5">
            <ul className="divide-y divide-white/15 border-y border-white/15">
              <li>
                <a href={`tel:${tel}`} className={lineClass}>
                  <span className={LABEL}>Call</span>
                  <span className="font-display text-3xl text-white transition group-hover:text-[#F5EEDC]">
                    {contact.shutter_phone}
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.shutter_email}`} className={lineClass}>
                  <span className={LABEL}>Email</span>
                  <span className="break-all font-display text-2xl text-white transition group-hover:text-[#F5EEDC]">
                    {contact.shutter_email}
                  </span>
                </a>
              </li>
              <li className={lineClass}>
                <span className={LABEL}>Studio</span>
                <span className="font-display text-3xl text-white">{contact.shutter_address}</span>
              </li>
            </ul>

            <p className="mt-10 text-base leading-7 text-white/80">
              Planning a wedding? Weddings are handled by{" "}
              <Link href="/contact" className="underline underline-offset-4 transition hover:text-white">
                Velvet Keepsake
              </Link>
              .
            </p>
          </LuxuryFadeIn>

          <LuxuryFadeIn delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <p className={LABEL}>Enquiry</p>
            <div className="mt-8">
              <ShutterInquiryForm />
            </div>
          </LuxuryFadeIn>
        </div>
      </div>
    </div>
  );
}
