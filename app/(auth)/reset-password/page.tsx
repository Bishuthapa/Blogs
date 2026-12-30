import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/AuthForm";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password",
  // The address contains the reset token; do not pass it to other sites.
  referrer: "no-referrer",
};

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const { token } = await searchParams;
  if (typeof token === "string" && token) return <ResetPasswordForm token={token} />;

  return (
    <AuthPage title="This link does not work" intro="The reset link is incomplete. Request a new one and open it from your email.">
      <Link href="/forgot-password" className="font-medium text-accent underline-offset-4 hover:underline">
        Request a new link
      </Link>
    </AuthPage>
  );
}
