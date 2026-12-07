import { Suspense } from "react";
import PageHero from "@/components/home/PageHero";
import AuthForm from "@/components/auth/AuthForm";
import { CONTAINER } from "@/components/home/styles";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Account"
        title="Create account"
        copy="Register to check availability, customize a package, and pay your deposit online."
      />
      <div className={`${CONTAINER} pb-20`}>
        <Suspense fallback={<p className="text-[#8E8E93]">Loading…</p>}>
          <AuthForm mode="register" />
        </Suspense>
      </div>
    </div>
  );
}
