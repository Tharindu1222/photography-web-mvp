import PackagesCategoryTabs from "@/components/PackagesCategoryTabs";
import DensePageDock from "@/components/DensePageDock";
import PageHero from "@/components/home/PageHero";
import { CONTAINER } from "@/components/home/styles";
import { getPackagesData } from "@/lib/data";

export const revalidate = 60;

export const metadata = {
  title: "Packages",
};

export default async function PackagesPage() {
  const packages = await getPackagesData();

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Packages"
        title="Transparent tiers"
        copy="From intimate pre-shoots to full wedding-day coverage, here is every collection we offer — clear pricing before we craft your day."
      />

      <div className={`${CONTAINER} !pt-6 lg:!pt-8`}>
        <PackagesCategoryTabs packages={packages} />
      </div>
      {packages.length > 3 && (
        <DensePageDock
          primaryHref="/book"
          primaryLabel="Book"
          secondaryHref="/portfolio"
          secondaryLabel="Portfolio"
          hideNearId="packages-end"
        />
      )}
      <div id="packages-end" className="h-px w-full" aria-hidden />
    </div>
  );
}
