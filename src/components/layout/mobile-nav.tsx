"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, navItems } from "@/config/navigation";
import { cn } from "@/lib/cn";

// Bottom tab bar. Shown only below the md breakpoint, where the sidebar is hidden
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="flex">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors",
                active ? "font-medium text-emerald-800" : "text-muted hover:text-ink"
              )}
            >
              <span className={cn("rounded-full px-5 py-1 transition-colors", active && "bg-emerald-100 text-emerald-600")}>
                <Icon size={20} strokeWidth={1.75} />
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
