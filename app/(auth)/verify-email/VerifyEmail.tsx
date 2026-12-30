"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AuthPage, buttonClass } from "@/components/auth/AuthForm";

const TEXT = {
  checking: { title: "Verifying your email…", intro: undefined },
  verified: { title: "Email verified", intro: "Thanks. Your email address is confirmed." },
  failed: { title: "This link does not work", intro: "It may have expired or already been used. You can still log in." },
};

export default function VerifyEmail({ token }: { token: string }) {
  const [status, setStatus] = useState<keyof typeof TEXT>(token ? "checking" : "failed");
  // The token works once, so never send it twice.
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    axios
      .post("/api/auth/verify-email", { token })
      .then(() => setStatus("verified"))
      .catch(() => setStatus("failed"));
  }, [token]);

  return (
    <AuthPage {...TEXT[status]}>
      {status !== "checking" && (
        <Link href="/login" className={buttonClass}>
          Continue
        </Link>
      )}
    </AuthPage>
  );
}
