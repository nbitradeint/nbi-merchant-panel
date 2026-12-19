"use client";

import { Plus, Search, SquarePen } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { RefreshButton } from "@/components/ui/refresh-button";
import { StatusToggle } from "@/components/ui/status-toggle";
import { Thumb } from "@/components/ui/thumb";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { LEVEL_CONFIG } from "../levels";
import { fetchCatalogLevel, toggleCatalogActiveThunk } from "../slice";
import type { CatalogItem, CatalogLevel } from "../types";

export function CatalogPanel({
  level,
  onAdd,
  onEdit,
}: {
  level: CatalogLevel;
  onAdd: () => void;
  onEdit: (item: CatalogItem) => void;
}) {
  const dispatch = useAppDispatch();
  const cfg = LEVEL_CONFIG[level];

  const allItems = useAppSelector((s) =>
    level === "types"
      ? s.typesManagement.types
      : level === "categories"
      ? s.typesManagement.categories
      : s.typesManagement.subCategories
  );
  const loading = useAppSelector((s) => s.typesManagement.loading[level]);
  const error = useAppSelector((s) => s.typesManagement.error[level]);

  useEffect(() => {
    if (allItems.length === 0) {
      void dispatch(fetchCatalogLevel(level));
    }
  }, [dispatch, level, allItems.length]);

  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim());
  const [paging, setPaging] = useState({ search: "", page: 1 });
  const rawPage = paging.search === debounced ? paging.page : 1;

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (i) => i.name.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)
    );
  }, [allItems, debounced]);

  const limit = cfg.pageSize;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(1, rawPage), totalPages);
  const pageItems = useMemo(
    () => filtered.slice((page - 1) * limit, page * limit),
    [filtered, page, limit]
  );

  const refreshing = loading && allItems.length > 0;

  return (
    <section className="flex flex-col rounded-xl border border-line bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">{cfg.title}</h2>
          <p className="text-xs text-muted">
            {`${total} ${total === 1 ? "item" : "items"}`}
          </p>
          <RefreshButton
            size="sm"
            isRefreshing={refreshing}
            onRefresh={async () => {
              await dispatch(fetchCatalogLevel(level));
            }}
          />
        </div>
        <Button size="sm" onClick={onAdd}>
          <Plus size={14} /> Add {cfg.singular.toLowerCase()}
        </Button>
      </header>

      <div className="relative px-4 pb-3 pt-3">
        <Search size={16} className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-muted" />
        <Input
          type="search"
          aria-label={`Search ${cfg.title.toLowerCase()}`}
          placeholder="Search by name or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div
        className={cn(
          "h-[480px] overflow-y-auto border-t border-line p-2 transition-opacity",
          refreshing && "opacity-60"
        )}
        aria-busy={loading}
      >
        {loading && allItems.length === 0 ? (
          <div className="space-y-2 p-1">
            {[0, 1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 animate-pulse rounded-lg bg-hover" />
            ))}
          </div>
        ) : error && allItems.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="mb-3 text-sm text-danger">{error}</p>
            <Button size="sm" variant="secondary" onClick={() => void dispatch(fetchCatalogLevel(level))}>
              Try again
            </Button>
          </div>
        ) : pageItems.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-muted">
            {debounced
              ? `Nothing matches “${debounced}”.`
              : `No ${cfg.title.toLowerCase()} yet. Use “Add ${cfg.singular.toLowerCase()}”.`}
          </p>
        ) : (
          <ul className="space-y-1">
            {pageItems.map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-hover">
                <Thumb src={item.imageUrl} name={item.name} />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", item.isActive ? "text-ink" : "text-muted")}>
                    {item.name}
                  </p>
                  <p className="truncate font-mono text-xs text-muted" title={item.id}>
                    #{item.id.slice(-8)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Edit ${item.name}`}
                  onClick={() => onEdit(item)}
                >
                  <SquarePen size={18} />
                </Button>
                <StatusToggle
                  checked={item.isActive}
                  itemName={item.name}
                  onToggle={(isActive) =>
                    dispatch(toggleCatalogActiveThunk({ level, id: item.id, isActive })).unwrap()
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={limit}
        disabled={refreshing}
        onChange={(next) => setPaging({ search: debounced, page: next })}
      />
    </section>
  );
}