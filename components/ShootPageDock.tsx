"use client";

import PageDock from "@/components/PageDock";

export default function ShootPageDock({ couple }: { couple: string }) {
  return (
    <PageDock
      hideNearId="shoot-end-cta"
      showAfter={280}
      actions={[
        {
          label: "Inquire",
          href: `/contact?shoot=${encodeURIComponent(couple)}`,
          primary: true,
        },
        { label: "Portfolio", href: "/portfolio" },
        {
          label: "Top",
          onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }),
        },
      ]}
    />
  );
}
