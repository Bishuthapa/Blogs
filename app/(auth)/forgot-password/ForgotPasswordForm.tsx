"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AuthPage, buttonClass, Field, FormError, getErrorMessage, linkClass } from "@/components/auth/AuthForm";
import { ForgetPasswordSchema } from "@/validators/forgotPasswordSchema";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = ForgetPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await axios.post("/api/auth/forgot-password", result.data);
      setSentTo(result.data.email);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <AuthPage
        title="Check your email"
        intro={`If ${sentTo} has an account, a reset link is on its way. It works for 1 hour. Check your spam folder too.`}
      >
        <button type="button" onClick={() => setSentTo("")} className={`text-sm ${linkClass}`}>
          Try a different email
        </button>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Reset your password" intro="Enter your account email and we will send you a reset link.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <FormError message={error} />
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <Link href="/login" className={`mt-6 inline-block text-sm ${linkClass}`}>
        Back to log in
      </Link>
    </AuthPage>
  );
}
