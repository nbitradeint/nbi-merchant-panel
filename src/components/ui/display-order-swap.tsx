
"use client";

import { ArrowLeftRight, ArrowUpDown } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/cn";

export interface OrderableItem {
  id: string;
  label: string;
  order: number;
}

export interface DisplayOrderSwapProps<T extends OrderableItem> {
  items: T[];
  onSwap: (from: T, to: T) => void | Promise<void>;
  selectedFromId?: string | null;
  onSelectFromId?: (id: string | null) => void;
  lockFromItem?: boolean;
  title?: string;
  subtitle?: string;
  itemLabel?: string;
  itemPlaceholder?: string;
  targetLabel?: string;
  emptyMessage?: string;
  pickHint?: string;
  disabled?: boolean;
  isSwapping?: boolean;
  topSlot?: React.ReactNode;
  className?: string;
}

export function DisplayOrderSwap<T extends OrderableItem>({
  items,
  onSwap,
  selectedFromId,
  onSelectFromId,
  lockFromItem = false,
  title = "Change Display Order",
  subtitle = "Direct change position",
  itemLabel = "Pick Item #",
  itemPlaceholder = "Select item...",
  targetLabel = "Change position With #",
  emptyMessage = "Needs at least 2 items to change position order.",
  pickHint = "Pick an item above (or click a row) to see available numbers.",
  disabled = false,
  isSwapping = false,
  topSlot,
  className,
}: DisplayOrderSwapProps<T>) {
  const selectId = useId();
  const [internalFromId, setInternalFromId] = useState<string | null>(null);
  const [toId, setToId] = useState<string | null>(null);

  const isControlled = selectedFromId !== undefined;
  const fromId = isControlled ? selectedFromId : internalFromId;

  const setFromId = (next: string | null) => {
    if (!isControlled) setInternalFromId(next);
    onSelectFromId?.(next);
    setToId(null);
  };

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.order - b.order),
    [items]
  );

  const canSwap = sortedItems.length >= 2;

  const fromItem = useMemo(
    () => (canSwap && fromId ? sortedItems.find((i) => i.id === fromId) : undefined),
    [canSwap, sortedItems, fromId]
  );

  const targets = useMemo(
    () => (fromItem ? sortedItems.filter((i) => i.id !== fromItem.id) : []),
    [sortedItems, fromItem]
  );

  const toItem = useMemo(
    () => (toId ? targets.find((i) => i.id === toId) : undefined),
    [targets, toId]
  );

  const handleSwap = async () => {
    if (!fromItem || !toItem || disabled || isSwapping) return;
    await onSwap(fromItem, toItem);
    setToId(null);
  };

  return (
    <div
      className={cn(
        "flex flex-col border-t border-line bg-canvas/50 p-3 sm:border-t-0",
        className
      )}
    >
      <div className="mb-3 flex items-center gap-1.5">
        <ArrowUpDown size={14} className="shrink-0 text-emerald-700" />
        <div className="min-w-0">
          <h3 className="truncate text-xs font-semibold text-ink">{title}</h3>
          <p className="truncate text-[11px] text-muted">{subtitle}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5">
        {topSlot}

        {/* Always visible so 2-field layouts (Category + Sub-Category) stay consistent */}
        {lockFromItem && fromItem ? (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink">{itemLabel}</p>
            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-600 font-mono text-xs font-semibold text-white">
                {fromItem.order}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                {fromItem.label}
              </span>
              <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                Selected
              </span>
            </div>
          </div>
        ) : (
          <Select
            id={selectId}
            label={itemLabel}
            disabled={disabled || isSwapping || !canSwap}
            value={fromItem ? fromItem.id : ""}
            onChange={(e) => setFromId(e.target.value || null)}
          >
            <option value="">{itemPlaceholder}</option>
            {sortedItems.map((item) => (
              <option key={item.id} value={item.id}>
                #{item.order} — {item.label}
              </option>
            ))}
          </Select>
        )}

        {/* Scrollable N - 1 Target Numbers Box */}
        <div className="flex min-h-0 flex-1 flex-col space-y-1.5">
          <p className="text-xs font-medium text-ink">
            {targetLabel} {fromItem ? `(${targets.length} slots)` : ""}
          </p>

          {!canSwap ? (
            <p className="rounded-lg border border-dashed border-line bg-surface p-3 text-center text-[11px] text-muted">
              {emptyMessage}
            </p>
          ) : !fromItem ? (
            <p className="rounded-lg border border-dashed border-line bg-surface p-3 text-center text-[11px] text-muted">
              {pickHint}
            </p>
          ) : (
            <div className="min-h-[100px] flex-1 overflow-y-auto overscroll-contain rounded-lg border border-line bg-surface p-1.5">
              <div className="space-y-1">
                {targets.map((target) => {
                      const picked = toItem?.id === target.id;
                      return (
                        <button
                          key={target.id}
                          type="button"
                          disabled={disabled || isSwapping}
                          onClick={() => setToId(target.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        picked
                          ? "bg-emerald-600 font-medium text-white"
                          : "text-ink hover:bg-hover"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold",
                          picked
                            ? "bg-white/20 text-white"
                            : "bg-emerald-50 text-emerald-700"
                        )}
                      >
                        {target.order}
                      </span>
                      <span className="truncate">{target.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Button
          size="sm"
          className="w-full shrink-0"
          disabled={disabled || isSwapping || !fromItem || !toItem}
          onClick={() => void handleSwap()}
        >
          <ArrowLeftRight size={13} /> {isSwapping ? "Swapping..." : "Change Position Order"}
        </Button>
      </div>
    </div>
  );
}


// Reusing It Anywhere Else (e.g., Products, Banners, Featured Lists)
// Anywhere you have an ordered list, you only need:

// TypeScript
// <DisplayOrderSwap
//   items={banners.map((b) => ({ id: b._id, label: b.title, order: b.display_order }))}
//   onSwap={(from, to) => swapBannerOrder(from.id, to.id)}
// />