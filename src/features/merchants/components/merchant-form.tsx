"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Landmark, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { MultiFileUpload, SingleFileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Thumb } from "@/components/ui/thumb";
import { fetchCatalogLevel } from "@/features/types-management/slice";
import { DIVISIONS, districtsOf } from "@/lib/bd-locations";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getMerchantImageUrl } from "../api";
import { merchantFormSchema, type MerchantFormValues } from "../schema";
import type { IMerchant, MerchantSubmitPayload } from "../types";

function matchDivision(raw?: string): string {
  if (!raw) return "";
  return DIVISIONS.find((d) => d.toLowerCase() === raw.trim().toLowerCase()) ?? raw;
}

function matchDistrict(division: string, raw?: string): string {
  if (!raw) return "";
  const list = districtsOf(division);
  return list.find((d) => d.toLowerCase() === raw.trim().toLowerCase()) ?? raw;
}

type Props = {
  initialMerchant?: IMerchant | null;
  onSubmit: (payload: MerchantSubmitPayload) => Promise<void> | void;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
};

export function MerchantForm({
  initialMerchant,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save Merchant",
  onCancel,
}: Props) {
  const initialDiv = matchDivision(initialMerchant?.division);
  const initialDist = matchDistrict(initialDiv, initialMerchant?.district);

  const MAX_DOCS = 8;

  const [existingDocs, setExistingDocs] = useState<string[]>(
    () => (initialMerchant?.shop_doc ?? []).slice(0, MAX_DOCS)
  );
  const [documentsChanged, setDocumentsChanged] = useState(false);
  const [shopDocFiles, setShopDocFiles] = useState<File[]>([]);
  const [webBannerFile, setWebBannerFile] = useState<File | null>(null);
  const [appBannerFile, setAppBannerFile] = useState<File | null>(null);

  useEffect(() => {
    setExistingDocs((initialMerchant?.shop_doc ?? []).slice(0, MAX_DOCS));
    setDocumentsChanged(false);
    setShopDocFiles([]);
    setWebBannerFile(null);
    setAppBannerFile(null);
  }, [initialMerchant?._id, initialMerchant?.shop_doc]);

  const remainingDocSlots = Math.max(0, MAX_DOCS - existingDocs.length);

  // Fetch active Product Types from types-management
  const dispatch = useAppDispatch();
  const allTypes = useAppSelector((s) => s.typesManagement.types);
  const typesLoading = useAppSelector((s) => s.typesManagement.loading.types);

  useEffect(() => {
    if (allTypes.length === 0) {
      void dispatch(fetchCatalogLevel("types"));
    }
  }, [dispatch, allTypes.length]);

  const initialTypeId = typeof initialMerchant?.type_id === "string" ? initialMerchant.type_id : "";
  const availableTypes = allTypes.filter(
    (t) => t.isActive || (Boolean(initialMerchant?._id) && t.id === initialTypeId)
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<MerchantFormValues>({
    resolver: zodResolver(merchantFormSchema),
    defaultValues: {
      shop_owner: initialMerchant?.shop_owner ?? "",
      contact_no: initialMerchant?.contact_no ?? "",
      alternative_contact_no: initialMerchant?.alternative_contact_no ?? "",
      email: initialMerchant?.email ?? "",
      national_id: initialMerchant?.national_id ?? "",
      tin_number: initialMerchant?.tin_number ?? "",
      ref_info: initialMerchant?.ref_info ?? "",
      shop_name: initialMerchant?.shop_name ?? "",
      seller_type: initialMerchant?.seller_type ?? "B2C",
      type_id: typeof initialMerchant?.type_id === "string" ? initialMerchant.type_id : "",
      division: initialDiv,
      district: initialDist,
      shop_address: initialMerchant?.shop_address ?? "",
      bank_details: {
        bank_name: initialMerchant?.bank_details?.bank_name ?? "",
        branch: initialMerchant?.bank_details?.branch ?? "",
        account_holder_name: initialMerchant?.bank_details?.account_holder_name ?? "",
        account_no: initialMerchant?.bank_details?.account_no ?? "",
      },
    },
  });

  const selectedDivision = useWatch({ control, name: "division" });
  const availableDistricts = selectedDivision ? districtsOf(selectedDivision) : [];

  const handleFormSubmit = handleSubmit(async (values) => {
    const shouldSendDocs = documentsChanged || shopDocFiles.length > 0 || existingDocs.length > 0;

    await onSubmit({
      ...values,
      ...(shouldSendDocs ? { shop_doc: existingDocs } : {}),
      shop_banner_web: initialMerchant?.shop_banner_web,
      shop_banner_app: initialMerchant?.shop_banner_app,
      shop_doc_files: shopDocFiles.slice(0, remainingDocSlots),
      shop_banner_web_file: webBannerFile,
      shop_banner_app_file: appBannerFile,
      bank_details: {
        bank_name: values.bank_details?.bank_name ?? "",
        branch: values.bank_details?.branch ?? "",
        account_holder_name: values.bank_details?.account_holder_name ?? "",
        account_no: values.bank_details?.account_no ?? "",
      },
    });
  });

  return (
    <form onSubmit={handleFormSubmit} noValidate className="w-full space-y-3">
      <section className="w-full space-y-3 rounded-xl border border-line bg-surface p-3.5 shadow-2xs sm:p-4">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <User size={15} />
            </div>
            <h2 className="text-sm font-semibold text-ink">Merchant Store Info</h2>
          </div>
          <p className="hidden text-xs text-muted sm:block">
            Contact, location, bank info, banners &amp; documents
          </p>
        </div>

        {/* 1st Row: Shop Name & Shop Owner */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-8">
          <Input
            id="shop_name"
            label="Shop Name *"
            placeholder="e.g. The Basket BD"
            error={errors.shop_name?.message}
            {...register("shop_name")}
          />
          <Input
            id="shop_owner"
            label="Shop Owner Name *"
            placeholder="e.g. Rakib Hasan"
            error={errors.shop_owner?.message}
            {...register("shop_owner")}
          />
        </div>

        {/* 2nd Row: Seller Type + Product Type | Primary Contact + Alt Contact */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-8">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              id="seller_type"
              label="Seller Type *"
              error={errors.seller_type?.message}
              {...register("seller_type")}
            >
              <option value="B2C">B2C (Retail)</option>
              <option value="B2B">B2B (Wholesale)</option>
              <option value="BOTH">BOTH (B2C & B2B)</option>
            </Select>

            <Select
              id="type_id"
              label="Product Type"
              disabled={typesLoading}
              error={errors.type_id?.message}
              {...register("type_id")}
            >
              <option value="">{typesLoading ? "Loading types..." : "Select product type..."}</option>
              {availableTypes.map((t) => (
                <option key={t.id} value={t.id} disabled={!t.isActive}>
                  {t.name}{!t.isActive ? " (Inactive)" : ""}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              id="contact_no"
              label="Primary Contact Number *"
              inputMode="tel"
              placeholder="017XXXXXXXX"
              error={errors.contact_no?.message}
              {...register("contact_no")}
            />
            <Input
              id="alternative_contact_no"
              label="Alternative Contact"
              inputMode="tel"
              placeholder="018XXXXXXXX"
              error={errors.alternative_contact_no?.message}
              {...register("alternative_contact_no")}
            />
          </div>
        </div>

        {/* 3rd Row: NID + TIN | Email + Refer Code */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-8">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              id="national_id"
              label="National ID / NID"
              inputMode="numeric"
              placeholder="10, 13, or 17 digits"
              error={errors.national_id?.message}
              {...register("national_id")}
            />
            <Input
              id="tin_number"
              label="TIN Number"
              placeholder="Enter TIN number"
              error={errors.tin_number?.message}
              {...register("tin_number")}
            />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Input
              id="email"
              type="email"
              label="Email Address"
              placeholder="merchant@nbibd.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              id="ref_info"
              label="Refer Code"
              placeholder="Code"
              error={errors.ref_info?.message}
              {...register("ref_info")}
            />
          </div>
        </div>

        {/* 4th Row: Division + District | Shop Address */}
        <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-8">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              id="division"
              label="Division *"
              error={errors.division?.message}
              {...register("division", {
                onChange: () => setValue("district", "", { shouldDirty: true }),
              })}
            >
              <option value="">Select division...</option>
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div}
                </option>
              ))}
            </Select>

            <Select
              id="district"
              label="District *"
              disabled={!selectedDivision}
              error={errors.district?.message}
              {...register("district")}
            >
              <option value="">{selectedDivision ? "Select district..." : "Choose division first"}</option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            id="shop_address"
            label="Shop Address *"
            rows={1}
            placeholder="Street address, area, city..."
            className="min-h-[40px]"
            error={errors.shop_address?.message}
            {...register("shop_address")}
          />
        </div>

        {/* 5th Row: Compact Bank Information (Above Image Upload Fields) */}
        <div className="space-y-2 border-t border-line pt-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Landmark size={14} className="text-emerald-700" />
            <span>Bank Information (Optional)</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="bank_details.bank_name"
              label="Bank Name"
              placeholder="e.g. Dutch-Bangla Bank"
              error={errors.bank_details?.bank_name?.message}
              {...register("bank_details.bank_name")}
            />
            <Input
              id="bank_details.branch"
              label="Branch Name"
              placeholder="e.g. Agrabad Branch"
              error={errors.bank_details?.branch?.message}
              {...register("bank_details.branch")}
            />
            <Input
              id="bank_details.account_holder_name"
              label="Account Holder"
              placeholder="Account holder name"
              error={errors.bank_details?.account_holder_name?.message}
              {...register("bank_details.account_holder_name")}
            />
            <Input
              id="bank_details.account_no"
              label="Account Number"
              placeholder="Bank account number"
              error={errors.bank_details?.account_no?.message}
              {...register("bank_details.account_no")}
            />
          </div>
        </div>

        {/* 6th Row: Web & App Banners + Shop Documents */}
        <div className="space-y-2 border-t border-line pt-2.5">
          <p className="text-xs text-muted">
            <span className="font-semibold text-ink">N.B: </span>JPG, JPEG, PNG, WEBP, GIF · up to 2MB each
          </p>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-8">
            {/* Col 1: Web & App Banner Uploaders */}
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 [&_div[role=button]]:py-3">
              <SingleFileUpload
                label="Web Banner (Single)"
                value={webBannerFile}
                onChange={setWebBannerFile}
                currentUrl={getMerchantImageUrl(initialMerchant?.shop_banner_web)}
                disabled={isSubmitting}
                hint=""
              />

              <SingleFileUpload
                label="App Banner (Single)"
                value={appBannerFile}
                onChange={setAppBannerFile}
                currentUrl={getMerchantImageUrl(initialMerchant?.shop_banner_app)}
                disabled={isSubmitting}
                hint=""
              />
            </div>

            {/* Col 2: Shop Documents Uploader + Existing Images */}
            <div className="min-w-0 space-y-2 [&_div[role=button]]:py-3">
              {remainingDocSlots > 0 ? (
                <MultiFileUpload
                  label={`Shop Documents (NID/TIN · Up to ${remainingDocSlots} more)`}
                  value={shopDocFiles}
                  onChange={(files) => setShopDocFiles(files.slice(0, remainingDocSlots))}
                  disabled={isSubmitting}
                  max={remainingDocSlots}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-line bg-canvas p-3 text-center text-xs text-muted">
                  Maximum of {MAX_DOCS} documents reached. Remove a document below to upload another.
                </div>
              )}

              {existingDocs.length > 0 && (
                <div className="rounded-xl border border-line bg-canvas p-2.5">
                  <p className="mb-1.5 text-xs font-medium text-muted">
                    Saved Documents ({existingDocs.length} of {MAX_DOCS})
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {existingDocs.map((docKey, idx) => {
                      const fullUrl = getMerchantImageUrl(docKey);
                      return (
                        <li key={`${docKey}-${idx}`} className="group relative">
                          <a
                            href={fullUrl ?? "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Click to view full image"
                            className="block overflow-hidden rounded-lg border border-line bg-surface transition-all hover:border-emerald-600"
                          >
                            <Thumb
                              src={fullUrl}
                              name={`Doc ${idx + 1}`}
                              className="size-12 rounded-lg object-cover transition-transform group-hover:scale-105"
                            />
                          </a>
                          <button
                            type="button"
                            aria-label={`Remove document ${idx + 1}`}
                            disabled={isSubmitting}
                            onClick={() => {
                              setExistingDocs((prev) => prev.filter((_, i) => i !== idx));
                              setDocumentsChanged(true);
                            }}
                            className="absolute -right-1.5 -top-1.5 cursor-pointer rounded-full bg-slate-900/75 p-0.5 text-white shadow transition-colors hover:bg-red-600"
                          >
                            <X size={10} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <div className="flex flex-col-reverse justify-end gap-2.5 pt-1 sm:flex-row">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}