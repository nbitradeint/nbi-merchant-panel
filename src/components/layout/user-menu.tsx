import { redirect } from "next/navigation";
import { SIGN_IN } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/session";

const roleLabel = (role: string) =>
  role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect(SIGN_IN); // stale or missing session

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const role = roleLabel(user.role);

  return (
    <div
      className="group flex items-center gap-3 sm:border-l sm:border-brand-ink/15 sm:pl-4"
      title={`${user.name}, ${role}`}
    >
      <div className="hidden min-w-0 flex-col items-end gap-1 sm:flex">
        <p className="max-w-40 truncate text-sm font-semibold leading-none text-ink">
          {user.name}
        </p>
        <span className="rounded-sm rounded-br-none bg-brand-soft px-1.5 py-0.5 text-[11px] font-medium leading-none text-brand-ink">
          {role}
        </span>
      </div>

      {/* offset frame: hover korle avatar-er sathe mile jay */}
      <div className="relative size-10 shrink-0">
        <span
          aria-hidden
          className="absolute inset-0 translate-x-1 translate-y-1 rounded-2xl rounded-br-sm border border-brand-ink/40 transition-transform duration-200 group-hover:translate-x-0 group-hover:translate-y-0 motion-reduce:transition-none"
        />
        <div className="relative flex size-full items-center justify-center rounded-2xl rounded-br-sm bg-brand-soft text-sm font-bold tracking-wide text-brand-ink">
          {initials}
        </div>
        <span className="sr-only sm:hidden">
          {user.name}, {role}
        </span>
      </div>
    </div>
  );
}