"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";

type FieldDef = { name: string; label: string; type: string; autoComplete: string; required?: boolean };

const loginFields: FieldDef[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password", required: true },
];

const registerFields: FieldDef[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "nim", label: "Student ID (optional)", type: "text", autoComplete: "off" },
  { name: "phone", label: "WhatsApp number (optional)", type: "tel", autoComplete: "tel" },
  { name: "password", label: "Password (at least 8 characters)", type: "password", autoComplete: "new-password", required: true },
  { name: "password_confirmation", label: "Confirm password", type: "password", autoComplete: "new-password", required: true },
];

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await api(`/auth/${mode}`, { method: "POST", json: Object.fromEntries(new FormData(event.currentTarget)) });
      window.location.href = "/dashboard";
    } catch (error) {
      const e = error as ApiError;
      setErrors(e.fields ?? {});
      if (!Object.keys(e.fields ?? {}).length) setMessage(e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-4xl sm:text-5xl">{isLogin ? "Log in" : "Create account"}</h1>
      <p className="mt-4 text-lg">{isLogin ? "Log in to report items and file claims." : "Sign up to report items and file claims."}</p>
      <form method="post" onSubmit={submit} className="panel mt-8 space-y-5 p-6 sm:p-8">
        {(isLogin ? loginFields : registerFields).map((field) => (
          <Field key={field.name} id={field.name} label={field.label} error={errors[field.name]}>
            <Input id={field.name} name={field.name} type={field.type} autoComplete={field.autoComplete} required={field.required} aria-invalid={!!errors[field.name]} />
          </Field>
        ))}
        {message && <p role="alert" className="text-sm font-medium text-destructive">{message}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </Button>
      </form>
      <p className="mt-6">
        {isLogin ? "No account yet? " : "Already have an account? "}
        <Link href={isLogin ? "/register" : "/login"} className="font-semibold text-brand underline-offset-4 hover:underline">
          {isLogin ? "Create account" : "Log in"}
        </Link>
      </p>
    </>
  );
}
