"use client";

import PageDock from "@/components/PageDock";

/** Shared bottom dock for long portfolio / reviews lists. */
export default function DensePageDock({
  primaryHref = "/contact",
  primaryLabel = "Inquire",
  secondaryHref = "/packages",
  secondaryLabel = "Packages",
  hideNearId,
}: {
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  hideNearId?: string;
}) {
  return (
    <PageDock
      hideNearId={hideNearId}
      showAfter={480}
      actions={[
        { label: primaryLabel, href: primaryHref, primary: true },
        { label: secondaryLabel, href: secondaryHref },
        {
          label: "Top",
          onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }),
        },
      ]}
    />
  );
}
