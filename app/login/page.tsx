import AuthShell from "@/components/auth/AuthShell";
import { getSingletonBlock } from "@/lib/data";

export const metadata = { title: "Sign in" };

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const [{ image }, params] = await Promise.all([
    getSingletonBlock("login"),
    searchParams,
  ]);

  return (
    <AuthShell
      mode="login"
      backgroundImage={image}
      nextPath={params.next ?? null}
    />
  );
}
