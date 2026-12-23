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
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-2xl bg-[#1d4ed8] text-base font-bold text-white shadow-lg shadow-[#1d4ed8]/30">
        N
        <span
          aria-hidden="true"
          className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-[#16a34a] ring-2 ${
            light ? "ring-[#090d16]" : "ring-surface"
          }`}
        />
      </span>
      {!collapsed && (
        <span
          className={`whitespace-nowrap text-lg font-semibold tracking-tight ${
            light ? "text-white" : "text-ink"
          }`}
        >
          NBI{" "}
          <span className={light ? "font-normal text-slate-400" : "font-normal text-muted"}>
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
      className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16a34a]"
    >
      {content}
    </Link>
  );
}