import AuthShell from "@/components/auth/AuthShell";
import { getSingletonBlock } from "@/lib/data";
import { googleOAuthConfigured } from "@/lib/env";

export const metadata = { title: "Sign in" };

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const [{ image }, params] = await Promise.all([
    getSingletonBlock("login"),
    searchParams,
  ]);
  const isAdminNext = params.next?.startsWith("/admin") ?? false;

  return (
    <AuthShell
      mode="login"
      backgroundImage={image}
      nextPath={params.next ?? null}
      googleOAuthEnabled={!isAdminNext && googleOAuthConfigured()}
    />
  );
}
