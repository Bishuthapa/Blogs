"use client";

import { useId } from "react";
import axios from "axios";

/** Page frame shared by every account page. */
export function AuthPage({ title, intro, children }: { title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-sm px-4 pb-24 pt-14 sm:pt-20">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {intro && <p className="mt-3 break-words leading-relaxed text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </main>
  );
}

type FieldProps = React.ComponentProps<"input"> & { label: string; hint?: string; error?: string };

export function Field({ label, hint, error, ...input }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        {...input}
        id={id}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`w-full rounded-lg border bg-transparent px-3.5 py-2.5 outline-none focus:border-foreground ${error ? "border-danger" : "border-muted/60"}`}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-sm text-danger empty:hidden">
      {message}
    </p>
  );
}

export const buttonClass =
  "block w-full rounded-full bg-foreground px-5 py-2.5 text-center font-medium text-background hover:opacity-85 disabled:opacity-50";

export const linkClass = "font-medium text-accent underline-offset-4 hover:underline";

export function getErrorMessage(err: unknown): string {
  const message = axios.isAxiosError(err) ? err.response?.data?.message : null;
  return typeof message === "string" ? message : "Something went wrong. Check your connection and try again.";
}
