import * as React from "react";
import { cn } from "@/lib/cn";

export const inputStyles =
  "flex h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink sm:text-sm transition-colors placeholder:text-muted/70 hover:border-muted/50 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        aria-invalid={!!error}
        className={cn(inputStyles, error && "border-red-600 focus:border-red-600 focus:ring-red-600/20", className)}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";