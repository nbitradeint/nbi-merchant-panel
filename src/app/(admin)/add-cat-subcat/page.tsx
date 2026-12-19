"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { MerchantCatalogManager } from "@/features/merchants/components/merchant-catalog-manager";

function Content() {
  const params = useSearchParams();
  const merchantId = params.get("merchantId") ?? "";
  return <MerchantCatalogManager merchantId={merchantId} />;
}

export default function AddCategorySubCategoryPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-hover" />}>
      <Content />
    </Suspense>
  );
}