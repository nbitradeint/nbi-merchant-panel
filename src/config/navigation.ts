import { Store, UserCheck, Users, Layers, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon };

export const navItems: NavItem[] = [
   // { label: "Dashboard", href: "/dashboard", icon: Users },
  { label: "Admin Users", href: "/admin-users", icon: Users },
  { label: "Merchant Info", href: "/merchants", icon: Store },
  { label: "Requested Merchants Info", href: "/merchants/requests", icon: UserCheck },
  { label: "Add Merchant", href: "/add-merchant", icon: UserCheck },
  { label: "All Products", href: "/all-products", icon: UserCheck },
  { label: "Types Management", href: "/types-management", icon: Layers },
];

export const isActive = (pathname: string, href: string) => {
  if (pathname === href) return true;
  if (!pathname.startsWith(href + "/")) return false;
  return !navItems.some(
    (other) =>
      other.href !== href &&
      other.href.startsWith(href + "/") &&
      (pathname === other.href || pathname.startsWith(other.href + "/"))
  );
};