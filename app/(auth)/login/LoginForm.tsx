"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AuthPage, buttonClass, Field, FormError, getErrorMessage, linkClass } from "@/components/auth/AuthForm";
import { LoginSchema } from "@/validators/loginSchema";

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = LoginSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await axios.post("/api/auth/login", result.data);
      // Full page load, so the header and every page see the new login.
      window.location.assign(redirectTo);
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <AuthPage title="Log in">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <FormError message={error} />
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm">
        <Link href="/forgot-password" className={linkClass}>
          Forgot password?
        </Link>
        <Link href="/signup" className={linkClass}>
          Create an account
        </Link>
      </div>
    </AuthPage>
  );
}
