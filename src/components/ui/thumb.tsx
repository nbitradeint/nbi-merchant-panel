"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export function Thumb({ src, name, className }: { src: string | null; name: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && failedSrc !== src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className={cn("shrink-0 rounded-lg border border-line object-cover", className ?? "size-10")}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-ink",
        className ?? "size-10"
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}