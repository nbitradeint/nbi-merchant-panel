import { LayoutDashboard,ClipboardList, FolderTree, Package, PackagePlus,LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon };

export const navItems: NavItem[] = [
   { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "All Products", href: "/all-products", icon: Package },
  { label: "Add Product", href: "/add-products", icon: PackagePlus },
  { label: "Cat & Subcat", href: "/add-cat-subcat", icon: FolderTree },
  { label: "Order Management", href: "/order-management", icon: ClipboardList },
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