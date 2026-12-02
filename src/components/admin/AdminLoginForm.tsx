"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm({ dbConfigured }: { dbConfigured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to sign in.");
        setSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-navy-900/10">
      <div className="flex items-center gap-3">
        <Image
          src="/images/igdma-logo.png"
          alt="IGDMA"
          width={44}
          height={32}
          className="h-8 w-auto object-contain"
        />
        <div>
          <p className="font-heading text-lg font-bold text-navy-900">
            IGDMA<span className="text-electric-500">.</span> CMS
          </p>
          <p className="text-xs text-slate-500">Super Admin Portal</p>
        </div>
      </div>

      <h1 className="mt-6 font-heading text-2xl font-bold text-navy-900">
        Sign in to Admin Dashboard
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Enter your authorized staff credentials to manage pages, services,
        blog posts, media, and CRM inquiries.
      </p>

      {!dbConfigured ? (
        <div
          role="note"
          className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"
        >
          <strong>Database not configured:</strong> Set <code>DATABASE_URL</code>{" "}
          in <code>.env.local</code> and run migrations before signing in.
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
          >
            Email Address
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@igdma.com"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-electric-500 px-5 py-3 font-heading text-sm font-semibold text-white shadow-md shadow-electric-500/25 transition-colors hover:bg-electric-600 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-electric-500"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-4 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-slate-500 hover:text-electric-600"
        >
          &larr; Return to public website
        </Link>
      </div>
    </div>
  );
}
