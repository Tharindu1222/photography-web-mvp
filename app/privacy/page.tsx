import type { Metadata } from "next";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import AnimatedButton from "@/components/home/AnimatedButton";
import PageHero from "@/components/home/PageHero";
import { TEXT } from "@/components/home/styles";
import { brand } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${brand.name} collects, uses and protects your personal information.`,
};

const sections: { heading: string; body: React.ReactNode }[] = [
  {
    heading: "Information we collect",
    body: (
      <>
        <p>
          When you submit the contact or reserve form we collect the details you
          give us: your name, email address, wedding date (optional), your
          message, and the package you were interested in, if any.
        </p>
        <p className="mt-4">
          We do not ask for payment details through this website.
        </p>
      </>
    ),
  },
  {
    heading: "How we use it",
    body: (
      <p>
        We use your details only to reply to your inquiry, discuss availability
        and quotes, and arrange your photography. We do not sell your personal
        information or use it for unrelated marketing.
      </p>
    ),
  },
  {
    heading: "Storage and retention",
    body: (
      <p>
        Inquiries are stored in our database and are visible only to authorised
        administrators of this site. We keep them for as long as needed to
        handle your request and any resulting booking, and delete them on
        request.
      </p>
    ),
  },
  {
    heading: "Third-party services",
    body: (
      <p>
        Images on this site are delivered through Cloudinary and Unsplash. These
        providers may receive standard request data (such as your IP address)
        when images load in your browser. Links to WhatsApp, Instagram and
        Facebook are governed by those services&apos; own privacy policies.
      </p>
    ),
  },
  {
    heading: "Cookies",
    body: (
      <p>
        The public website does not use advertising or tracking cookies. A
        session cookie is used only for administrator sign-in.
      </p>
    ),
  },
  {
    heading: "Your choices",
    body: (
      <p>
        You can ask us to access, correct or delete the information we hold
        about you at any time by emailing{" "}
        <a
          href={`mailto:${brand.email}`}
          className="text-white underline underline-offset-4 transition-colors hover:text-white/75"
        >
          {brand.email}
        </a>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        copy="Last updated: October 2026"
      />

      <article className="mx-auto w-full max-w-4xl px-6 py-20 lg:py-28">
        <LuxuryFadeIn>
          <p className={`${TEXT} text-white/85`}>
            {brand.name} respects your privacy. This page explains what
            information we collect through this website and how we handle it.
          </p>
        </LuxuryFadeIn>

        <div className="mt-12 space-y-4">
          {sections.map((s) => (
            <LuxuryFadeIn key={s.heading}>
              <section className="rounded-2xl border border-white/10 bg-[linear-gradient(64deg,#141414,transparent)] p-6 lg:p-8">
                <h2 className="font-display text-3xl text-white">{s.heading}</h2>
                <div className={`${TEXT} mt-4 text-white/85`}>{s.body}</div>
              </section>
            </LuxuryFadeIn>
          ))}
        </div>

        <div className="mt-12">
          <AnimatedButton href="/">Back to home</AnimatedButton>
        </div>
      </article>
    </div>
  );
}
