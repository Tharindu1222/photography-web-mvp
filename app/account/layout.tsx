import AccountNav from "@/components/account/AccountNav";
import { CONTAINER } from "@/components/home/styles";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-black text-white min-h-screen">
      <div className={`${CONTAINER} py-12`}>
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Client
        </p>
        <h1 className="mt-2 font-display text-3xl font-light">Dashboard</h1>
        <div className="mt-8">
          <AccountNav />
          {children}
        </div>
      </div>
    </div>
  );
}
