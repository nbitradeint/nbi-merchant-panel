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
      <span
        className={
          light
            ? "flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-base font-bold text-emerald-600 shadow-sm"
            : "flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white shadow-sm"
        }
      >
        N
      </span>
      {!collapsed && (
        <span
          className={
            light
              ? "whitespace-nowrap text-lg font-semibold tracking-tight text-white"
              : "whitespace-nowrap text-lg font-semibold tracking-tight text-ink"
          }
        >
          NBI{" "}
          <span className={light ? "font-normal text-white/80" : "font-normal text-muted"}>
            Merchant Portal
          </span>
        </span>
      )}
    </span>
  );

  if (!linkTo) return content;
  return (
    <Link
      href={linkTo}
      className={
        light
          ? "rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          : "rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600"
      }
    >
      {content}
    </Link>
  );
}