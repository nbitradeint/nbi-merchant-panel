import Link from "next/link";

export function Logo({
  linkTo,
  tone = "default",
  collapsed = false,
}: {
  linkTo?: string;
  tone?: "default" | "light";
  collapsed?: boolean;
}) {
  const light = tone === "light";

  const content = (
    <span className="flex items-center gap-2.5">
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-base font-bold text-white shadow-lg shadow-emerald-700/30">
        N
        <span
          aria-hidden="true"
          className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-emerald-300 ring-2 ${
            light ? "ring-[#047857]" : "ring-white"
          }`}
        />
      </span>

      {!collapsed && (
        <span
          className={`whitespace-nowrap text-lg font-semibold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          NBI{" "}
          <span
            className={
              light
                ? "font-normal text-emerald-100/70"
                : "font-normal text-emerald-700"
            }
          >
            Merchant
          </span>
        </span>
      )}
    </span>
  );

  if (!linkTo) return content;

  return (
    <Link
      href={linkTo}
      className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
    >
      {content}
    </Link>
  );
}
