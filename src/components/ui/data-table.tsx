import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  renderCard: (row: T) => ReactNode; // how a row looks on a phone
  emptyMessage?: string;
};

export function DataTable<T>({ rows, columns, rowKey, renderCard, emptyMessage = "Nothing to show yet." }: Props<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface px-6 py-12 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      {/* md and up: table */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs uppercase tracking-wide text-muted">
              <tr>
                {columns.map((c) => (
                  <th key={c.header} scope="col" className={cn("px-2.5 py-3 font-medium", c.className)}>
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dashed divide-line">
              {rows.map((row) => (
                <tr key={rowKey(row)} className="transition-colors hover:bg-slate-100/60">
                  {columns.map((c) => (
                    <td key={c.header} className={cn("px-2.5 py-3 align-middle", c.className)}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* below md: cards */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
            {renderCard(row)}
          </li>
        ))}
      </ul>
    </>
  );
}