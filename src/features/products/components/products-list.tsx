"use client";

import { Heart, Package, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { RefreshButton } from "@/components/ui/refresh-button";
import { SearchInput } from "@/components/ui/search-input";
import { StatusToggle } from "@/components/ui/status-toggle";
import { Thumb } from "@/components/ui/thumb";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getProductImageUrl } from "../api";
import {
  fetchProductsPage,
  setProductPage,
  setProductSearch,
  updateProductStatusThunk,
} from "../slice";
import { ProductDialog } from "./product-dialog";
import { ProductsTable } from "./products-table";
import { getProductMerchantId, getProductTypeId, type IProduct } from "../types";

export function ProductsList({ merchantId = "" }: { merchantId?: string }) {
  const dispatch = useAppDispatch();

  const { items: products, page, limit, total, totalPages, search, lastQueryKey, loading, error } =
    useAppSelector((state) => state.products);
  const allMerchants = useAppSelector((state) => state.merchants.allMerchants);
  const {
    types: allTypes,
    categories: allCategories,
    subCategories: allSubCategories,
  } = useAppSelector((state) => state.typesManagement);

  const debouncedSearch = useDebouncedValue(search, 300);
  // The slice must build lastQueryKey in this same format
  const currentQueryKey = `${merchantId}:${page}:${limit}:${debouncedSearch.trim()}`;
  const [editing, setEditing] = useState<IProduct | null>(null);
  const [togglingFavIds, setTogglingFavIds] = useState<Record<string, boolean>>({});

  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");

  // Quick stock filters work on the products of the current page
  const isOut = (p: IProduct) => (p.stock?.quantity ?? 0) <= 0;
  const isLow = (p: IProduct) => !isOut(p) && p.stock?.quantity <= (p.stock?.low_stock_alert ?? 0);
  const rows = products.filter((p) =>
    stockFilter === "low" ? isLow(p) : stockFilter === "out" ? isOut(p) : true
  );
  const stockTabs = [
    { id: "all", label: "All", count: products.length },
    { id: "low", label: "Low stock", count: products.filter(isLow).length },
    { id: "out", label: "Out of stock", count: products.filter(isOut).length },
  ] as const;

  const emptyMessage =
    stockFilter !== "all"
      ? "No products with this stock status on this page."
      : search
        ? "No products match your search."
        : "No products found.";

  const renderStock = (p: IProduct) => (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        isOut(p)
          ? "bg-red-500/10 text-red-600"
          : isLow(p)
            ? "bg-amber-500/10 text-amber-600"
            : "bg-[#16a34a]/10 text-[#16a34a]"
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {isOut(p) ? "Out of stock" : `${p.stock.quantity} ${isLow(p) ? "left" : "in stock"}`}
    </span>
  );

  const loadProducts = () =>
    dispatch(fetchProductsPage({ page, limit, search: debouncedSearch, merchantId }));

  useEffect(() => {
    if (lastQueryKey === currentQueryKey) return;

    // Go back to page 1 when the merchant changes
    if (lastQueryKey && !lastQueryKey.startsWith(`${merchantId}:`) && page !== 1) {
      dispatch(setProductPage(1));
      return;
    }

    void dispatch(fetchProductsPage({ page, limit, search: debouncedSearch, merchantId }));
  }, [dispatch, page, limit, debouncedSearch, merchantId, lastQueryKey, currentQueryKey]);

   const handleToggleProductActive = async (p: IProduct, nextActive: boolean) => {
    if (!p._id) return;

    if (nextActive) {
      const merchantId = getProductMerchantId(p.merchant_id);
      const merchant = allMerchants.find((m) => m._id === merchantId);
      if (merchant && (merchant.is_active === false || merchant.is_banned || merchant.is_closed)) {
        toast.error(
          `Cannot activate "${p.product_title}" because merchant "${merchant.shop_name}" is inactive or banned.`
        );
        return;
      }

      const typeId = getProductTypeId(p.type_id);
      const typeObj = allTypes.find((t) => t.id === typeId);
      if (typeObj && !typeObj.isActive) {
        toast.error(
          `Cannot activate "${p.product_title}" because Product Type "${typeObj.name}" is inactive.`
        );
        return;
      }

      const catObj = allCategories.find((c) => c.id === p.product_category);
      if (catObj && !catObj.isActive) {
        toast.error(
          `Cannot activate "${p.product_title}" because Category "${catObj.name}" is inactive.`
        );
        return;
      }

      const subObj = allSubCategories.find((s) => s.id === p.product_subcategory);
      if (subObj && !subObj.isActive) {
        toast.error(
          `Cannot activate "${p.product_title}" because Sub-Category "${subObj.name}" is inactive.`
        );
        return;
      }
    }

    await dispatch(
      updateProductStatusThunk({
        id: p._id,
        flags: {
          favourite_product_by_merchant: Boolean(p.favourite_product_by_merchant),
          favourite_product_by_nbi: Boolean(p.favourite_product_by_nbi),
          show_on_web: p.show_on_web ?? true,
          is_active: nextActive,
        },
      })
    ).unwrap();
  };

  const handleToggleFavoriteByNbi = async (p: IProduct) => {
    const id = p._id;
    if (!id || togglingFavIds[id]) return;

    const nextFav = !p.favourite_product_by_merchant;
    setTogglingFavIds((prev) => ({ ...prev, [id]: true }));
    try {
      await dispatch(
        updateProductStatusThunk({
          id,
          flags: {
            favourite_product_by_merchant: nextFav,
            favourite_product_by_nbi: Boolean(p.favourite_product_by_nbi),
            show_on_web: p.show_on_web ?? true,
            is_active: p.is_active ?? true,
          },
        })
      ).unwrap();
      toast.success(
        nextFav
          ? `"${p.product_title}" added to Favorite by Merchant`
          : `"${p.product_title}" removed from Favorite by Merchant`
      );
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to update Favorite by Merchant");
    } finally {
      setTogglingFavIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const renderFavoriteButton = (p: IProduct) => {
    const isFav = Boolean(p.favourite_product_by_merchant);
    const isBusy = Boolean(p._id && togglingFavIds[p._id]);

    return (
      <button
        type="button"
        disabled={isBusy}
        onClick={() => void handleToggleFavoriteByNbi(p)}
        title={isFav ? "Remove from Favorite by Merchant" : "Add to Favorite by Merchant"}
        aria-label={isFav ? "Remove from Favorite by Merchant" : "Add to Favorite by Merchant"}
        aria-pressed={isFav}
        className={cn(
          "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-all active:scale-90 disabled:cursor-not-allowed disabled:opacity-50 max-md:size-10 max-md:rounded-full",
          isFav
            ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
            : "border-line bg-surface text-muted hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-500"
        )}
      >
        <Heart size={15} className={cn("transition-transform", isFav && "scale-105 fill-rose-500 text-rose-500")} />
      </button>
    );
  };

  const renderStatus = (p: IProduct) => (
    <StatusToggle
      checked={p.is_active ?? true}
      itemName={p.product_title}
      showLabel
      onToggle={(is_active) => handleToggleProductActive(p, is_active)}
    />
  );

  const productIdentity = (p: IProduct) => (
    <div className="flex min-w-0 items-center gap-3">
      <Thumb src={getProductImageUrl(p.web_img)} name={p.product_title} />
      <div className="min-w-0">
        <p className="truncate font-medium text-ink">{p.product_title}</p>
        <p className="truncate font-mono text-xs text-muted">{p.barcode || p.product_slug || "-"}</p>
      </div>
    </div>
  );

  const pagination = (
    <Pagination
      page={page}
      totalPages={totalPages}
      total={total}
      limit={limit}
      disabled={loading}
      onChange={(nextPage) => dispatch(setProductPage(nextPage))}
    />
  );

  return (
    <>
      <PageHeader
        title="All Products"
        description="View, edit, activate, or deactivate products."
        action={
          <RefreshButton
            size="md"
            label="Refresh"
            isRefreshing={loading && products.length > 0}
            onRefresh={async () => {
              await loadProducts();
            }}
          />
        }
      />

      <div className="mb-3 flex flex-col gap-3 md:mb-4 md:rounded-2xl md:border md:border-line md:bg-surface md:p-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => dispatch(setProductSearch(val))}
          placeholder="Search title, barcode, slug..."
          ariaLabel="Search products"
        />
        <div
          role="group"
          aria-label="Filter this page by stock"
          className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:gap-1 md:rounded-xl md:bg-hover md:p-1"
        >
          {stockTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={stockFilter === tab.id}
              onClick={() => setStockFilter(tab.id)}
              className={cn(
                "flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#16a34a] md:rounded-lg md:px-3 md:py-1.5",
                stockFilter === tab.id
                  ? "bg-[#1d4ed8] text-white shadow-md shadow-[#1d4ed8]/30"
                  : "text-muted hover:text-ink max-md:border max-md:border-line max-md:bg-surface"
              )}
            >
              {tab.label}
              <span className="text-xs tabular-nums opacity-75">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mb-2 px-1 text-sm text-muted">
        Showing {rows.length} of {total} products
      </p>

      {loading && products.length === 0 ? (
        <div className="space-y-3 md:rounded-2xl md:border md:border-line md:bg-surface md:p-6">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-hover md:h-12 md:rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
          <Package size={28} className="mx-auto mb-2 text-muted" />
          <p className="mb-3 text-sm text-red-600">{error}</p>
          <Button size="sm" variant="secondary" onClick={() => void loadProducts()}>
            Try Again
          </Button>
        </div>
      ) : (
        <>
          {/* Mobile: app-style cards */}
          <div className="md:hidden">
            {rows.length === 0 ? (
              <p className="py-14 text-center text-sm text-muted">{emptyMessage}</p>
            ) : (
              <ul className="space-y-3">
                {rows.map((p) => (
                  <li key={p._id} className="rounded-3xl border border-line bg-surface p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">{productIdentity(p)}</div>
                      {renderFavoriteButton(p)}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {renderStock(p)}
                      {renderStatus(p)}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditing(p)}
                      className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-hover text-sm font-semibold text-ink active:scale-[0.98]"
                    >
                      <Pencil size={15} /> Edit product
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {pagination}
          </div>

          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-sm md:block">
            <ProductsTable
              rows={rows}
              emptyMessage={emptyMessage}
              renderIdentity={productIdentity}
              renderStock={renderStock}
              renderStatus={renderStatus}
              renderFavorite={renderFavoriteButton}
              onEdit={setEditing}
            />
            {pagination}
          </div>
        </>
      )}

      <ProductDialog product={editing} onClose={() => setEditing(null)} />
    </>
  );
}