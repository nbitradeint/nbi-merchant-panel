import { redirect } from "next/navigation";
import { SIGN_IN } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/session";
import { SignOutButton } from "./sign-out-button";


const roleLabel = (role: string) => role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect(SIGN_IN); // stale or missing session

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-ink">
        {initials}
      </div>
      <div className="hidden text-right leading-tight sm:block">
        <p className="text-sm font-medium text-ink">{user.name}</p>
        <p className="text-xs text-muted">{roleLabel(user.role)}</p>
        
      </div>
      <SignOutButton/>
      
    </div>
  );
}