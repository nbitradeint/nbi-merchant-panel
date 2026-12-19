"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type SelectOption = {
  value: string;
  label: string;
};

type Props = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  onSearchChange?: (query: string) => void;
};

export function SearchableSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  disabled = false,
  loading = false,
  error,
  onSearchChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const handleSearch = (text: string) => {
    setQuery(text);
    onSearchChange?.(text);
  };

  const visibleOptions = onSearchChange
    ? options
    : options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div ref={containerRef} className="w-full space-y-1.5">
      {label && <span className="block text-sm font-medium text-ink">{label}</span>}

      {/* Relative wrapper ONLY around trigger + dropdown so error message sits cleanly */}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            "flex h-11 w-full cursor-pointer items-center justify-between rounded-lg border bg-surface px-3.5 text-left text-sm transition-all",
            open
              ? "border-emerald-600 ring-2 ring-emerald-600/15"
              : error
              ? "border-red-600"
              : "border-line hover:border-muted/50",
            disabled && "cursor-not-allowed bg-canvas opacity-55"
          )}
        >
          <span className={cn("truncate", selected ? "font-medium text-ink" : "text-muted/70")}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            size={16}
            className={cn("shrink-0 text-muted transition-transform duration-150", open && "rotate-180 text-emerald-600")}
          />
        </button>

        {open && !disabled && (
          <div className="absolute left-0 top-full z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-line/80 bg-surface shadow-xl ring-1 ring-black/5">
            {/* Minimal Figma-style search header */}
            <div className="flex items-center gap-2 border-b border-line px-3 py-2">
              <Search size={14} className="shrink-0 text-muted" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear"
                  onClick={() => handleSearch("")}
                  className="cursor-pointer rounded p-0.5 text-muted hover:bg-hover hover:text-ink"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Clean Option List */}
            <ul className="max-h-56 space-y-0.5 overflow-y-auto p-1.5">
              {loading ? (
                <li className="px-3 py-5 text-center text-xs text-muted">Searching...</li>
              ) : visibleOptions.length === 0 ? (
                <li className="px-3 py-5 text-center text-xs text-muted">No matching results</li>
              ) : (
                visibleOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <li key={opt.value}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(opt.value);
                          setOpen(false);
                          handleSearch("");
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                          isSelected
                            ? "bg-emerald-50 font-medium text-emerald-700"
                            : "text-ink hover:bg-hover"
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && <Check size={14} className="shrink-0 text-emerald-600" />}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}