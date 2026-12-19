"use client";

import { Heart, Package, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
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
import type { IProduct } from "../types";
import { ProductDialog } from "./product-dialog";

export function ProductsList() {
  const dispatch = useAppDispatch();
  const {
    items: products,
    page,
    limit,
    total,
    totalPages,
    search,
    lastQueryKey,
    loading,
    error,
  } = useAppSelector((state) => state.products);
  const allMerchants = useAppSelector((state) => state.merchants.allMerchants);
  const {
    types: allTypes,
    categories: allCategories,
    subCategories: allSubCategories,
  } = useAppSelector((state) => state.typesManagement);

  const debouncedSearch = useDebouncedValue(search, 300);
  const currentQueryKey = `${page}:${limit}:${debouncedSearch.trim()}`;
  const [editing, setEditing] = useState<IProduct | null>(null);
  const [togglingFavIds, setTogglingFavIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (lastQueryKey === currentQueryKey) return;
    void dispatch(fetchProductsPage({ page, limit, search: debouncedSearch }));
  }, [dispatch, page, limit, debouncedSearch, lastQueryKey, currentQueryKey]);

  const handleToggleProductActive = async (p: IProduct, nextActive: boolean) => {
    if (!p._id) return;

    if (nextActive) {
      const merchant = allMerchants.find((m) => m._id === p.merchant_id);
      if (merchant && (merchant.is_active === false || merchant.is_banned || merchant.is_closed)) {
        toast.error(
          `Cannot activate "${p.product_title}" because merchant "${merchant.shop_name}" is inactive or banned.`
        );
        return;
      }

      const typeObj = allTypes.find((t) => t.id === p.type_id);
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

    const nextFav = !p.favourite_product_by_nbi;
    setTogglingFavIds((prev) => ({ ...prev, [id]: true }));
    try {
      await dispatch(
        updateProductStatusThunk({
          id,
          flags: {
            favourite_product_by_merchant: Boolean(p.favourite_product_by_merchant),
            favourite_product_by_nbi: nextFav,
            show_on_web: p.show_on_web ?? true,
            is_active: p.is_active ?? true,
          },
        })
      ).unwrap();
      toast.success(
        nextFav
          ? `"${p.product_title}" added to Favorite by NBI`
          : `"${p.product_title}" removed from Favorite by NBI`
      );
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to update Favorite by NBI");
    } finally {
      setTogglingFavIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const renderFavoriteButton = (p: IProduct) => {
    const isFav = Boolean(p.favourite_product_by_nbi);
    const isBusy = Boolean(p._id && togglingFavIds[p._id]);

    return (
      <button
        type="button"
        disabled={isBusy}
        onClick={() => void handleToggleFavoriteByNbi(p)}
        title={isFav ? "Remove from Favorite by NBI" : "Add to Favorite by NBI"}
        aria-label={isFav ? "Remove from Favorite by NBI" : "Add to Favorite by NBI"}
        aria-pressed={isFav}
        className={cn(
          "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border transition-all disabled:cursor-not-allowed disabled:opacity-50",
          isFav
            ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
            : "border-line bg-surface text-muted hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-500"
        )}
      >
        <Heart
          size={15}
          className={cn("transition-transform", isFav && "scale-105 fill-rose-500 text-rose-500")}
        />
      </button>
    );
  };

  const productIdentity = (p: IProduct) => (
    <div className="flex min-w-0 items-center gap-3">
      <Thumb src={getProductImageUrl(p.web_img)} name={p.product_title} />
      <div className="min-w-0">
        <p className="truncate font-medium text-ink">{p.product_title}</p>
        <p className="truncate font-mono text-xs text-muted">
          {p.barcode || p.product_slug || "-"}
        </p>
      </div>
    </div>
  );

  const columns: Column<IProduct>[] = [
    { header: "Product", cell: productIdentity },
    {
      header: "Retail Price",
      cell: (p) => (
        <div className="whitespace-nowrap">
          <span className="font-medium text-ink">
            ৳{p.retail?.sale_price ?? p.retail?.price ?? 0}
          </span>
          {(p.retail?.less_amount ?? 0) > 0 && (
            <span className="ml-1.5 text-xs text-muted line-through">৳{p.retail.price}</span>
          )}
        </div>
      ),
      className: "whitespace-nowrap",
    },
    {
      header: "Stock",
      cell: (p) => (
        <span
          className={
            p.stock?.quantity <= (p.stock?.low_stock_alert ?? 0)
              ? "font-medium text-red-600"
              : "text-ink"
          }
        >
          {p.stock?.quantity ?? 0}
        </span>
      ),
      className: "whitespace-nowrap",
    },
    {
      header: "Wholesale",
      cell: (p) =>
        p.wholesale?.enabled ? (
          <Badge variant="success">
            ৳{p.wholesale.price} ({p.wholesale.min_quantity}+)
          </Badge>
        ) : (
          <Badge>Retail Only</Badge>
        ),
      className: "whitespace-nowrap",
    },
    {
      header: "Status",
      cell: (p) => (
        <StatusToggle
          checked={p.is_active ?? true}
          itemName={p.product_title}
          showLabel
          onToggle={(is_active) => handleToggleProductActive(p, is_active)}
        />
      ),
      className: "whitespace-nowrap",
    },
    {
      header: "Favorite by NBI",
      cell: renderFavoriteButton,
      className: "whitespace-nowrap text-center",
    },
    {
      header: "Actions",
      cell: (p) => (
        <div className="flex justify-end">
          <Button size="sm" variant="secondary" onClick={() => setEditing(p)}>
            <Pencil size={14} /> Edit
          </Button>
        </div>
      ),
      className: "whitespace-nowrap text-right",
    },
  ];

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
              await dispatch(fetchProductsPage({ page, limit, search: debouncedSearch }));
            }}
          />
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => dispatch(setProductSearch(val))}
          placeholder="Search title, barcode, slug..."
          ariaLabel="Search products"
        />
        <p className="text-sm text-muted">
          Showing {products.length} of {total} products
        </p>
      </div>

      {loading && products.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-6">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-hover" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
          <Package size={28} className="mx-auto mb-2 text-muted" />
          <p className="mb-3 text-sm text-red-600">{error}</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void dispatch(fetchProductsPage({ page, limit, search: debouncedSearch }))}
          >
            Try Again
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <DataTable
            rows={products}
            columns={columns}
            rowKey={(p) => p._id || p.product_slug || p.product_title}
            emptyMessage={search ? "No products match your search." : "No products found."}
            renderCard={(p) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  {productIdentity(p)}
                  <div className="flex items-center gap-2">
                    {renderFavoriteButton(p)}
                    <StatusToggle
                      checked={p.is_active ?? true}
                      itemName={p.product_title}
                      showLabel
                      onToggle={(is_active) => handleToggleProductActive(p, is_active)}
                    />
                  </div>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">Retail Price</dt>
                  <dd className="text-ink">৳{p.retail?.sale_price ?? p.retail?.price ?? 0}</dd>
                  <dt className="text-muted">Stock</dt>
                  <dd className="text-ink">{p.stock?.quantity ?? 0}</dd>
                  <dt className="text-muted">Wholesale</dt>
                  <dd className="text-ink">
                    {p.wholesale?.enabled
                      ? `৳${p.wholesale.price} (${p.wholesale.min_quantity}+)`
                      : "Retail Only"}
                  </dd>
                </dl>
                <div className="flex justify-end pt-1">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(p)}>
                    <Pencil size={14} /> Edit
                  </Button>
                </div>
              </div>
            )}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            disabled={loading}
            onChange={(nextPage) => dispatch(setProductPage(nextPage))}
          />
        </div>
      )}

      <ProductDialog product={editing} onClose={() => setEditing(null)} />
    </>
  );
}