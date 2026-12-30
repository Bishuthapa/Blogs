"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AuthPage, buttonClass, Field, FormError, getErrorMessage, linkClass } from "@/components/auth/AuthForm";
import { SignupSchema } from "@/validators/signupSchema";

type Values = { username: string; email: string; password: string; confirmPassword: string };

export default function SignupForm() {
  const [data, setData] = useState<Values>({ username: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string[]>>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<{ email: string; emailSent: boolean } | null>(null);

  const field = (name: keyof Values) => ({
    name,
    value: data[name],
    error: errors[name]?.[0],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setData({ ...data, [name]: e.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = SignupSchema.safeParse(data);
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("/api/auth/signup", result.data);
      setCreated({ email: result.data.email, emailSent: res.data.emailSent });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    return (
      <AuthPage
        title="Account created"
        intro={
          created.emailSent
            ? `We sent a link to ${created.email}. Open it within 1 hour to verify your email.`
            : "Your account is ready, but we could not send the verification email. You can still log in."
        }
      >
        <Link href="/login" className={buttonClass}>
          Log in
        </Link>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Create an account">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Username" autoComplete="username" hint="Shown on your posts." {...field("username")} />
        <Field label="Email" type="email" autoComplete="email" {...field("email")} />
        <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." {...field("password")} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...field("confirmPassword")} />
        <FormError message={error} />
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className={linkClass}>
          Log in
        </Link>
      </p>
    </AuthPage>
  );
}
