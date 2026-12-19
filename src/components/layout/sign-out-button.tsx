"use client";

import { LogOut } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label="Sign out"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          localStorage.removeItem("accessToken");
          await signOut();
        })
      }
    >
      <LogOut size={16} />
      <span className="hidden sm:inline">Sign out</span>
    </Button>
  );
}