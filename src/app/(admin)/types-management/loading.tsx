export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-black/10" />
        <div className="h-4 w-72 animate-pulse rounded-lg bg-black/5" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((col) => (
          <div key={col} className="rounded-xl border border-line bg-surface p-4 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div className="h-6 w-24 animate-pulse rounded bg-black/10" />
              <div className="h-8 w-20 animate-pulse rounded bg-black/10" />
            </div>
            <div className="h-9 w-full animate-pulse rounded bg-black/5" />
            <div className="space-y-2 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-lg bg-black/5" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
