"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthShell from "@/components/auth/AuthShell";
import Button from "@/components/ui/Button";
import GoogleIcon from "@/components/ui/GoogleIcon";
import Input from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { email?: string; password?: string };

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const set =
    (field: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!EMAIL_RE.test(values.email)) next.email = "Enter a valid email address.";
    if (values.password.length < 8) next.password = "Password must be at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    toast("Welcome back — you're signed in.");
    setTimeout(() => router.push("/"), 700);
  };

  return (
    <AuthShell>
      <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-muted">
        Log in to your BlackLine Matrix account.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
        <Input
          label="Email"
          id="login-email"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
        />
        <Input
          label="Password"
          id="login-password"
          type="password"
          placeholder="Your password"
          value={values.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete="current-password"
        />
        <Button type="submit" size="lg" disabled={submitting} className="mt-1">
          {submitting ? "Signing in…" : "Log in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden>
        <span className="h-px grow bg-line" />
        <span className="text-xs text-muted">or</span>
        <span className="h-px grow bg-line" />
      </div>

      <Button
        variant="ghost"
        size="lg"
        className="w-full"
        onClick={() => toast("Google sign-in is a demo — nothing was sent.")}
      >
        <GoogleIcon className="size-4" />
        Continue with Google
      </Button>

      <p className="mt-8 text-center text-sm text-muted">
        New to BlackLine Matrix?{" "}
        <Link href="/register" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
