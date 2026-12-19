"use client";

import { CheckCircle2, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createMerchant } from "@/features/merchants/api";
import { MerchantForm } from "@/features/merchants/components/merchant-form";
import {
  fetchMerchantsPage,
  updateMerchantRequestStatusThunk,
} from "@/features/merchants/slice";
import type {
  IMerchant,
  IRequestedMerchant,
  MerchantSubmitPayload,
} from "@/features/merchants/types";
import { useAppDispatch } from "@/store/hooks";

type PrefillRequestPayload = IRequestedMerchant & { _pendingAcceptance?: boolean };

function AddMerchantContent() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const prefilledData = useMemo<{
    merchant: IMerchant;
    pendingAcceptance: boolean;
  } | null>(() => {
    if (!requestId || typeof window === "undefined") return null;

    try {
      const raw = sessionStorage.getItem("prefill_merchant_request");
      if (!raw) return null;
      const req = JSON.parse(raw) as PrefillRequestPayload;
      if (req._id !== requestId) return null;

      const resolvedTypeId =
        typeof req.type_id === "object" && req.type_id !== null
          ? req.type_id._id
          : req.type_id ?? "";

      return {
        pendingAcceptance: Boolean(req._pendingAcceptance),
        merchant: {
          shop_name: req.shop_name,
          shop_owner: req.shop_owner,
          type_id: resolvedTypeId,
          shop_address: req.shop_address,
          contact_no: req.contact_no,
          alternative_contact_no: req.alternative_contact_no ?? "",
          email: req.email ?? "",
          tin_number: req.tin_number ?? "",
          national_id: req.national_id ?? "",
          ref_info: req.ref_info ?? "",
          bank_details: {
            bank_name: req.bank_details?.bank_name ?? "",
            branch: req.bank_details?.branch ?? "",
            account_holder_name: req.bank_details?.account_holder_name ?? "",
            account_no: req.bank_details?.account_no ?? "",
          },
          shop_doc: req.shop_doc ?? [],
          shop_banner_app: req.shop_banner_app,
          shop_banner_web: req.shop_banner_web,
          district: req.district,
          division: req.division,
          seller_type: req.seller_type,
          minimum_order_amount: 0,
          is_closed: false,
          is_banned: false,
          is_active: true,
        },
      };
    } catch {
      return null;
    }
  }, [requestId]);

  const handleCancelRequestOnboarding = () => {
    sessionStorage.removeItem("prefill_merchant_request");
    router.push("/merchants/requests");
  };

  const handleCreate = async (payload: MerchantSubmitPayload) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      // 1. Create the merchant first
      const created = await createMerchant(payload);

      // 2. Only after merchant creation succeeds, mark the linked request as Accepted
      if (requestId) {
        try {
          await dispatch(
            updateMerchantRequestStatusThunk({ id: requestId, status: "Accepted" })
          ).unwrap();
        } catch (statusErr) {
          toast.warning(
            typeof statusErr === "string"
              ? `Merchant created, but request status update failed: ${statusErr}`
              : "Merchant created, but request status could not be updated."
          );
        }
      }

      sessionStorage.removeItem("prefill_merchant_request");
      void dispatch(fetchMerchantsPage(undefined));
      toast.success(`${created.shop_name || payload.shop_name} created & request accepted!`);
      router.push("/merchants");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create merchant.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Add Merchant"
        description={
          prefilledData
            ? `Reviewing application for ${prefilledData.merchant.shop_name}. Submitting will create the merchant and mark the request as Accepted.`
            : "Enter the merchant store's details, banners, and documents."
        }
      />

      {prefilledData && requestId && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-emerald-950">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <div>
              <div className="flex flex-wrap items-center gap-2 font-medium">
                <span>Linked to Merchant Request: {prefilledData.merchant.shop_name}</span>
                <Badge variant="warning">Pending Approval</Badge>
              </div>
              <p className="text-xs text-emerald-800">
                Request status will update to <strong>Accepted</strong> automatically once you click{" "}
                <strong>Accept &amp; Create Merchant</strong>.
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isSubmitting}
            onClick={handleCancelRequestOnboarding}
          >
            <X size={14} /> Cancel &amp; Return
          </Button>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <MerchantForm
        key={requestId ?? "new-merchant"}
        initialMerchant={prefilledData?.merchant ?? null}
        isSubmitting={isSubmitting}
        submitLabel={requestId ? "Accept & Create Merchant" : "Create Merchant"}
        onSubmit={handleCreate}
      />
    </div>
  );
}

export default function AddMerchantPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-line bg-surface p-6 text-sm text-muted">
          Loading form...
        </div>
      }
    >
      <AddMerchantContent />
    </Suspense>
  );
}