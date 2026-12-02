"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        setErrorMsg(
          "Supabase environment variables are missing or unreadable in the browser. Please check .env.local and restart your dev server."
        );
        setIsLoading(false);
        return;
      }

      const isValidUrl = (url?: string) => {
        if (!url) return false;
        try {
          const parsed = new URL(url);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      };

      if (!isValidUrl(supabaseUrl)) {
        setErrorMsg(
          "Setup required in .env.local: NEXT_PUBLIC_SUPABASE_URL must be a valid HTTPS URL (e.g. https://<project-ref>.supabase.co from Supabase Settings → API), not an API key or token."
        );
        setIsLoading(false);
        return;
      }

      if (
        supabaseUrl!.includes("YOUR_PROJECT_ID") ||
        supabaseKey.includes("YOUR_REAL_PUBLISHABLE_KEY") ||
        supabaseKey.includes("YOUR_PUBLISHABLE_KEY")
      ) {
        setErrorMsg(
          "Setup required in .env.local: The placeholder 'YOUR_PROJECT_ID' or 'YOUR_REAL_PUBLISHABLE_KEY' has not been replaced with your actual Supabase project reference and public anon key. Please update .env.local with your real keys from Supabase Settings → API."
        );
        setIsLoading(false);
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message || "Invalid login credentials.");
        setIsLoading(false);
        return;
      }

      if (data.user) {
        router.push("/admin");
        router.refresh();
      }
    } catch (err: unknown) {
      console.error("Login exception:", err);
      const detail = err instanceof Error ? err.message : String(err);
      if (detail.toLowerCase().includes("failed to fetch")) {
        setErrorMsg(
          "Network Error (Failed to fetch): The browser could not reach your Supabase endpoint. Please verify that the Project URL in .env.local is your live project address and not a placeholder."
        );
      } else {
        setErrorMsg(`Login error: ${detail}`);
      }
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf9f5] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Triti Logo & Heading */}
        <div className="text-center">
          <a href="/" className="inline-flex flex-col items-center group">
            <img
              src="/triti-logo.png"
              alt="Triti Expeditions"
              className="h-20 w-20 rounded-full object-contain shadow-sm border border-[#e4ded2]"
            />
            <span className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#ad7b2f]">
              Triti Expeditions
            </span>
          </a>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#193d32] sm:text-3xl">
            Owner Portal
          </h1>
          <p className="mt-2 text-xs text-[#68736c]">
            Secure administrator access to manage enquiries and reviews
          </p>
        </div>

        {/* Login Card */}
        <div className="mt-8 rounded-3xl border border-[#e4ded2] bg-white p-7 sm:p-9 shadow-md">
          {errorMsg && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              ⚠ {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]"
              >
                Owner Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@tritiexpeditions.com"
                className="mt-1.5 w-full rounded-xl border border-[#ded7cb] bg-[#fbf9f5] px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] outline-none focus:border-[#193d32] focus:bg-white transition"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]"
              >
                Master Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#ded7cb] bg-[#fbf9f5] px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] outline-none focus:border-[#193d32] focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full rounded-full bg-[#193d32] py-3.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#285646] disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Verifying credentials...</span>
                </span>
              ) : (
                <span>Sign In to Dashboard ↗</span>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#f0eae0] pt-4 text-center">
            <a
              href="/"
              className="text-xs font-medium text-[#68736c] hover:text-[#193d32] transition"
            >
              ← Return to Triti Expeditions Homepage
            </a>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-[#8a918a]">
          Protected by Supabase Cloud Authentication · Encrypted Sessions
        </p>
      </div>
    </main>
  );
}
