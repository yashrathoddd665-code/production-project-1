"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } catch {
      setIsSigningOut(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className="rounded-full border border-[#d9d2c5] bg-white px-4 py-2 text-xs font-semibold text-[#193d32] transition hover:bg-[#e9eee7] hover:border-[#193d32] disabled:opacity-50 cursor-pointer"
    >
      {isSigningOut ? "Signing out..." : "Sign Out ↗"}
    </button>
  );
}
