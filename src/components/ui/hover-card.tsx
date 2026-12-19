"use client";

import { createContext, useContext, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type HoverCtx = {
  open: boolean;
  pos: { top: number; left: number };
  onEnter: () => void;
  onLeave: () => void;
  triggerRef: React.RefObject<HTMLDivElement | null>;
};

const Ctx = createContext<HoverCtx>({
  open: false,
  pos: { top: 0, left: 0 },
  onEnter: () => {},
  onLeave: () => {},
  triggerRef: { current: null },
});

export function HoverCard({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onEnter = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const cardWidth = Math.min(288, window.innerWidth - 24);
        const left = Math.min(Math.max(12, rect.left), window.innerWidth - cardWidth - 12);
        setPos({ top: rect.bottom + 8, left });
      }
      setOpen(true);
    }, 100);
  };

  const onLeave = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <Ctx.Provider value={{ open, pos, onEnter, onLeave, triggerRef }}>
      <div className="inline-block" onMouseEnter={onEnter} onMouseLeave={onLeave}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function HoverCardTrigger({ children, className }: { children: React.ReactNode; className?: string }) {
  const { triggerRef } = useContext(Ctx);
  return (
    <div ref={triggerRef} className={cn("inline-flex cursor-pointer items-center", className)}>
      {children}
    </div>
  );
}

export function HoverCardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  const { open, pos } = useContext(Ctx);
  if (!open) return null;

  return (
    <div
      style={{ top: pos.top, left: pos.left }}
      className={cn(
        "fixed z-50 w-72 max-w-[calc(100vw-24px)] rounded-xl border border-line bg-surface p-3 text-xs text-ink shadow-xl ring-1 ring-black/5",
        className
      )}
    >
      {children}
    </div>
  );
}