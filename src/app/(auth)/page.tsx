import { redirect } from "next/navigation";
import { ShieldCheck, TrendingUp } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { HOME_AFTER_LOGIN } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/session";
import { SignInForm } from "@/features/auth/sign-in-form";

// Decorative preview only (not real data)
const BARS = [38, 55, 42, 70, 58, 86, 74];

export default async function SignInPage() {
  
  if (await getCurrentUser()) 
    redirect(HOME_AFTER_LOGIN);
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1f6f4] px-4 py-10">
      {/* Floating background blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 size-[460px] animate-float rounded-full bg-emerald-300/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-24 size-[480px] animate-float-slow rounded-full bg-teal-300/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.07)_1px,transparent_1px)] bg-[size:26px_26px]"
      />

      <div className="relative z-10 w-full max-w-[980px] animate-fade-up">
        {/* Mobile logo */}
        <div className="mb-6 flex justify-center md:hidden">
          <Logo />
        </div>

        <div className="grid overflow-hidden rounded-[28px] bg-white/85 shadow-[0_40px_90px_-30px_rgba(6,78,59,0.35)] ring-1 ring-emerald-900/5 backdrop-blur-xl md:grid-cols-[1.05fr_1fr]">
          {/* LEFT: brand + dashboard preview */}
          <section className="relative m-2 hidden overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#10b981_0%,#047857_45%,#022c22_100%)] p-9 text-white md:flex md:flex-col md:justify-between">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:22px_22px]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-white/15 blur-3xl"
            />

            <div className="relative">
              <Logo tone="light" />
            </div>

            <div className="relative">
              <h1 className="text-[30px] font-bold leading-[1.15] tracking-tight">
                Your store,
                <br />
                <span className="text-emerald-100/90">beautifully simple.</span>
              </h1>
              <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-white/70">
                Orders, products and payments, all in one clean place.
              </p>

        
              {/* Glass preview card (decorative skeleton, no fixed data) */}
              <div
                aria-hidden
                className="mt-7 rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-md"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="h-2 w-16 rounded-full bg-white/30" />
                    <div className="h-5 w-28 rounded-full bg-white/60" />
                  </div>
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-emerald-300/20">
                    <TrendingUp className="size-3.5 text-emerald-100" />
                  </span>
                </div>

                <div className="mt-5 flex h-14 items-end gap-1.5">
                  {BARS.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={
                        i === BARS.length - 2
                          ? "flex-1 rounded-md bg-white"
                          : "flex-1 rounded-md bg-white/30"
                      }
                    />
                  ))}
                </div>

                <div className="mt-4 flex gap-2">
                  <div className="h-5 w-20 rounded-lg bg-white/15" />
                  <div className="h-5 w-14 rounded-lg bg-white/15" />
                </div>
              </div>
            </div>

            <p className="relative text-[11px] text-white/45">
              © {new Date().getFullYear()} NBI.BD
            </p>
          </section>

          {/* RIGHT: form */}
          <section className="flex flex-col justify-center px-7 py-10 sm:px-12 sm:py-14">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-600/15">
              <ShieldCheck className="size-3.5" aria-hidden />
              Merchant Login
            </span>

            <h2 className="mt-4 text-[28px] font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>
            <p className="mb-8 mt-1.5 text-sm text-slate-500">
              Sign in with your mobile number to open your dashboard.
            </p>

            <SignInForm />

            <p className="mt-8 text-center text-xs text-slate-400">
              Need help? Contact NBI support.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}