"use client";

import { ArrowLeft, Store } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { fetchAllMerchants } from "@/features/merchants/slice";
import { ProductForm } from "@/features/products/components/product-form";
import { createProductThunk } from "@/features/products/slice";
import type { ProductSubmitPayload } from "@/features/products/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function AddProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const merchantId = searchParams.get("merchantId") ?? "";
  // const shopNameParam = searchParams.get("shopName") ?? "";

  const dispatch = useAppDispatch();
  const { allMerchants, allLoading } = useAppSelector((state) => state.merchants);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (merchantId && allMerchants.length === 0) {
      void dispatch(fetchAllMerchants());
    }
  }, [dispatch, merchantId, allMerchants.length]);

  const lockedMerchant = merchantId
    ? allMerchants.find((m) => m._id === merchantId) ?? null
    : null;

  const lockedMerchantInactive = Boolean(
    lockedMerchant &&
      (lockedMerchant.is_active === false || lockedMerchant.is_banned || lockedMerchant.is_closed)
  );

  const handleCreate = async (payload: ProductSubmitPayload) => {
    setIsSubmitting(true);
    try {
      await dispatch(createProductThunk(payload)).unwrap();
      toast.success(`${payload.product_title} added!`);
      router.push("/all-products");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Failed to add product"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // const displayShopName = lockedMerchant?.shop_name || shopNameParam;

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Add Product</h1>
          {lockedMerchant && (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-semibold text-emerald-900 shadow-2xs">
              <Store size={18} className="shrink-0 text-emerald-600" />
              <span>{lockedMerchant.shop_name}</span>
            </span>
          )}
        </div>

          {merchantId && (
            <Link href="/merchants">
              <Button variant="secondary" size="sm">
                <ArrowLeft size={14} /> Back to Merchants
              </Button>
            </Link>
          )}
      </div>

      {merchantId && allLoading && allMerchants.length === 0 ? (
        <div className="h-64 animate-pulse rounded-xl bg-hover" />
      ) : merchantId && !lockedMerchant ? (
        <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-muted">
          Merchant not found.{" "}
          <Link href="/merchants" className="font-medium text-emerald-700 underline">
            Go back to Merchant Info
          </Link>
        </div>
      ) : lockedMerchantInactive ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          Cannot add products because <strong>{lockedMerchant?.shop_name}</strong> is currently{" "}
          {lockedMerchant?.is_banned ? "Banned" : lockedMerchant?.is_closed ? "Closed" : "Inactive"}.{" "}
          <Link href="/merchants" className="font-medium underline">
            Back to Merchant Info
          </Link>
        </div>
      ) : (
        <ProductForm
          key={lockedMerchant?._id ?? "standalone"}
          lockedMerchant={lockedMerchant}
          isSubmitting={isSubmitting}
          onCancel={() => router.push(merchantId ? "/merchants" : "/all-products")}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}

export default function AddProductsPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-hover" />}>
      <AddProductsContent />
    </Suspense>
  );
}