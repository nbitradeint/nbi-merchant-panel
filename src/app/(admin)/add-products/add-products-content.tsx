"use client";

import { ArrowLeft, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fetchAllMerchants } from "@/features/merchants/slice";
import { ProductForm } from "@/features/products/components/product-form";
import { createProductThunk } from "@/features/products/slice";
import type { ProductSubmitPayload } from "@/features/products/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function AddProductsContent({
  merchantId,
  isMerchant,
}: {
  merchantId: string;
  isMerchant: boolean;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { allMerchants, allLoading } = useAppSelector((state) => state.merchants);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (merchantId && allMerchants.length === 0) void dispatch(fetchAllMerchants());
  }, [dispatch, merchantId, allMerchants.length]);

  const merchant = allMerchants.find((m) => m._id === merchantId) ?? null;
  const status = merchant?.is_banned
    ? "Banned"
    : merchant?.is_closed
      ? "Closed"
      : merchant?.is_active === false
        ? "Inactive"
        : null;

  const handleCreate = async (payload: ProductSubmitPayload) => {
    setIsSubmitting(true);
    try {
      await dispatch(createProductThunk(payload)).unwrap();
      toast.success(`${payload.product_title} added!`);
      router.push("/all-products");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : typeof err === "string" ? err : "Failed to add product"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  let body;
  if (merchantId && allLoading && !merchant) {
    body = <div className="h-64 animate-pulse rounded-xl bg-hover" />;
  } else if ((isMerchant || merchantId) && !merchant) {
    body = <p className="text-sm text-muted">Merchant not found.</p>;
  } else if (status) {
    body = (
      <p className="text-sm text-red-700">
        Cannot add products because {merchant?.shop_name} is {status}.
      </p>
    );
  } else {
    body = (
      <ProductForm
        key={merchant?._id ?? "standalone"}
        lockedMerchant={merchant}
        isSubmitting={isSubmitting}
        onCancel={() => router.push(merchantId && !isMerchant ? "/merchants" : "/all-products")}
        onSubmit={handleCreate}
      />
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Add Product</h1>
          {merchant && (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <Store size={18} /> {merchant.shop_name}
            </span>
          )}
        </div>
        {merchantId && !isMerchant && (
          <Link href="/merchants">
            <Button variant="secondary" size="sm">
              <ArrowLeft size={14} /> Back to Merchants
            </Button>
          </Link>
        )}
      </div>
      {body}
    </div>
  );
}