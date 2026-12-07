import { Suspense } from "react";
import PageHero from "@/components/home/PageHero";
import AuthForm from "@/components/auth/AuthForm";
import { CONTAINER } from "@/components/home/styles";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Account"
        title="Sign in"
        copy="Access your bookings, invoices, and wedding details."
      />
      <div className={`${CONTAINER} pb-20`}>
        <Suspense fallback={<p className="text-[#8E8E93]">Loading…</p>}>
          <AuthForm mode="login" />
        </Suspense>
      </div>
    </div>
  );
}
