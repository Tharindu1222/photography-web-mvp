import CustomersManager from "@/components/admin/CustomersManager";

export const metadata = { title: "Customers · Admin" };

export default function AdminCustomersPage() {
  return (
    <div>
      <div className="mb-10">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Operations
        </p>
        <h1 className="mt-2 font-display text-3xl font-light">Customers</h1>
        <p className="mt-2 text-sm text-[#8E8E93]">
          Search accounts, update contact details, and review booking history.
        </p>
      </div>
      <CustomersManager />
    </div>
  );
}
