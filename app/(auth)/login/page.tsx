import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ redirect?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const { redirect } = await searchParams;
  // Only follow paths on this site.
  const isLocalPath = typeof redirect === "string" && /^\/(?![\/\\])/.test(redirect);
  return <LoginForm redirectTo={isLocalPath ? redirect : "/blog"} />;
}
