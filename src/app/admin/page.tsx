import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import SignOutButton from "@/app/admin/sign-out-button";

export const metadata = {
  title: "Owner Dashboard | Triti Expeditions",
  description: "Secure Administrator Dashboard for Triti Expeditions",
};

async function AdminContent() {
  await connection();
  const supabase = await createClient();

  // Server-side authentication check
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#192c27]">
      {/* Top Bar */}
      <header className="border-b border-[#e5ded0] bg-white sticky top-0 z-20 shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/triti-logo.png"
              alt="Triti Expeditions"
              className="h-10 w-10 rounded-full object-contain border border-[#ded5c5]"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#ad7b2f] block leading-none">
                Triti Expeditions
              </span>
              <span className="text-sm font-semibold text-[#193d32]">
                Owner Dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block text-xs text-[#68736c]">
              Logged in as <strong className="text-[#193d32]">{user.email}</strong>
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* Welcome Banner */}
        <div className="rounded-3xl border border-[#e4ded2] bg-[#f5efe4] p-7 sm:p-9 shadow-sm">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8deca] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ad7b2f]">
              ● Phase 1 Authenticated
            </span>
            <h1 className="mt-4 text-3xl font-medium tracking-tight text-[#193d32] sm:text-4xl">
              Welcome to Your Control Center
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#68736c]">
              Your owner-only administration portal is securely connected to Supabase. This protected area is only accessible with your authenticated credentials.
            </p>
          </div>
        </div>

        {/* Real Statistics (Zero Synthetic Figures) */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5ded0] bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ad7b2f]">
              Pending Reviews
            </p>
            <p className="mt-2 text-3xl font-bold text-[#193d32]">0</p>
            <p className="mt-1 text-xs text-[#8a918a]">
              Awaiting your approval (Phase 2)
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5ded0] bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ad7b2f]">
              Customer Enquiries
            </p>
            <p className="mt-2 text-3xl font-bold text-[#193d32]">0</p>
            <p className="mt-1 text-xs text-[#8a918a]">
              Direct enquiry inbox (Phase 2)
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5ded0] bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ad7b2f]">
              Total Page Visits
            </p>
            <p className="mt-2 text-3xl font-bold text-[#193d32]">0</p>
            <p className="mt-1 text-xs text-[#8a918a]">
              Privacy-friendly tracking (Phase 2)
            </p>
          </div>
        </div>

        {/* Phase 1 Status Summary */}
        <div className="mt-8 rounded-2xl border border-[#e5ded0] bg-white p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[#193d32]">
            Phase 1 Security & Authentication Checklist
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#46544e]">
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#193d32] text-xs text-white">✓</span>
              <span><strong>Server-Side Protection:</strong> Direct requests to <code>/admin</code> without an active session automatically redirect to <code>/admin/login</code>.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#193d32] text-xs text-white">✓</span>
              <span><strong>No Public Signups:</strong> Account creation is controlled exclusively by the owner inside Supabase.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#193d32] text-xs text-white">✓</span>
              <span><strong>No Hardcoded Credentials:</strong> All credentials and sessions are securely encrypted and verified through Supabase Auth.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#193d32] text-xs text-white">✓</span>
              <span><strong>Hidden Route:</strong> No public links to the admin portal are displayed in the homepage navigation or footer.</span>
            </li>
          </ul>

          <div className="mt-6 border-t border-[#f2ede4] pt-4 flex justify-between items-center text-xs text-[#8a918a]">
            <span>Ready for Phase 2 (Persistent Enquiries Inbox & Review Moderation)</span>
            <a href="/" className="font-semibold text-[#193d32] hover:text-[#ad7b2f] transition">
              View Public Homepage ↗
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf9f5] flex items-center justify-center">
          <div className="inline-flex items-center gap-3 text-sm text-[#193d32]">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#193d32] border-t-transparent" />
            <span>Verifying session...</span>
          </div>
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
