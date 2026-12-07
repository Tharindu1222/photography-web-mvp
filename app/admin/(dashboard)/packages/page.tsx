import PackagesManager from "@/components/admin/PackagesManager";
import PackageAddonsManager from "@/components/admin/PackageAddonsManager";

export const metadata = {
  title: "Packages · Curator Panel",
};

export default function AdminPackagesPage() {
  return (
    <>
      <PackagesManager />
      <PackageAddonsManager />
    </>
  );
}
