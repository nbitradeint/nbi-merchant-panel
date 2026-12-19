"use client";

import { RotateCw } from "lucide-react";
import { createElement, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "./button";
import { cn } from "@/lib/cn";

interface RefreshButtonProps {
  onRefresh: () => Promise<void> | void;
  isRefreshing?: boolean;
  cooldownSeconds?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export function RefreshButton({
  onRefresh,
  isRefreshing = false,
  // cooldownSeconds = 30,
  size = "sm",
  className,
  label,
}: RefreshButtonProps) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [remaining]);

  const handleClick = async () => {
    if (remaining > 0) {
      toast.info(`Please wait ${remaining}s before refreshing again.`);
      return;
    }
    // setRemaining(cooldownSeconds);
    try {
      await onRefresh();
    } catch {
      // Cooldown stays active to avoid spamming failed requests
    }
  };

  const isCoolingDown = remaining > 0;

  return createElement(
    Button,
    {
      type: "button",
      size,
      variant: "secondary",
      onClick: handleClick,
      disabled: isRefreshing,
      title: isCoolingDown
        ? `Please wait ${remaining}s before refreshing again`
        : "Refresh",
      className: cn("gap-1.5 transition-all", isCoolingDown && "opacity-80", className),
    },
    createElement(RotateCw, {
      size: 14,
      className: cn(isRefreshing && "animate-spin"),
    }),
    label ? createElement("span", null, label) : null,
    isCoolingDown
      ? createElement("span", { className: "font-mono text-xs text-muted" }, `(${remaining}s)`)
      : null,
  );
}