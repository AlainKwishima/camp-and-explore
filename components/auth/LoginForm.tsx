"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isAdminHost } from "@/lib/admin/hosts";

interface LoginFormProps {
  configured: boolean;
  errorCode?: string;
  nextPath?: string;
}

export function LoginForm({ configured, errorCode, nextPath }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (errorCode !== "unauthorized" || !configured) return;
    createClient().auth.signOut().catch(() => undefined);
    setMessage("This account does not have access to the admin panel.");
  }, [configured, errorCode]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!configured) return;

    setLoading(true);
    setMessage("");
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) {
      setMessage("Sign-in failed. Check your email and password, then try again.");
      setLoading(false);
      return;
    }

    const isAdminDomainRoot = isAdminHost(window.location.hostname) && nextPath === "/";
    const destination = isAdminDomainRoot ? "/" : nextPath?.startsWith("/admin") ? nextPath : "/admin";
    router.replace(destination);
    router.refresh();
  };

  return (
    <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-8 text-center">
        <Image
          src="/images/logo.jpg"
          alt="Camp & Explore Kigali"
          width={96}
          height={96}
          priority
          className="mx-auto mb-5 h-24 w-24 object-contain"
        />
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800">Camp & Explore Kigali</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">Admin sign in</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-neutral-600">Sign in with an authorized team account to manage the admin panel.</p>
      </div>

      {!configured ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          Supabase Auth is not configured yet. Add the project URL, publishable key, and authorized admin email list to the environment before signing in.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-neutral-800">Email address</label>
            <input
              id="admin-email"
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-neutral-800">Password</label>
            <div className="relative">
              <input
                id="admin-password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 pr-11 text-sm text-neutral-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-neutral-500 hover:text-neutral-900"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{loading ? "Signing in…" : "Sign in"}</span>
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
          {errorCode === "setup" && <p role="alert" className="text-sm text-red-700">Add Supabase project settings before signing in.</p>}
        </form>
      )}

      <p className="mt-7 border-t border-neutral-100 pt-5 text-center text-xs leading-5 text-neutral-500">
        Access is limited to email addresses configured for the admin team.
      </p>
    </section>
  );
}
