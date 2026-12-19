"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";

type Variant = "success" | "danger" | "warning";

const TRACK_COLORS: Record<Variant, string> = {
  success: "bg-emerald-600 enabled:hover:bg-emerald-700 focus-visible:outline-emerald-600",
  danger: "bg-red-600 enabled:hover:bg-red-700 focus-visible:outline-red-600",
  warning: "bg-amber-500 enabled:hover:bg-amber-600 focus-visible:outline-amber-500",
};

const LABEL_COLORS: Record<Variant, string> = {
  success: "text-emerald-700",
  danger: "text-red-600",
  warning: "text-amber-700",
};

export type StatusToggleProps = {
  checked: boolean;
  onToggle: (nextValue: boolean) => Promise<unknown> | void;
  itemName: string;
  onLabel?: string;
  offLabel?: string;
  showLabel?: boolean;
  showToast?: boolean;
  variant?: Variant;
  disabled?: boolean;
  className?: string;
};

export function StatusToggle({
  checked,
  onToggle,
  itemName,
  onLabel = "Active",
  offLabel = "Inactive",
  showLabel = false,
  showToast = true,
  variant = "success",
  disabled = false,
  className,
}: StatusToggleProps) {
  const [pending, setPending] = useState(false);
  const isDisabled = disabled || pending;

  const handleClick = async () => {
    if (isDisabled) return;
    const nextValue = !checked;
    setPending(true);
    try {
      await onToggle(nextValue);
      if (showToast) {
        const stateText = (nextValue ? onLabel : offLabel).toLowerCase();
        toast.success(`${itemName} marked as ${stateText}`);
      }
    } catch (error) {
      if (showToast) {
        toast.error(error instanceof Error ? error.message : "Failed to update status");
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`Set ${itemName} to ${checked ? offLabel : onLabel}`}
        disabled={isDisabled}
        onClick={() => void handleClick()}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? TRACK_COLORS[variant] : "bg-muted/30 enabled:hover:bg-muted/45"
        )}
      >
        <span
          className={cn(
            "inline-block size-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5.5" : "translate-x-0.5"
          )}
        />
      </button>

      {showLabel && (
        <span className={cn("text-xs font-medium", checked ? LABEL_COLORS[variant] : "text-muted")}>
          {checked ? onLabel : offLabel}
        </span>
      )}
    </div>
  );
}