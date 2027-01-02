"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Pencil } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { IProduct } from "../types";

type SortKey = "name" | "price" | "stock";

const sortValue: Record<SortKey, (p: IProduct) => string | number> = {
  name: (p) => p.product_title.toLowerCase(),
  price: (p) => p.retail?.sale_price ?? p.retail?.price ?? 0,
  stock: (p) => p.stock?.quantity ?? 0,
};

export function ProductsTable({
  rows,
  emptyMessage,
  renderIdentity,
  renderStock,
  renderStatus,
  renderFavorite,
  onEdit,
}: {
  rows: IProduct[];
  emptyMessage: string;
  renderIdentity: (p: IProduct) => ReactNode;
  renderStock: (p: IProduct) => ReactNode;
  renderStatus: (p: IProduct) => ReactNode;
  renderFavorite: (p: IProduct) => ReactNode;
  onEdit: (p: IProduct) => void;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);

  // Sorts the products of the current page only
  const sorted = sort
    ? [...rows].sort((a, b) => {
        const x = sortValue[sort.key](a);
        const y = sortValue[sort.key](b);
        return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
      })
    : rows;

  // ascending -> descending -> original order
  const cycle = (key: SortKey) =>
    setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null));

  const sortHeader = (key: SortKey, label: string) => {
    const active = sort?.key === key;
    const Icon = !active ? ArrowUpDown : sort.dir === 1 ? ArrowUp : ArrowDown;
    return (
      <th
        aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
        className="px-4 py-3 text-left"
      >
        <button
          type="button"
          onClick={() => cycle(key)}
          title="Sort this page"
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-[#16a34a]",
            active && "text-[#1d4ed8]"
          )}
        >
          {label}
          <Icon size={13} />
        </button>
      </th>
    );
  };

  const price = (p: IProduct) => (
    <div className="whitespace-nowrap">
      <p className="text-base font-semibold tabular-nums text-ink">৳{sortValue.price(p)}</p>
      {(p.retail?.less_amount ?? 0) > 0 && (
        <p className="text-xs tabular-nums text-muted line-through">৳{p.retail.price}</p>
      )}
    </div>
  );

  const wholesale = (p: IProduct) =>
    p.wholesale?.enabled ? (
      <span className="whitespace-nowrap rounded-full bg-[#1d4ed8]/10 px-2.5 py-1 text-xs font-semibold text-[#1d4ed8]">
        ৳{p.wholesale.price} · {p.wholesale.min_quantity}+
      </span>
    ) : (
      <span className="whitespace-nowrap text-xs text-muted">Retail only</span>
    );

  const editButton = (p: IProduct) => (
    <button
      type="button"
      onClick={() => onEdit(p)}
      aria-label={`Edit ${p.product_title}`}
      title="Edit"
      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl bg-hover text-muted transition-all duration-200 hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-2 focus-visible:outline-[#16a34a] group-hover:text-[#1d4ed8] group-hover:hover:text-white"
    >
      <Pencil size={15} />
    </button>
  );

  const key = (p: IProduct) => p._id || p.product_slug || p.product_title;

  if (rows.length === 0) {
    return <p className="px-6 py-14 text-center text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-hover text-muted">
            <tr>
              {sortHeader("name", "Product")}
              {sortHeader("price", "Retail price")}
              {sortHeader("stock", "Stock")}
              <th className="px-4 py-3 text-left font-medium">Wholesale</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="whitespace-nowrap px-4 py-3 text-center font-medium">
                Favorite by Merchant
              </th>
              <th className="px-4 py-3 text-right font-medium">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sorted.map((p) => (
              <tr key={key(p)} className="group transition-colors duration-200 hover:bg-[#1d4ed8]/5">
                <td className="max-w-xs px-4 py-3 shadow-[inset_0_0_0_#1d4ed8] transition-shadow duration-300 group-hover:shadow-[inset_4px_0_0_#1d4ed8]">
                  <div
                    className={cn(
                      "transition-all duration-300 group-hover:translate-x-1 motion-reduce:transform-none",
                      p.is_active === false && "opacity-50"
                    )}
                  >
                    {renderIdentity(p)}
                  </div>
                </td>
                <td className="px-4 py-3">{price(p)}</td>
                <td className="px-4 py-3">{renderStock(p)}</td>
                <td className="px-4 py-3">{wholesale(p)}</td>
                <td className="whitespace-nowrap px-4 py-3">{renderStatus(p)}</td>
                <td className="px-4 py-3 text-center">{renderFavorite(p)}</td>
                <td className="px-4 py-3 text-right">{editButton(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line md:hidden">
        {sorted.map((p) => (
          <li key={key(p)} className="group space-y-3 p-4">
            {renderIdentity(p)}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {price(p)}
              {renderStock(p)}
              {wholesale(p)}
            </div>
            <div className="flex items-center justify-between gap-2">
              {renderStatus(p)}
              <div className="flex items-center gap-2">
                {renderFavorite(p)}
                {editButton(p)}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}