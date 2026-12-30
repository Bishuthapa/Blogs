import type { Metadata } from "next";
import VerifyEmail from "./VerifyEmail";

export const metadata: Metadata = { title: "Verify your email", referrer: "no-referrer" };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const { token } = await searchParams;
  return <VerifyEmail token={typeof token === "string" ? token : ""} />;
}
