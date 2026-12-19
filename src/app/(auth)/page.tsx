

import { redirect } from "next/navigation";

import { Logo } from "@/components/layout/logo";
import { UserLocationMap } from "./map-preview";
import { HOME_AFTER_LOGIN } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/session";
import { SignInForm } from "@/features/auth/sign-in-form";

export default async function SignInPage() {
  if (await getCurrentUser()) redirect(HOME_AFTER_LOGIN);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7f9] px-4 py-10">
      {/* Subtle outer graph grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      {/* Centered Dual-Panel Card */}
      <div className="relative z-10 grid w-full max-w-[960px] overflow-hidden rounded-[26px] bg-white shadow-[0_30px_80px_-22px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/5 md:min-h-[520px] md:grid-cols-[1.06fr_1fr]">
        {/* LEFT PANEL: Deep Gradient + Grid + E-Commerce Admin Identity */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_82%_85%,#0d9488_0%,#065f46_46%,#042f2e_100%)] px-8 py-9 text-white sm:px-11 sm:py-11">
          {/* Subtle grid overlay */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:52px_52px]"
          />

          {/* Soft glow highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-emerald-300/15 blur-3xl"
          />

          {/* Top Brand Logo */}
          <div className="relative z-10 flex items-center justify-between">
            <Logo tone="light" />
            <span className="text-[11px] font-medium tracking-widest text-emerald-200/70">
              NBI.BD
            </span>
          </div>

          {/* Middle & Bottom Copy */}
          <div className="relative z-10 mt-12 md:mt-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-xs">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              NBI.BD Merchant Login
            </span>

            <h1 className="mt-5 text-[34px] font-bold leading-tight tracking-[-0.03em] text-white sm:text-[38px]">
              Log In
            </h1>

            <p className="mt-2.5 max-w-[330px] text-sm leading-relaxed text-white/75">
              Sign in to manage stores, merchants, product catalog, and live
              orders.
            </p>

            {/* Compact E-Commerce Modules */}
            <div className="mt-6 flex flex-wrap gap-2">
              {["Merchants", "Catalog", "Orders"].map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/15 bg-black/15 px-3 py-1 text-[11px] font-medium text-emerald-100/90"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Clean White Form */}
        <section className="flex flex-col justify-center bg-white px-8 py-10 sm:px-11 sm:py-12">
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              Admin Access
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>
          </div>

          <SignInForm />

          {/* বাটনে ক্লিক করলে লোকেশন পারমিশন নিয়ে গুগল ম্যাপে দেখাবে */}
          {/* <UserLocationMap /> */}
        </section>
      </div>
    </main>
  );
}