import AuthShell from "@/components/auth/AuthShell";
import { getSingletonBlock } from "@/lib/data";
import { googleOAuthConfigured } from "@/lib/env";

export const metadata = { title: "Create account" };

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function RegisterPage({ searchParams }: Props) {
  const [{ image }, params] = await Promise.all([
    getSingletonBlock("login"),
    searchParams,
  ]);

  return (
    <AuthShell
      mode="register"
      backgroundImage={image}
      nextPath={params.next ?? null}
      googleOAuthEnabled={googleOAuthConfigured()}
    />
  );
}
