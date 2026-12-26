'use client';

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { TbArrowUpRight } from "react-icons/tb";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

const labelCls =
  "block text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-2";
const inputCls =
  "input-field w-full rounded-[14px] border border-[var(--border)] bg-[var(--surface)]/50 px-4 py-3 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/50 hover:border-[var(--foreground)]/35";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const initialError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "unauthorized"
      ? "This account is not authorized to access the admin dashboard."
      : initialError === "unconfigured"
      ? "Supabase environment variables are not configured."
      : null
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
      if (adminError || !isAdmin) {
        await supabase.auth.signOut();
        setError("This account is not authorized to access the admin dashboard.");
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col justify-between px-6 py-10">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link href="/" className="font-editorial text-xl tracking-[-0.02em] hover:opacity-75 transition-opacity">
          T. Joyeux Clement
        </Link>
        <Link href="/" className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] hover:text-[var(--foreground)]">
          ← Portfolio
        </Link>
      </div>

      <main id="main" className="max-w-md w-full mx-auto my-auto py-12">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
          Private workspace
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.02]">
          Admin <em className="italic">sign in.</em>
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
          Authorized administrators only. Public registration is disabled.
        </p>

        <form onSubmit={onSubmit} noValidate className="mt-10 space-y-7">
          <div>
            <label htmlFor="admin-email" className={labelCls}>Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domain.com"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className={labelCls}>Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputCls}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-interactive btn-primary w-full min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-60"
          >
            <span>{loading ? "Signing in…" : "Sign in"}</span>
            {!loading && <TbArrowUpRight className="btn-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </form>
      </main>

      <p className="max-w-md w-full mx-auto text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--muted)]">
        Protected by Supabase Auth &amp; Row Level Security
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
      <LoginForm />
    </Suspense>
  );
}
