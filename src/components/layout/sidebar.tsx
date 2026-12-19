"use client";

import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { isActive, navItems } from "@/config/navigation";
import { HOME_AFTER_LOGIN } from "@/config/routes";
import { signOut } from "@/features/auth/actions";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";

const STORAGE_KEY = "nbi_admin_sidebar_collapsed";

export function Sidebar() {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "true") {
        setCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleSignOut = () => {
    startTransition(async () => {
      localStorage.removeItem("accessToken");
      await signOut();
    });
  };

  return (
    <aside
      className={cn(
        "sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Top Brand & Collapse Toggle */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-line/60",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        {!collapsed && <Logo linkTo={HOME_AFTER_LOGIN} />}

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Navigation Links + Pinned Bottom Sign-Out */}
      <div className="flex flex-1 flex-col justify-between px-3 py-3">
        <nav aria-label="Sidebar" className="flex flex-col gap-1">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={cn(
                  "group/nav relative flex items-center rounded-lg py-2.5 text-sm transition-colors",
                  collapsed ? "justify-center px-2" : "gap-3 px-3",
                  active
                    ? "bg-emerald-100 font-medium text-emerald-800"
                    : "text-muted hover:bg-slate-100 hover:text-ink"
                )}
              >
                <Icon
                  size={18}
                  strokeWidth={1.75}
                  className={cn("shrink-0", active && "text-emerald-600")}
                />

                {!collapsed && <span className="truncate">{label}</span>}

                {/* Hover Tooltip in Collapsed Icon-Only Mode */}
                {collapsed && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover/nav:translate-x-0 group-hover/nav:opacity-100"
                  >
                    {label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Pinned Bottom Sign-Out Button */}
        <div className="mt-4 border-t border-line pt-3">
          <button
            type="button"
            disabled={pending}
            onClick={handleSignOut}
            aria-label="Sign Out"
            className={cn(
              "group/signout relative flex w-full cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700 shadow-2xs transition-all hover:border-red-300 hover:bg-red-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60",
              collapsed ? "px-2" : "gap-2.5 px-3.5"
            )}
          >
            <LogOut size={17} strokeWidth={2} className="shrink-0" />
            {!collapsed && <span>{pending ? "Signing out..." : "Sign Out"}</span>}

            {collapsed && (
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover/signout:translate-x-0 group-hover/signout:opacity-100"
              >
                {pending ? "Signing out..." : "Sign Out"}
              </span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}