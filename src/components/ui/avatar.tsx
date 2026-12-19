import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-medium text-emerald-800",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}