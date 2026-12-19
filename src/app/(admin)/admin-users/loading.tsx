export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-black/10" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-black/5" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded-lg bg-black/10" />
      </div>

      <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
        <div className="space-y-4">
          <div className="h-10 w-full animate-pulse rounded-lg bg-black/5" />
          <div className="h-12 w-full animate-pulse rounded-lg bg-black/10" />
          <div className="h-12 w-full animate-pulse rounded-lg bg-black/5" />
          <div className="h-12 w-full animate-pulse rounded-lg bg-black/5" />
        </div>
      </div>
    </div>
  );
}