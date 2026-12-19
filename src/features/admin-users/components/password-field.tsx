"use client";

import { Check, Circle, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { inputStyles } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { passwordRules } from "../password";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  error?: string;
  onGenerate?: () => void; // optional "generate" link next to the label
};

export function PasswordField({ id, label, value, onChange, visible, onToggleVisible, error, onGenerate }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <div className="space-y-2">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-sm font-medium text-ink">
            {label}
          </label>
          {onGenerate && (
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-emerald-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
            >
              <RefreshCw size={12} /> Generate new
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              id={id}
              type={visible ? "text" : "password"}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              autoComplete="new-password"
              spellCheck={false}
              aria-invalid={!!error}
              className={cn(inputStyles, "pr-10", error && "border-red-600 focus:border-red-600 focus:ring-red-600/20")}
            />
            <button
              type="button"
              onClick={onToggleVisible}
              aria-label={visible ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1.5 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <Button variant="secondary" onClick={copy} disabled={!value} aria-label="Copy password" className="px-3">
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </Button>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>

      <ul className="grid gap-1 text-xs sm:grid-cols-2">
        {passwordRules.map((rule) => {
          const ok = rule.test(value);
          return (
            <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-emerald-700" : "text-muted")}>
              {ok ? <Check size={14} /> : <Circle size={14} />}
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}