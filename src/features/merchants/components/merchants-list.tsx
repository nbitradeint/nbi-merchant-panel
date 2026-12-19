"use client";

import { Info, Pencil, Plus, RefreshCw, Search, SquarePen, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Thumb } from "@/components/ui/thumb";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BanDialog } from "@/components/ui/ban-dialog";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { StatusToggle } from "@/components/ui/status-toggle";
import { ProductForm } from "@/features/products/components/product-form";
import { createProductThunk } from "@/features/products/slice";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getMerchantImageUrl, updateMerchant } from "../api";
import {
  fetchMerchantsPage,
  setMerchantPage,
  setMerchantSearch,
  setMerchantSellerType,
  upsertMerchantInState,
} from "../slice";
import type { IMerchant, SellerType } from "../types";
import { MerchantDialog } from "./merchant-dialog";

const SELLER_BADGE_VARIANT: Record<SellerType, "default" | "success" | "warning"> = {
  B2C: "default",
  B2B: "warning",
  BOTH: "success",
};

export function MerchantsList() {
  const dispatch = useAppDispatch();
  const { items: merchants, page, limit, total, totalPages, search, sellerType, loading, error } =
    useAppSelector((state) => state.merchants);

  const debouncedSearch = useDebouncedValue(search, 300);

  const [editingMerchant, setEditingMerchant] = useState<IMerchant | null>(null);
  const [banning, setBanning] = useState<IMerchant | null>(null);
  const [addingProductFor, setAddingProductFor] = useState<IMerchant | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);

  useEffect(() => {
    void dispatch(
      fetchMerchantsPage({
        page,
        limit,
        search: debouncedSearch,
        sellerType,
      })
    );
  }, [dispatch, page, limit, debouncedSearch, sellerType]);

  const ban = async (id: string, reason: string) => {
    try {
      await updateMerchant(id, { is_banned: true, banned_resson: reason });
      const target = merchants.find((m) => m._id === id);
      if (target) {
        dispatch(upsertMerchantInState({ ...target, is_banned: true, banned_resson: reason }));
      }
      setBanning(null);
      toast.success("Merchant banned");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to ban merchant");
    }
  };

  const unban = async (m: IMerchant) => {
    if (!m._id) return;
    try {
      await updateMerchant(m._id, { is_banned: false, banned_resson: "" });
      dispatch(upsertMerchantInState({ ...m, is_banned: false, banned_resson: "" }));
      toast.success(`${m.shop_name} unbanned`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to unban merchant");
    }
  };

  const handleSaved = (saved: IMerchant) => {
    dispatch(upsertMerchantInState(saved));
  };

  const handleToggleActive = async (merchant: IMerchant, nextActive: boolean) => {
    if (!merchant._id) return;
    dispatch(upsertMerchantInState({ ...merchant, is_active: nextActive }));
    try {
      await updateMerchant(merchant._id, { is_active: nextActive });
    } catch (err) {
      dispatch(upsertMerchantInState({ ...merchant, is_active: !nextActive }));
      throw err;
    }
  };

  const storeIdentity = (m: IMerchant) => (
    <div className="flex min-w-0 items-center gap-3">
      {/* <Avatar name={m.shop_name || "Store"} /> */}
      <Thumb
        src={getMerchantImageUrl(m.shop_banner_app)}
        name={m.shop_name || "Store"}
        className="size-10 rounded-full"
      />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-ink">{m.shop_name}</p>
          <Badge variant={SELLER_BADGE_VARIANT[m.seller_type] ?? "default"}>
            {m.seller_type}
          </Badge>
        </div>
        <p className="truncate text-xs text-muted">Owner: {m.shop_owner}</p>
      </div>
    </div>
  );

  const formatLocation = (m: IMerchant) => {
    const region = [m.district, m.division].filter((v) => v && v.trim() !== "").join(", ");
    return (
      <div>
        {region && <p className="text-ink">{region}</p>}
        <p className="max-w-xs truncate text-xs text-muted" title={m.shop_address}>
          {m.shop_address || "-"}
        </p>
      </div>
    );
  };

  const statusCell = (m: IMerchant) => {
    if (m.is_banned) {
      return (
        <HoverCard>
          <HoverCardTrigger>
            <Badge variant="danger">
              Banned <Info size={12} className="ml-1" />
            </Badge>
          </HoverCardTrigger>
          <HoverCardContent>
            <p className="font-semibold text-red-600">Ban Reason</p>
            <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-muted">
              {m.banned_resson || "No reason recorded."}
            </p>
          </HoverCardContent>
        </HoverCard>
      );
    }
    if (m.is_closed) return <Badge variant="warning">Closed</Badge>;
    return (
      <StatusToggle
        checked={m.is_active ?? true}
        itemName={m.shop_name}
        showLabel
        onToggle={(val) => handleToggleActive(m, val)}
      />
    );
  };

  const columns: Column<IMerchant>[] = [
    { header: "Store & Owner", cell: storeIdentity, className: "whitespace-nowrap" },
    {
      header: "Contact",
      cell: (m) => (
        <div>
          <p className="font-medium text-ink">{m.contact_no}</p>
          <p className="text-xs text-muted">{m.email || m.alternative_contact_no || "No email"}</p>
        </div>
      ),
      className: "whitespace-nowrap",
    },
    { header: "Location", cell: formatLocation },
    { header: "Status", cell: statusCell, className: "whitespace-nowrap" },
    {
      header: "Actions",
      cell: (m) => {
        const isOperational = (m.is_active ?? true) && !m.is_banned && !m.is_closed;
        return (
          <div className="flex items-center justify-end gap-2">
            {isOperational ? (
              <>
                <Link
                  href={`/add-products?merchantId=${encodeURIComponent(m._id ?? "")}&shopName=${encodeURIComponent(m.shop_name)}`}
                >
                  <Button size="sm" variant="secondary">
                    <Plus size={14} /> Product
                  </Button>
                </Link>
                <Link href={`/add-cat-subcat?merchantId=${m._id}`}>
                  <Button size="sm" variant="secondary">
                    <Plus size={14} /> Cat / Sub-cat
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Button size="sm" variant="secondary" disabled title="Activate merchant first">
                  <Plus size={14} /> Product
                </Button>
                <Button size="sm" variant="secondary" disabled title="Activate merchant first">
                  <Plus size={14} /> Cat / Sub-cat
                </Button>
              </>
            )}
            <Button size="sm" variant="secondary" onClick={() => setEditingMerchant(m)}>
              <SquarePen size={18} />
            </Button>
            {m.is_banned ? (
              <Button
                size="sm"
                className="w-16 justify-center"
                variant="secondary"
                onClick={() => void unban(m)}
              >
                Unban
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-16 justify-center"
                variant="danger-soft"
                onClick={() => setBanning(m)}
              >
                Ban
              </Button>
            )}
          </div>
        );
      },
      className: "whitespace-nowrap text-right",
    },
  ];

  return (
    <>
      <PageHeader
        title="Merchant Info"
        description="View registered stores, owners, seller types (B2C/B2B), and edit merchant information."
        action={
          <Button
            variant="secondary"
            onClick={() =>
              void dispatch(
                fetchMerchantsPage({ page, limit, search: debouncedSearch, sellerType })
              )
            }
            disabled={loading}
          >
            <RefreshCw size={16} className={cn(loading && "animate-spin")} /> Refresh
          </Button>
        }
      />

      {/* Search & Seller Type Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <Input
              type="search"
              aria-label="Search merchants"
              placeholder="Search shop, owner, phone, district…"
              value={search}
              onChange={(e) => dispatch(setMerchantSearch(e.target.value))}
              className="pl-9"
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              aria-label="Filter by seller type"
              value={sellerType}
              onChange={(e) => dispatch(setMerchantSellerType(e.target.value as SellerType | "ALL"))}
            >
              <option value="ALL">All Seller Types</option>
              <option value="B2C">B2C Only</option>
              <option value="B2B">B2B Only</option>
              <option value="BOTH">BOTH (B2C & B2B)</option>
            </Select>
          </div>
        </div>

        <p className="text-sm text-muted">
          Showing {merchants.length} of {total} merchants
        </p>
      </div>

      {loading && merchants.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-6">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-hover" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
          <Store size={28} className="mx-auto mb-2 text-muted" />
          <p className="mb-3 text-sm text-danger">{error}</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              void dispatch(
                fetchMerchantsPage({ page, limit, search: debouncedSearch, sellerType })
              )
            }
          >
            Try Again
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <DataTable
            rows={merchants}
            columns={columns}
            rowKey={(m) => m._id || `${m.shop_name}-${m.contact_no}`}
            emptyMessage={
              search || sellerType !== "ALL"
                ? "No merchants match your search criteria."
                : "No merchants found."
            }
            renderCard={(m) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  {storeIdentity(m)}
                  {statusCell(m)}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">Phone</dt>
                  <dd className="text-ink">{m.contact_no}</dd>
                  <dt className="text-muted">Address</dt>
                  <dd className="text-ink">{m.shop_address}</dd>
                  <dt className="text-muted">Seller Type</dt>
                  <dd>
                    <Badge variant={SELLER_BADGE_VARIANT[m.seller_type] ?? "default"}>
                      {m.seller_type}
                    </Badge>
                  </dd>
                </dl>
                <div className="flex justify-end pt-1">
                  <Button size="sm" variant="secondary" onClick={() => setEditingMerchant(m)}>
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
            onChange={(nextPage) => dispatch(setMerchantPage(nextPage))}
          />
        </div>
      )}

      <MerchantDialog
        open={Boolean(editingMerchant)}
        merchant={editingMerchant}
        onClose={() => setEditingMerchant(null)}
        onSuccess={handleSaved}
      />
      <BanDialog
        target={banning?._id ? { id: banning._id, name: banning.shop_name } : null}
        title="Ban merchant"
        onClose={() => setBanning(null)}
        onConfirm={ban}
      />
      <Modal
        open={Boolean(addingProductFor)}
        onClose={() => setAddingProductFor(null)}
        size="xl"
        title={addingProductFor ? `Add Product — ${addingProductFor.shop_name}` : "Add Product"}
      >
        {addingProductFor && (
          <ProductForm
            key={addingProductFor._id}
            lockedMerchant={addingProductFor}
            isSubmitting={creatingProduct}
            onCancel={() => setAddingProductFor(null)}
            onSubmit={async (payload) => {
              setCreatingProduct(true);
              try {
                await dispatch(createProductThunk(payload)).unwrap();
                toast.success(`${payload.product_title} added to ${addingProductFor.shop_name}`);
                setAddingProductFor(null);
              } catch (err) {
                toast.error(
                  err instanceof Error
                    ? err.message
                    : typeof err === "string"
                      ? err
                      : "Failed to add product"
                );
              } finally {
                setCreatingProduct(false);
              }
            }}
          />
        )}
      </Modal>
    </>
  );
}