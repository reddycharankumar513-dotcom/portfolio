"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { AlertTriangle, Lock, LogIn, ShieldCheck } from "lucide-react";
import { getClientAuth, hasClientFirebaseConfig } from "@/lib/firebase-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const firebaseReady = hasClientFirebaseConfig();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function exchangeTokenAndRedirect(idToken: string) {
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      throw new Error(json.error ?? "Server rejected admin session.");
    }
    router.push("/admin/dashboard");
    router.refresh();
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const auth = getClientAuth();
    if (!auth) {
      setError("Firebase Client SDK environment variables are not configured.");
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const token = await cred.user.getIdToken();
      await exchangeTokenAndRedirect(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    const auth = getClientAuth();
    if (!auth) {
      setError("Firebase Client SDK environment variables are not configured.");
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const token = await cred.user.getIdToken();
      await exchangeTokenAndRedirect(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="px-4 py-16 sm:px-6 flex items-center justify-center min-h-[75vh]">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 sm:p-8 space-y-6 border border-cyan-400/30">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/15 border border-cyan-400/40 text-[#00F5FF]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">Portfolio Admin Login</h1>
            <p className="text-xs text-slate-400">
              Protected by Firebase Authentication &amp; server-side allowlist verification
            </p>
          </div>
        </div>

        {!firebaseReady ? (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-2">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Firebase Auth is not yet configured
            </p>
            <p>
              To activate the Admin Dashboard, add <code>NEXT_PUBLIC_FIREBASE_*</code> and{" "}
              <code>FIREBASE_ADMIN_*</code> credentials to <code>.env.local</code> (see{" "}
              <code>.env.example</code>) and register your email in{" "}
              <code>ADMIN_ALLOWED_EMAILS</code>.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs text-slate-300 mb-1.5">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="charankumarreddy149@gmail.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-xs text-slate-300 mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {error ? (
            <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || !firebaseReady}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-40"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? "Authenticating..." : "Sign In with Email"}</span>
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || !firebaseReady}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 disabled:opacity-40"
        >
          <ShieldCheck className="h-4 w-4 text-[#00FF88]" />
          <span>Sign In with Google</span>
        </button>

        <div className="text-center">
          <Link href="/" className="text-xs text-slate-400 hover:text-cyan-300">
            ← Return to Public Portfolio
          </Link>
        </div>
      </div>
    </section>
  );
}
