"use client";

import { Eye, EyeOff, Lock, Smartphone, ArrowRight } from "lucide-react";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, type SignInState } from "./actions";

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10";

const iconClass =
  "pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-emerald-600";

export function SignInForm() {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(
    signIn,
    {}
  );



  console.log("SignInForm state:", state, "pending:", pending);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {/* Mobile */}
      <div className="space-y-2">
        <label
          htmlFor="mobile"
          className="block text-[13px] font-semibold text-slate-700"
        >
          Mobile Number
        </label>
        <div className="group relative">
          <Smartphone aria-hidden className={iconClass} />
          <Input
            id="mobile"
            name="mobile"
            type="tel"
            // defaultValue="01859168695"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            placeholder="01XXXXXXXXX"
            required
            className={`${inputClass} pl-11 pr-4`}
          />
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-[13px] font-semibold text-slate-700"
        >
          Password
        </label>
        <div className="group relative">
          <Lock aria-hidden className={iconClass} />
          <Input
            id="password"
            name="password"
            // defaultValue="FaCGvu37Br@e"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className={`${inputClass} pl-11 pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      {/* Error */}
      {state.error && (
        <div
          role="alert"
          className="flex animate-fade-up items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700"
        >
          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-red-500" />
          {state.error}
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="group h-12 w-full rounded-xl border-0 bg-[linear-gradient(90deg,#059669_0%,#0d9488_100%)] text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(5,150,105,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-10px_rgba(5,150,105,0.75)] active:translate-y-0 active:scale-[0.99] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? (
          "Signing in..."
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            Sign in
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        )}
      </Button>
    </form>
  );
}