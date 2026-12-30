"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AuthPage, buttonClass, Field, FormError, getErrorMessage, linkClass } from "@/components/auth/AuthForm";
import { ResetPasswordSchema } from "@/validators/forgotPasswordSchema";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ password?: string[]; confirmPassword?: string[] }>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = ResetPasswordSchema.safeParse({ token, password, confirmPassword });
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await axios.post("/api/auth/reset-password", result.data);
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthPage title="Password changed" intro="You can now log in with your new password.">
        <Link href="/login" className={buttonClass}>
          Log in
        </Link>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Choose a new password">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.[0]}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.[0]}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <FormError message={error} />
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Saving…" : "Change password"}
        </button>
      </form>
      <Link href="/forgot-password" className={`mt-6 inline-block text-sm ${linkClass}`}>
        Request a new link
      </Link>
    </AuthPage>
  );
}
