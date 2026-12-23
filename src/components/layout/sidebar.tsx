// "use client";

// import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useEffect, useState, useTransition } from "react";
// import { isActive, navItems } from "@/config/navigation";
// import { HOME_AFTER_LOGIN } from "@/config/routes";
// import { signOut } from "@/features/auth/actions";
// import { cn } from "@/lib/cn";
// import { Logo } from "./logo";

// const STORAGE_KEY = "nbi_admin_sidebar_collapsed";

// export function Sidebar() {
//   const pathname = usePathname();
//   const [pending, startTransition] = useTransition();
//   const [collapsed, setCollapsed] = useState(false);

//   useEffect(() => {
//     try {
//       if (localStorage.getItem(STORAGE_KEY) === "true") {
//         setCollapsed(true);
//       }
//     } catch {
//       // ignore storage errors
//     }
//   }, []);

//   const toggleCollapsed = () => {
//     setCollapsed((prev) => {
//       const next = !prev;
//       try {
//         localStorage.setItem(STORAGE_KEY, String(next));
//       } catch {
//         // ignore storage errors
//       }
//       return next;
//     });
//   };

//   const handleSignOut = () => {
//     startTransition(async () => {
//       localStorage.removeItem("accessToken");
//       await signOut();
//     });
//   };

//   return (
//     <aside
//       className={cn(
//         "sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 md:flex",
//         collapsed ? "w-[72px]" : "w-64"
//       )}
//     >
//       {/* Top Brand & Collapse Toggle */}
//       <div
//         className={cn(
//           "flex h-16 shrink-0 items-center border-b border-line/60",
//           collapsed ? "justify-center px-2" : "justify-between px-4"
//         )}
//       >
//         {!collapsed && <Logo linkTo={HOME_AFTER_LOGIN} />}

//         <button
//           type="button"
//           onClick={toggleCollapsed}
//           aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
//           title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
//           className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
//         >
//           {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
//         </button>
//       </div>

//       {/* Navigation Links + Pinned Bottom Sign-Out */}
//       <div className="flex flex-1 flex-col justify-between px-3 py-3">
//         <nav aria-label="Sidebar" className="flex flex-col gap-1">
//           {navItems.map(({ label, href, icon: Icon }) => {
//             const active = isActive(pathname, href);
//             return (
//               <Link
//                 key={href}
//                 href={href}
//                 aria-current={active ? "page" : undefined}
//                 aria-label={label}
//                 className={cn(
//                   "group/nav relative flex items-center rounded-lg py-2.5 text-sm transition-colors",
//                   collapsed ? "justify-center px-2" : "gap-3 px-3",
//                   active
//                     ? "bg-emerald-100 font-medium text-emerald-800"
//                     : "text-muted hover:bg-slate-100 hover:text-ink"
//                 )}
//               >
//                 <Icon
//                   size={18}
//                   strokeWidth={1.75}
//                   className={cn("shrink-0", active && "text-emerald-600")}
//                 />

//                 {!collapsed && <span className="truncate">{label}</span>}

//                 {/* Hover Tooltip in Collapsed Icon-Only Mode */}
//                 {collapsed && (
//                   <span
//                     role="tooltip"
//                     className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover/nav:translate-x-0 group-hover/nav:opacity-100"
//                   >
//                     {label}
//                   </span>
//                 )}
//               </Link>
//             );
//           })}
//         </nav>

//         {/* Pinned Bottom Sign-Out Button */}
//         <div className="mt-4 border-t border-line pt-3">
//           <button
//             type="button"
//             disabled={pending}
//             onClick={handleSignOut}
//             aria-label="Sign Out"
//             className={cn(
//               "group/signout relative flex w-full cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700 shadow-2xs transition-all hover:border-red-300 hover:bg-red-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60",
//               collapsed ? "px-2" : "gap-2.5 px-3.5"
//             )}
//           >
//             <LogOut size={17} strokeWidth={2} className="shrink-0" />
//             {!collapsed && <span>{pending ? "Signing out..." : "Sign Out"}</span>}

//             {collapsed && (
//               <span
//                 role="tooltip"
//                 className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover/signout:translate-x-0 group-hover/signout:opacity-100"
//               >
//                 {pending ? "Signing out..." : "Sign Out"}
//               </span>
//             )}
//           </button>
//         </div>
//       </div>
//     </aside>
//   );
// }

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

// Row height (h-11 = 44px) + gap (4px). Keep in sync with the classes below.
const ROW_STEP = 48;

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

export function Sidebar() {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [collapsed, setCollapsed] = useState(false);
  const [tip, setTip] = useState<{ label: string; top: number; left: number } | null>(null);

  // The most specific matching route gets the highlight
  const activeIndex = navItems.reduce(
    (best, item, i) =>
      isActive(pathname, item.href) &&
      (best === -1 || item.href.length > navItems[best].href.length)
        ? i
        : best,
    -1
  );

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "true") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setTip(null);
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

  // Tooltip is positioned on the screen, so the scrolling nav cannot clip it
  const tipHandlers = (label: string) => {
    const show = (e: { currentTarget: HTMLElement }) => {
      if (!collapsed) return;
      const r = e.currentTarget.getBoundingClientRect();
      setTip({ label, top: r.top + r.height / 2, left: r.right + 18 });
    };
    const hide = () => setTip(null);
    return { onMouseEnter: show, onFocus: show, onMouseLeave: hide, onBlur: hide };
  };

  return (
    <aside
      className={cn(
        "sticky top-0 z-30 hidden h-screen shrink-0 p-3 transition-[width] duration-300 md:block",
        EASE,
        collapsed ? "w-[92px]" : "w-[296px]"
      )}
    >
      <div className="flex h-full flex-col rounded-[28px] bg-[#090d16] text-slate-100 shadow-xl shadow-black/20 ring-1 ring-white/10">
        <div
          className={cn(
            "flex h-[72px] shrink-0 items-center px-3",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <Logo linkTo={HOME_AFTER_LOGIN} tone="light" />
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#16a34a]"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav
          aria-label="Sidebar"
          onScroll={() => setTip(null)}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 [scrollbar-width:none]"
        >
          <div className="relative flex flex-col gap-1">
            {/* One highlight that glides to the active item */}
            {activeIndex >= 0 && (
              <span
                aria-hidden="true"
                style={{ transform: `translateY(${activeIndex * ROW_STEP}px)` }}
                className={cn(
                  "absolute inset-x-0 top-0 h-11 rounded-2xl bg-[#1d4ed8] shadow-lg shadow-[#1d4ed8]/30 transition-transform duration-500 after:absolute after:right-3 after:top-1/2 after:size-2 after:-translate-y-1/2 after:rounded-full after:bg-[#16a34a]",
                  EASE
                )}
              />
            )}

            {navItems.map(({ label, href, icon: Icon }, i) => {
              const active = i === activeIndex;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  {...tipHandlers(label)}
                  className={cn(
                    "group relative flex h-11 shrink-0 items-center rounded-2xl text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#16a34a]",
                    collapsed ? "justify-center" : "gap-3 pl-3.5 pr-7",
                    active
                      ? "font-semibold text-white"
                      : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  )}
                >
                  <Icon
                    size={18}
                    strokeWidth={active ? 2.25 : 1.75}
                    className={cn(
                      "shrink-0 transition-transform duration-300 group-hover:scale-110",
                      EASE
                    )}
                  />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="shrink-0 p-3">
          <button
            type="button"
            disabled={pending}
            onClick={handleSignOut}
            aria-label="Sign Out"
            {...tipHandlers("Sign Out")}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-white/[0.06] text-sm font-medium text-slate-300 transition-colors duration-300 hover:bg-rose-500 hover:text-white focus-visible:outline-2 focus-visible:outline-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
            )}
          >
            <LogOut size={17} className="shrink-0" />
            {!collapsed && <span>{pending ? "Signing out..." : "Sign Out"}</span>}
          </button>
        </div>
      </div>

      {collapsed && tip && (
        <span
          role="tooltip"
          style={{ top: tip.top, left: tip.left }}
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#090d16] ring-1 ring-white/10 px-3 py-1.5 text-xs font-medium text-white shadow-lg"
        >
          {tip.label}
        </span>
      )}
    </aside>
  );
}