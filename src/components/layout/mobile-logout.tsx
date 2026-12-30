"use client";

import { LogOut } from "lucide-react";
import { useTransition } from "react";
import { signOut } from "@/features/auth/actions";

export function MobileLogout() {
  const [pending, startTransition] = useTransition();

  const handleSignOut = () => {
    // if (!window.confirm("Sign out?")) return;
    startTransition(async () => {
      localStorage.removeItem("accessToken");
      await signOut();
    });
  };

  return (
    <button
      type="button"
      disabled={pending}
      onClick={handleSignOut}
      aria-label="Sign Out"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 active:scale-90 disabled:opacity-50 md:hidden"
    >
      <LogOut size={18} />
    </button>
  );
}