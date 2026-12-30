// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { isActive, navItems } from "@/config/navigation";
// import { cn } from "@/lib/cn";

// // Bottom tab bar. Shown only below the md breakpoint, where the sidebar is hidden
// export function MobileNav() {
//   const pathname = usePathname();

//   return (
//     <nav
//       aria-label="Main"
//       className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
//     >
//       <div className="flex">
//         {navItems.map(({ label, href, icon: Icon }) => {
//           const active = isActive(pathname, href);
//           return (
//             <Link
//               key={href}
//               href={href}
//               aria-current={active ? "page" : undefined}
//               className={cn(
//                 "flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors",
//                 active ? "font-medium text-emerald-800" : "text-muted hover:text-ink"
//               )}
//             >
//               <span className={cn("rounded-full px-5 py-1 transition-colors", active && "bg-emerald-100 text-emerald-600")}>
//                 <Icon size={20} strokeWidth={1.75} />
//               </span>
//               {label}
//             </Link>
//           );
//         })}
//       </div>
//     </nav>
//   );
// }


"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, navItems } from "@/config/navigation";
import { cn } from "@/lib/cn";

// Shorter names so five tabs fit on a small screen
const SHORT: Record<string, string> = {
  "/dashboard": "Home",
  "/all-products": "Products",
  "/add-products": "Add",
  "/add-cat-subcat": "Category",
  "/order-management": "Orders",
};

export function MobileNav() {
  const pathname = usePathname();
  return (
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 rounded-t-3xl border-t border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(15,23,42,0.08)] md:hidden"
      >
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          const isAdd = href === "/add-products";
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 py-2 text-[11px] font-medium active:scale-95",
                active ? "text-emerald-700" : "text-slate-500"
              )}
            >
              <span
                className={cn(
                  "flex items-center justify-center rounded-full transition-colors",
                  active && !isAdd && "bg-emerald-100",
                  isAdd ? "-mt-7 size-14 bg-emerald-600 text-white shadow-lg shadow-emerald-600/40 ring-4 ring-white" : "h-8 w-12"
                )}
              >
                <Icon size={isAdd ? 24 : 20} />
              </span>
              {SHORT[href] ?? label}
            </Link>
          );
        })}
      </nav>
  );
}
