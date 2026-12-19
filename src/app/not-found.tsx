import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <h2 className="text-2xl font-semibold text-ink">Page not found</h2>
      <p className="text-sm text-muted">The page you are looking for does not exist.</p>
      <Link
        href="/merchants"
        className="mt-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}