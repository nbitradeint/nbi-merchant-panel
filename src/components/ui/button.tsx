import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-soft";
type Size = "sm" | "md" | "lg" ;

const base =
  "inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-lg font-medium " +
  "transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-emerald-600 text-white shadow-sm enabled:hover:bg-emerald-700 enabled:active:bg-emerald-700",
  secondary: "border border-line bg-surface text-ink enabled:hover:bg-slate-100 enabled:hover:border-muted/40",
  ghost: "text-muted enabled:hover:bg-slate-100 enabled:hover:text-ink",
  danger: "bg-red-600 text-white enabled:hover:bg-red-700",
  "danger-soft": "bg-red-100 text-red-600 enabled:hover:bg-red-600/15",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: Props) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}