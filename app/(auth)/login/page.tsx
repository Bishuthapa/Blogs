import type { Metadata } from "next";
import { localPath } from "@/lib/redirect";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ redirect?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const { redirect } = await searchParams;
  return <LoginForm redirectTo={localPath(redirect, "/blog")} />;
}
