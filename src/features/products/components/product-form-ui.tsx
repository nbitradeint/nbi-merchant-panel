"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

// Put this on <form>. It restyles every field and card inside, without touching logic.
export const formSkin = cn(
  "w-full space-y-5",
  // cards
  "[&_section]:rounded-3xl [&_section]:shadow-sm [&_section]:transition-shadow [&_section]:duration-300",
  "[&_section:focus-within]:shadow-lg [&_section:focus-within]:shadow-[#1d4ed8]/10",
  "[&_section>h3]:border-l-4 [&_section>h3]:border-l-[#1d4ed8] [&_section>h3]:pl-3 [&_section>h3]:text-base",
  // text fields and selects
  "[&_input:not([type=checkbox])]:rounded-xl [&_select]:rounded-xl",
  "[&_input:not([type=checkbox]):not([readonly])]:transition-shadow",
  "[&_input:not([type=checkbox]):not([readonly]):focus]:border-[#1d4ed8]",
  "[&_input:not([type=checkbox]):not([readonly]):focus]:ring-4 [&_input:not([type=checkbox]):focus]:ring-[#1d4ed8]/15",
  "[&_select:focus]:border-[#1d4ed8] [&_select:focus]:ring-4 [&_select:focus]:ring-[#1d4ed8]/15",
  // main checkboxes become switches
  "[&_input.size-4]:h-5 [&_input.size-4]:w-9 [&_input.size-4]:shrink-0 [&_input.size-4]:cursor-pointer [&_input.size-4]:appearance-none [&_input.size-4]:rounded-full",
  "[&_input.size-4]:bg-slate-300 [&_input.size-4]:bg-[radial-gradient(circle,white_7px,transparent_8px)] [&_input.size-4]:bg-[length:20px_20px] [&_input.size-4]:bg-left [&_input.size-4]:bg-no-repeat",
  "[&_input.size-4]:transition-all [&_input.size-4]:duration-300 [&_input.size-4:checked]:bg-[#16a34a] [&_input.size-4:checked]:bg-right",
  "[&_input.size-4:focus-visible]:outline-2 [&_input.size-4:focus-visible]:outline-offset-2 [&_input.size-4:focus-visible]:outline-[#1d4ed8]"
);

export const actionBar =
  "sticky bottom-3 z-20 flex gap-3 rounded-2xl border border-line bg-surface/90 p-3 shadow-lg backdrop-blur";

const STEPS = [
  { title: "Product and pricing", hint: "Info, price and photos" },
  { title: "Stock and details", hint: "Wholesale, description, variants" },
];

export function FormSteps({
  step,
  onSelect,
}: {
  step: 1 | 2;
  onSelect: (step: 1 | 2) => void;
}) {
  return (
    <div className="overflow-hidden rounded-3xl bg-[#090d16]">
      <div className="grid grid-cols-2 gap-2 p-2">
        {STEPS.map(({ title, hint }, i) => {
          const n = (i + 1) as 1 | 2;
          const active = step === n;
          const done = step > n;
          return (
            <button
              key={title}
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => onSelect(n)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[#16a34a]",
                active ? "bg-[#1d4ed8] text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  done ? "bg-[#16a34a] text-white" : active ? "bg-white text-[#1d4ed8]" : "bg-white/10"
                )}
              >
                {done ? <Check size={16} /> : n}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="hidden truncate text-xs opacity-70 sm:block">{hint}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="h-1 bg-white/10">
        <div
          className={cn(
            "h-full bg-[#16a34a] transition-[width] duration-500 motion-reduce:transition-none",
            step === 1 ? "w-1/2" : "w-full"
          )}
        />
      </div>
    </div>
  );
}
