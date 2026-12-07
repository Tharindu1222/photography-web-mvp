import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "Curator Panel",
};

export default async function AdminDashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Every dashboard page needs a signed-in admin. API writes are already checked separately.
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0A] text-[#F5F5F7] lg:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
