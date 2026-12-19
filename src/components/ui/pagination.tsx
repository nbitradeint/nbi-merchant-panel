"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

type Props = {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onChange: (page: number) => void;
  disabled?: boolean;
};

function getPageNumbers(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (page > 3) pages.push("ellipsis");

  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (page < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function Pagination({ page, totalPages, total, limit, onChange, disabled }: Props) {
  if (total === 0) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pages = getPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-muted"
    >
      <span>
        {from}-{to} of {total}
      </span>

      <ul className="flex items-center gap-1">
        <li>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Previous page"
            disabled={disabled || page <= 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft size={14} />
          </Button>
        </li>

        {pages.map((item, idx) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${idx}`} aria-hidden className="px-1 text-muted">
              <MoreHorizontal size={14} />
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === page ? "page" : undefined}
                disabled={disabled}
                onClick={() => onChange(item)}
                className={cn(
                  "flex size-7 cursor-pointer items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors",
                  item === page
                    ? "border border-emerald-600 bg-emerald-50 text-emerald-700"
                    : "text-ink hover:bg-hover",
                  disabled && "cursor-not-allowed opacity-50"
                )}
              >
                {item}
              </button>
            </li>
          )
        )}

        <li>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Next page"
            disabled={disabled || page >= totalPages}
            onClick={() => onChange(page + 1)}
          >
            <ChevronRight size={14} />
          </Button>
        </li>
      </ul>
    </nav>
  );
}