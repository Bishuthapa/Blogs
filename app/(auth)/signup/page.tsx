import type { Metadata } from "next";
import SignupForm from "./SignupForm";

export const metadata: Metadata = { title: "Create an account" };

export default function Page() {
  return <SignupForm />;
}
