import { redirect } from "next/navigation";
import { Package, ShieldCheck, ShoppingCart, TrendingUp, Wallet } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { HOME_AFTER_LOGIN } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/session";
import { SignInForm } from "@/features/auth/sign-in-form";

// Decorative preview only (not real data)
const BARS = [38, 55, 42, 70, 58, 86, 74];

export default async function SignInPage() {
  if (await getCurrentUser()) redirect(HOME_AFTER_LOGIN);

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-[#f1f6f4] md:flex-row md:items-center md:justify-center md:px-4 md:py-10">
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

      <div className="relative z-10 flex w-full max-w-[980px] flex-1 animate-fade-up flex-col md:block md:flex-none">
        {/* Mobile app header */}
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-700 to-emerald-950 px-6 pb-16 pt-[calc(2.5rem+env(safe-area-inset-top))] text-center text-white md:hidden">
          <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-white/15 blur-3xl" />
          <div className="relative rounded-2xl bg-white px-5 py-3 text-slate-900 shadow-xl shadow-emerald-950/30">
            <Logo />
          </div>
          <p className="relative mt-5 text-2xl font-bold tracking-tight">Your store, in your pocket</p>
          <div className="relative mt-6 flex gap-6">
            {[
              { label: "Orders", icon: ShoppingCart },
              { label: "Products", icon: Package },
              { label: "Payments", icon: Wallet },
            ].map(({ label, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <span className="flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="text-xs text-white/80">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative -mt-8 grid overflow-hidden rounded-t-[32px] bg-white md:mt-0 md:rounded-[28px] md:bg-white/85 shadow-[0_40px_90px_-30px_rgba(6,78,59,0.35)] ring-1 ring-emerald-900/5 backdrop-blur-xl md:grid-cols-[1.05fr_1fr]">
          {/* LEFT: brand + dashboard preview */}
          <section className="relative m-2 hidden overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#ffffff_0%,#ecfdf5_50%,#a7f3d0_100%)] p-9 ring-1 ring-emerald-900/10 md:flex md:flex-col md:justify-between">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(4,120,87,0.12)_1px,transparent_1px)] bg-[size:22px_22px]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-emerald-300/40 blur-3xl"
            />

            <div className="relative">
              <Logo />
            </div>

            <div className="relative">
              <h1 className="text-[30px] font-bold leading-[1.15] tracking-tight text-slate-900">
                Your store,
                <br />
                <span className="bg-gradient-to-r from-emerald-700 to-teal-500 bg-clip-text text-transparent">beautifully simple.</span>
              </h1>
              <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-slate-600">
                Orders, products and payments, all in one clean place.
              </p>

              {/* Preview card (decorative skeleton, no fixed data) */}
              <div
                aria-hidden
                className="mt-7 rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-950 p-5 shadow-2xl shadow-emerald-900/30"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="h-2 w-16 rounded-full bg-white/30" />
                    <div className="h-5 w-28 rounded-full bg-white/80" />
                  </div>
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/15">
                    <TrendingUp className="size-4 text-emerald-200" />
                  </span>
                </div>

                <div className="mt-5 flex h-16 items-end gap-1.5">
                  {BARS.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-md ${
                        i === BARS.length - 2
                          ? "bg-gradient-to-t from-emerald-400 to-emerald-200"
                          : "bg-white/20"
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-4 flex gap-2">
                  <div className="h-5 w-20 rounded-lg bg-white/15" />
                  <div className="h-5 w-14 rounded-lg bg-white/10" />
                </div>
              </div>
            </div>

            <p className="relative text-[11px] text-slate-500">
              © {new Date().getFullYear()} NBI.BD
            </p>
          </section>

          {/* RIGHT: form */}
          <section className="flex flex-col justify-center px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-3 sm:px-12 md:py-14">
            <div aria-hidden className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-slate-200 md:hidden" />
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

            <div className="max-md:[&_button[type=submit]]:h-[52px] max-md:[&_button[type=submit]]:rounded-2xl max-md:[&_input]:h-[52px] max-md:[&_input]:rounded-2xl max-md:[&_input]:text-base">
              <SignInForm />
            </div>

            <p className="mt-8 text-center text-xs text-slate-400">
              Need help? Contact NBI support.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}