"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Pencil, Store, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { StaticRenderer } from "@/components/static-renderer";
import { Button } from "@/components/ui/button";
import { MultiFileUpload, SingleFileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { Thumb } from "@/components/ui/thumb";
import { fetchAllMerchants, fetchMerchantCatalogData } from "@/features/merchants/slice";
import type { IMerchant } from "@/features/merchants/types";
import { fetchAllCatalogLevels } from "@/features/types-management/slice";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getProductImageUrl } from "../api";
import { productFormSchema, type ProductFormValues } from "../schema";
import type { IProduct, ProductSubmitPayload } from "../types";

type ProductOptionDef = {
  code: string;
  label: string;
  selectedSuggested: string[];
  customValues: string[];
};

const MAX_CUSTOM_VALUES = 5;

type Props = {
  initialProduct?: IProduct | null;
  lockedMerchant?: IMerchant | null;
  onSubmit: (payload: ProductSubmitPayload) => Promise<void> | void;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
};

export function ProductForm({
  initialProduct,
  lockedMerchant = null,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Create Product",
  onCancel,
}: Props) {
  const dispatch = useAppDispatch();
  const MAX_DETAILS_IMG = 8;
  const [step, setStep] = useState<1 | 2>(1);
  const isEdit = Boolean(initialProduct?._id);
  const [editingDescription, setEditingDescription] = useState(!isEdit);

  const [webImgError, setWebImgError] = useState<string | undefined>();
  const [appImgError, setAppImgError] = useState<string | undefined>();

  const [webImgFile, setWebImgFile] = useState<File | null>(null);
  const [appImgFile, setAppImgFile] = useState<File | null>(null);
  const [detailsImgFiles, setDetailsImgFiles] = useState<File[]>([]);
  const [detailsChanged, setDetailsChanged] = useState(false);
  const [existingDetailsImgs, setExistingDetailsImgs] = useState<string[]>(
    () => (initialProduct?.details_img ?? []).slice(0, MAX_DETAILS_IMG)
  );

  useEffect(() => {
    setExistingDetailsImgs((initialProduct?.details_img ?? []).slice(0, MAX_DETAILS_IMG));
    setDetailsChanged(false);
    setWebImgFile(null);
    setAppImgFile(null);
    setDetailsImgFiles([]);
    setWebImgError(undefined);
    setAppImgError(undefined);
    setEditingDescription(!Boolean(initialProduct?._id));
  }, [initialProduct?._id, initialProduct?.details_img]);

  const remainingSlots = Math.max(0, MAX_DETAILS_IMG - existingDetailsImgs.length);

  const {
    allMerchants: merchants,
    catalogMerchantId: loadedCatalogMerchantId,
    merchantCategories: rawMerchantCats,
    merchantSubCategories: rawMerchantSubs,
  } = useAppSelector((s) => s.merchants);

  const {
    types: allTypes,
    categories: allCategories,
    subCategories: allSubCategories,
    loading: catalogLoading,
  } = useAppSelector((s) => s.typesManagement);

  useEffect(() => {
    if (merchants.length === 0) void dispatch(fetchAllMerchants());
    if (allTypes.length === 0 || allCategories.length === 0 || allSubCategories.length === 0) {
      void dispatch(fetchAllCatalogLevels());
    }
  }, [dispatch, merchants.length, allTypes.length, allCategories.length, allSubCategories.length]);

  const lockedTypeId =
    typeof lockedMerchant?.type_id === "string"
      ? lockedMerchant.type_id
      : Array.isArray(lockedMerchant?.type_id)
      ? lockedMerchant.type_id[0] ?? ""
      : "";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      product_title: initialProduct?.product_title ?? "",
      merchant_id: lockedMerchant?._id ?? initialProduct?.merchant_id ?? "",
      type_id: lockedTypeId || initialProduct?.type_id || "",
      product_category: initialProduct?.product_category ?? "",
      product_subcategory: initialProduct?.product_subcategory ?? "",
      product_description: initialProduct?.product_description ?? "",
      show_on_web: initialProduct?.show_on_web ?? true,
      favourite_product_by_merchant: initialProduct?.favourite_product_by_merchant ?? false,
      favourite_product_by_nbi: initialProduct?.favourite_product_by_nbi ?? false,
      purchase_price: initialProduct?.purchase_price ?? 0,
      retail: {
        price: initialProduct?.retail?.price ?? 0,
        less_type: initialProduct?.retail?.less_type ?? "FIXED",
        less_amount: initialProduct?.retail?.less_amount ?? 0,
        sale_price: initialProduct?.retail?.sale_price ?? 0,
        is_available: initialProduct?.retail?.is_available ?? true,
      },
      stock: {
        quantity: initialProduct?.stock?.quantity ?? 0,
        low_stock_alert: initialProduct?.stock?.low_stock_alert ?? 5,
        max_allowed_stock: initialProduct?.stock?.max_allowed_stock ?? 100,
      },
      wholesale: {
        enabled: initialProduct?.wholesale?.enabled ?? false,
        min_quantity: initialProduct?.wholesale?.min_quantity ?? 50,
        max_quantity: initialProduct?.wholesale?.max_quantity ?? 150,
        price: initialProduct?.wholesale?.price ?? 0,
      },
      has_variant: initialProduct?.has_variant ?? false,
    },
  });

  useEffect(() => {
    if (lockedMerchant?._id) {
      setValue("merchant_id", lockedMerchant._id, { shouldValidate: true });
    }
    if (lockedTypeId) {
      setValue("type_id", lockedTypeId, { shouldValidate: true });
    }
  }, [lockedMerchant?._id, lockedTypeId, setValue]);

  const selectedTypeId = useWatch({ control, name: "type_id" });
  const selectedCategoryId = useWatch({ control, name: "product_category" });
  const retailPrice = useWatch({ control, name: "retail.price" });
  const lessType = useWatch({ control, name: "retail.less_type" });
  const lessAmount = useWatch({ control, name: "retail.less_amount" });
  const wholesaleEnabled = useWatch({ control, name: "wholesale.enabled" });

  const [catSearch, setCatSearch] = useState("");
  const [subCatSearch, setSubCatSearch] = useState("");
  const debouncedCatSearch = useDebouncedValue(catSearch);
  const debouncedSubCatSearch = useDebouncedValue(subCatSearch);

  const watchedMerchantId = useWatch({ control, name: "merchant_id" });
  const activeMerchantId = lockedMerchant?._id || watchedMerchantId || "";

  useEffect(() => {
    if (activeMerchantId && loadedCatalogMerchantId !== activeMerchantId) {
      void dispatch(fetchMerchantCatalogData(activeMerchantId));
    }
  }, [dispatch, activeMerchantId, loadedCatalogMerchantId]);

  const merchantCats = loadedCatalogMerchantId === activeMerchantId ? rawMerchantCats : [];
  const merchantSubs = loadedCatalogMerchantId === activeMerchantId ? rawMerchantSubs : [];

  const activeMerchants = merchants.filter(
    (m) =>
      ((m.is_active ?? true) && !m.is_banned && !m.is_closed) ||
      (isEdit && m._id === initialProduct?.merchant_id)
  );

  const typesLoading = catalogLoading.types;
  const catLoading = catalogLoading.categories;
  const subCatLoading = catalogLoading["sub-categories"];

  const lockedTypeName =
    allTypes.find((t) => t.id === lockedTypeId)?.name ??
    (typesLoading ? "Loading..." : lockedTypeId || "Not assigned");

  const activeAllowedCatIds = new Set(
    merchantCats.filter((c) => c.is_active !== false).map((c) => c.category_id)
  );
  const activeAllowedSubIds = new Set(
    merchantSubs.filter((s) => s.is_active !== false).map((s) => s.sub_category_id)
  );

  const availableTypes = allTypes.filter((t) => {
    const matchesMerchantType = !lockedTypeId || t.id === lockedTypeId;
    if (!matchesMerchantType) return false;
    return t.isActive || (isEdit && t.id === initialProduct?.type_id);
  });

  const isSelectedTypeActive = Boolean(
    allTypes.find((t) => t.id === selectedTypeId)?.isActive
  );

  const availableCategories = allCategories.filter((c) => {
    if (selectedTypeId && c.parentId !== selectedTypeId) return false;
    if (debouncedCatSearch && !c.name.toLowerCase().includes(debouncedCatSearch.toLowerCase())) {
      return false;
    }
    const isSavedOnEdit = isEdit && c.id === initialProduct?.product_category;
    if (!c.isActive || !isSelectedTypeActive) return isSavedOnEdit;
    if (activeMerchantId && !activeAllowedCatIds.has(c.id)) return isSavedOnEdit;
    return true;
  });

  const isSelectedCategoryActive = Boolean(
    allCategories.find((c) => c.id === selectedCategoryId)?.isActive &&
      (!activeMerchantId || activeAllowedCatIds.has(selectedCategoryId))
  );

  const availableSubCategories = allSubCategories.filter((s) => {
    if (selectedCategoryId && s.parentId !== selectedCategoryId) return false;
    if (debouncedSubCatSearch && !s.name.toLowerCase().includes(debouncedSubCatSearch.toLowerCase())) {
      return false;
    }
    const isSavedOnEdit = isEdit && s.id === initialProduct?.product_subcategory;
    if (!s.isActive || !isSelectedCategoryActive) return isSavedOnEdit;
    if (activeMerchantId && !activeAllowedSubIds.has(s.id)) return isSavedOnEdit;
    return true;
  });

  const hasVariant = useWatch({ control, name: "has_variant" });
  const selectedSubCategoryId = useWatch({ control, name: "product_subcategory" });

  const [optionDefs, setOptionDefs] = useState<ProductOptionDef[]>(() =>
    Array.isArray(initialProduct?.option_definitions)
      ? (initialProduct.option_definitions as { code: string; label: string; values?: string[] }[]).map((o) => ({
          code: o.code,
          label: o.label,
          selectedSuggested: Array.isArray(o.values) ? o.values : [],
          customValues: [],
        }))
      : []
  );
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  const [activeVariantCodes, setActiveVariantCodes] = useState<string[]>(() =>
    Array.isArray(initialProduct?.option_definitions)
      ? (initialProduct.option_definitions as { code: string }[]).map((o) => o.code)
      : []
  );

  const handleSelectVariantCode = (code: string) => {
    if (!code) return;
    setActiveVariantCodes((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleRemoveVariantCard = (code: string) => {
    setOptionDefs((prev) =>
      prev.map((item) =>
        item.code === code
          ? { ...item, selectedSuggested: [], customValues: [] }
          : item
      )
    );
    setCustomInputs((prev) => ({ ...prev, [code]: "" }));
    setActiveVariantCodes((prev) => prev.filter((c) => c !== code));
  };

  const selectedSubCatObj = availableSubCategories.find((s) => s.id === selectedSubCategoryId);
  const subCatTemplate = selectedSubCatObj?.variantOptions;

  useEffect(() => {
    const templates = subCatTemplate ?? [];
    if (!selectedSubCategoryId || templates.length === 0) {
      if (!isEdit) {
        setOptionDefs((prev) => (prev.length === 0 ? prev : []));
        setActiveVariantCodes((prev) => (prev.length === 0 ? prev : []));
      }
      return;
    }

    setOptionDefs((prev) => {
      if (isEdit && prev.length > 0 && prev.every((p) => p.customValues.length === 0)) {
        const merged = templates.map((tpl) => {
          const existing = prev.find((p) => p.code === tpl.code);
          const savedAll = existing ? [...existing.selectedSuggested, ...existing.customValues] : [];
          return {
            code: tpl.code,
            label: existing?.label || tpl.label,
            selectedSuggested: savedAll.filter((v) => tpl.values.includes(v)),
            customValues: savedAll.filter((v) => !tpl.values.includes(v)).slice(0, MAX_CUSTOM_VALUES),
          };
        });
        const same =
          merged.length === prev.length &&
          merged.every(
            (m, i) =>
              m.code === prev[i].code &&
              m.selectedSuggested.length === prev[i].selectedSuggested.length &&
              m.customValues.length === prev[i].customValues.length
          );
        return same ? prev : merged;
      }

      if (prev.length === templates.length && prev.every((p, idx) => templates[idx]?.code === p.code)) {
        return prev;
      }

      return templates.map((tpl) => ({
        code: tpl.code,
        label: tpl.label,
        selectedSuggested: [],
        customValues: [],
      }));
    });
  }, [selectedSubCategoryId, subCatTemplate, isEdit]);

  useEffect(() => {
    const p = Number(retailPrice) || 0;
    const d = Number(lessAmount) || 0;
    const sale = lessType === "PERCENTAGE" ? Math.max(0, p - (p * d) / 100) : Math.max(0, p - d);
    setValue("retail.sale_price", Math.round(sale));
  }, [retailPrice, lessType, lessAmount, setValue]);

  const validateStep1Images = () => {
    let missing = false;
    if (!isEdit && !webImgFile) {
      setWebImgError("Web image is required.");
      missing = true;
    }
    if (!isEdit && !appImgFile) {
      setAppImgError("App image is required.");
      missing = true;
    }
    return !missing;
  };

  const goToStep2 = async () => {
    const fieldsValid = await trigger([
      "product_title",
      "merchant_id",
      "type_id",
      "product_category",
      "product_subcategory",
      "purchase_price",
      "retail.price",
      "retail.less_amount",
    ]);
    const imagesValid = validateStep1Images();
    if (fieldsValid && imagesValid) setStep(2);
  };

  const submitFinal = handleSubmit(async (values) => {
    if (!validateStep1Images()) {
      setStep(1);
      return;
    }

    const shouldSendDetails = detailsChanged || detailsImgFiles.length > 0;

    await onSubmit({
      ...values,
      wholesale: {
        enabled: values.wholesale.enabled,
        min_quantity: Number(values.wholesale.min_quantity) || initialProduct?.wholesale?.min_quantity || 0,
        max_quantity: Number(values.wholesale.max_quantity) || initialProduct?.wholesale?.max_quantity || 0,
        price: Number(values.wholesale.price) || initialProduct?.wholesale?.price || 0,
      },
      ...(shouldSendDetails ? { details_img: existingDetailsImgs } : {}),
      web_img: initialProduct?.web_img,
      app_img: initialProduct?.app_img,
      option_definitions: values.has_variant
        ? optionDefs
            .map(({ code, label, selectedSuggested, customValues }) => ({
              code,
              label: label.trim() || code,
              values: Array.from(new Set([...selectedSuggested, ...customValues])),
            }))
            .filter((o) => o.values.length > 0)
        : [],
      web_img_file: webImgFile,
      app_img_file: appImgFile,
      details_img_files: detailsImgFiles.slice(0, remainingSlots),
    });
  });

  return (

      <form onSubmit={submitFinal} noValidate className="w-full space-y-5">
      {/* Step Indicator */}
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 text-sm">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 font-medium",
            step === 1 ? "bg-emerald-50 text-emerald-700" : "text-muted hover:text-ink"
          )}
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">1</span>
          Product Info, Pricing & Media
        </button>
        <span className="text-muted">/</span>
        <button
          type="button"
          onClick={() => void goToStep2()}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 font-medium",
            step === 2 ? "bg-emerald-50 text-emerald-700" : "text-muted hover:text-ink"
          )}
        >
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full text-xs",
              step === 2 ? "bg-emerald-600 text-white" : "bg-muted/20 text-ink"
            )}
          >
            2
          </span>
          Wholesale, Stock & Description
        </button>
      </div>

      {/* ================= STEP 1 ================= */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* LEFT CARD */}
            <section className="space-y-4 rounded-xl border border-line bg-surface p-4 shadow-2xs sm:p-5">
              <h3 className="border-b border-line pb-2 text-sm font-semibold text-ink">
                Product, Catalog & Banners
              </h3>

              {/* <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="product_title"
                  label="Product Title *"
                  placeholder="e.g. Turtle Neck Full Sleeves"
                  error={errors.product_title?.message}
                  {...register("product_title")}
                />
                {lockedMerchant ? (
                  <Input
                    id="locked_merchant_name"
                    label="Merchant *"
                    value={lockedMerchant.shop_name}
                    readOnly
                    className="bg-canvas font-medium text-ink"
                  />
                ) : (
                  <Controller
                    control={control}
                    name="merchant_id"
                    render={({ field }) => (
                      <Select
                        id="merchant_id"
                        label="Merchant *"
                        error={errors.merchant_id?.message}
                        value={field.value}
                        onChange={(e) => {
                          const nextMerchantId = e.target.value;
                          field.onChange(nextMerchantId);
                          const chosen = activeMerchants.find((m) => m._id === nextMerchantId);
                          const chosenTypeId =
                            typeof chosen?.type_id === "string"
                              ? chosen.type_id
                              : Array.isArray(chosen?.type_id)
                              ? chosen.type_id[0] ?? ""
                              : "";
                          setValue("type_id", chosenTypeId);
                          setValue("product_category", "");
                          setValue("product_subcategory", "");
                          setCatSearch("");
                          setSubCatSearch("");
                        }}
                      >
                        <option value="">Select merchant...</option>
                        {activeMerchants.map((m) => {
                          const mActive = (m.is_active ?? true) && !m.is_banned && !m.is_closed;
                          return (
                            <option key={m._id} value={m._id} disabled={!mActive}>
                              {m.shop_name}{!mActive ? " (Inactive)" : ""}
                            </option>
                          );
                        })}
                      </Select>
                    )}
                  />
                )}
              </div> */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className={lockedMerchant ? "sm:col-span-2" : undefined}>
                  <Input
                    id="product_title"
                    label="Product Title *"
                    placeholder="e.g. Turtle Neck Full Sleeves"
                    error={errors.product_title?.message}
                    {...register("product_title")}
                  />
                </div>

                {!lockedMerchant && (
                  <Controller
                    control={control}
                    name="merchant_id"
                    render={({ field }) => (
                      <Select
                        id="merchant_id"
                        label="Merchant *"
                        error={errors.merchant_id?.message}
                        value={field.value}
                        onChange={(e) => {
                          const nextMerchantId = e.target.value;
                          field.onChange(nextMerchantId);
                          const chosen = activeMerchants.find((m) => m._id === nextMerchantId);
                          const chosenTypeId =
                            typeof chosen?.type_id === "string"
                              ? chosen.type_id
                              : Array.isArray(chosen?.type_id)
                              ? chosen.type_id[0] ?? ""
                              : "";
                          setValue("type_id", chosenTypeId);
                          setValue("product_category", "");
                          setValue("product_subcategory", "");
                          setCatSearch("");
                          setSubCatSearch("");
                        }}
                      >
                        <option value="">Select merchant...</option>
                        {activeMerchants.map((m) => {
                          const mActive = (m.is_active ?? true) && !m.is_banned && !m.is_closed;
                          return (
                            <option key={m._id} value={m._id} disabled={!mActive}>
                              {m.shop_name}{!mActive ? " (Inactive)" : ""}
                            </option>
                          );
                        })}
                      </Select>
                    )}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {lockedMerchant ? (
                  <Input
                    id="locked_type_name"
                    label="Product Type *"
                    value={lockedTypeName}
                    readOnly
                    className="bg-canvas font-medium text-ink"
                    error={errors.type_id?.message}
                  />
                ) : (
                  <Controller
                    control={control}
                    name="type_id"
                    render={({ field }) => (
                      <Select
                        id="type_id"
                        label="Product Type *"
                        error={errors.type_id?.message}
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setValue("product_category", "");
                          setValue("product_subcategory", "");
                          setCatSearch("");
                          setSubCatSearch("");
                        }}
                      >
                        <option value="">Select type...</option>
                        {availableTypes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </Select>
                    )}
                  />
                )}

                <Controller
                  control={control}
                  name="product_category"
                  render={({ field }) => (
                    <SearchableSelect
                      label="Category *"
                      disabled={!selectedTypeId}
                      loading={catLoading}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        setValue("product_subcategory", "");
                        setSubCatSearch("");
                      }}
                      onSearchChange={setCatSearch}
                      placeholder="Search category..."
                      error={errors.product_category?.message}
                      options={availableCategories.map((c) => ({
                        value: c.id,
                        label: c.isActive ? c.name : `${c.name} (Inactive)`,
                      }))}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="product_subcategory"
                  render={({ field }) => (
                    <SearchableSelect
                      label="Sub-Category *"
                      disabled={!selectedCategoryId}
                      loading={subCatLoading}
                      value={field.value}
                      onChange={field.onChange}
                      onSearchChange={setSubCatSearch}
                      placeholder="Search sub-cat..."
                      error={errors.product_subcategory?.message}
                      options={availableSubCategories.map((s) => ({
                        value: s.id,
                        label: s.isActive ? s.name : `${s.name} (Inactive)`,
                      }))}
                    />
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <SingleFileUpload
                  label="Web Image (web_img)"
                  required={!isEdit}
                  value={webImgFile}
                  error={webImgError}
                  onChange={(file) => {
                    setWebImgFile(file);
                    setWebImgError(undefined);
                  }}
                  currentUrl={getProductImageUrl(initialProduct?.web_img)}
                  disabled={isSubmitting}
                  hint=""
                />
                <SingleFileUpload
                  label="App Image (app_img)"
                  required={!isEdit}
                  value={appImgFile}
                  error={appImgError}
                  onChange={(file) => {
                    setAppImgFile(file);
                    setAppImgError(undefined);
                  }}
                  currentUrl={getProductImageUrl(initialProduct?.app_img)}
                  disabled={isSubmitting}
                  hint=""
                />
              </div>
            </section>

            {/* RIGHT CARD */}
            <section className="space-y-4 rounded-xl border border-line bg-surface p-4 shadow-2xs sm:p-5">
              <h3 className="border-b border-line pb-2 text-sm font-semibold text-ink">
                Pricing, Discounts & Gallery
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="purchase_price"
                  type="number"
                  label="Purchase Price *"
                  error={errors.purchase_price?.message}
                  {...register("purchase_price", { valueAsNumber: true })}
                />
                <Input
                  id="retail_price"
                  type="number"
                  label="Retail Price *"
                  error={errors.retail?.price?.message}
                  {...register("retail.price", { valueAsNumber: true })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select id="less_type" label="Discount Type" {...register("retail.less_type")}>
                  <option value="FIXED">FIXED (৳)</option>
                  <option value="PERCENTAGE">PERCENTAGE (%)</option>
                </Select>
                <Input
                  id="less_amount"
                  type="number"
                  label="Discount Amount"
                  error={errors.retail?.less_amount?.message}
                  {...register("retail.less_amount", { valueAsNumber: true })}
                />
                <Input
                  id="sale_price"
                  type="number"
                  label="Sale Price"
                  readOnly
                  className="bg-canvas"
                  {...register("retail.sale_price", { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-3 border-t border-line pt-4">
                {remainingSlots > 0 && (
                  <MultiFileUpload
                    label={`Detail Images (details_img · Up to ${remainingSlots} more)`}
                    value={detailsImgFiles}
                    onChange={(files) => setDetailsImgFiles(files.slice(0, remainingSlots))}
                    disabled={isSubmitting}
                    max={remainingSlots}
                  />
                )}

                {existingDetailsImgs.length > 0 && (
                  <div className="rounded-xl border border-line bg-canvas p-3">
                    <p className="mb-2 text-xs font-medium text-muted">
                      Saved Detail Images ({existingDetailsImgs.length} of {MAX_DETAILS_IMG})
                    </p>
                    <ul className="flex flex-wrap gap-2.5">
                      {existingDetailsImgs.map((imgUrl, idx) => (
                        <li key={`${imgUrl}-${idx}`} className="group relative">
                          <a
                            href={getProductImageUrl(imgUrl) ?? "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block overflow-hidden rounded-lg border border-line bg-surface"
                          >
                            <Thumb
                              src={getProductImageUrl(imgUrl)}
                              name={`Img ${idx + 1}`}
                              className="size-16 rounded-lg object-cover"
                            />
                          </a>
                          <button
                            type="button"
                            aria-label={`Remove image ${idx + 1}`}
                            onClick={() => {
                              setExistingDetailsImgs((prev) => prev.filter((_, i) => i !== idx));
                              setDetailsChanged(true);
                            }}
                            className="absolute -right-1.5 -top-1.5 cursor-pointer rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-600"
                          >
                            <X size={11} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="flex justify-end gap-3">
            {onCancel && (
              <Button type="button" variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="button" onClick={() => void goToStep2()}>
              Next: Wholesale & Description <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* ================= STEP 2 ================= */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* LEFT COLUMN */}
            <section className="flex flex-col space-y-4 rounded-xl border border-line bg-surface p-4 shadow-2xs sm:p-5 lg:h-[calc(100vh-330px)] lg:min-h-[360px] lg:overflow-y-auto lg:overscroll-contain">
              <h3 className="shrink-0 border-b border-line pb-2 text-sm font-semibold text-ink">
                Wholesale, Stock & Visibility
              </h3>

              <div className="space-y-4 rounded-xl border border-line bg-canvas p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    {...register("wholesale.enabled")}
                    className="size-4 accent-emerald-600"
                  />
                  Enable Wholesale Pricing
                </label>

                {wholesaleEnabled && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      type="number"
                      label="Wholesale Min Quantity"
                      {...register("wholesale.min_quantity", { valueAsNumber: true })}
                    />
                    <Input
                      type="number"
                      label="Wholesale Max Quantity"
                      {...register("wholesale.max_quantity", { valueAsNumber: true })}
                    />
                    <Input
                      type="number"
                      label="Wholesale Price"
                      {...register("wholesale.price", { valueAsNumber: true })}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-3">
                  <Input
                    id="stock_qty"
                    type="number"
                    label="Stock Quantity *"
                    error={errors.stock?.quantity?.message}
                    {...register("stock.quantity", { valueAsNumber: true })}
                  />
                  <Input
                    id="low_stock_alert"
                    type="number"
                    label="Low Stock Alert"
                    {...register("stock.low_stock_alert", { valueAsNumber: true })}
                  />
                  <Input
                    id="max_allowed_stock"
                    type="number"
                    label="Max Allowed Stock"
                    {...register("stock.max_allowed_stock", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <Controller
                control={control}
                name="product_description"
                render={({ field }) =>
                  !editingDescription ? (
                    <div className="w-full space-y-1.5">
                      <span className="block text-sm font-medium text-ink">Product Description *</span>
                      <div
                        className={cn(
                          "relative min-h-[160px] rounded-lg border bg-white p-3 pb-10 text-sm text-ink",
                          errors.product_description ? "border-red-600" : "border-line"
                        )}
                      >
                        <div
                          className={cn(
                            "[&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold",
                            "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5",
                            "[&_a]:text-emerald-700 [&_a]:underline",
                            "[&_table]:my-2 [&_table]:w-auto [&_table]:border-collapse [&_table]:bg-white [&_table]:text-sm",
                            "[&_th]:border [&_th]:border-slate-300 [&_th]:bg-white [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:font-normal",
                            "[&_td]:border [&_td]:border-slate-300 [&_td]:bg-white [&_td]:px-2.5 [&_td]:py-1.5"
                          )}
                        >
                          <StaticRenderer content={field.value || ""} />
                        </div>

                        <button
                          type="button"
                          title="Edit description"
                          disabled={isSubmitting}
                          onClick={() => setEditingDescription(true)}
                          className="absolute bottom-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink shadow-2xs hover:bg-hover"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      </div>
                      {errors.product_description?.message && (
                        <p className="text-xs text-red-600">{errors.product_description.message}</p>
                      )}
                    </div>
                  ) : (
                    <RichTextEditor
                      label="Product Description *"
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.product_description?.message}
                      disabled={isSubmitting}
                    />
                  )
                }
              />

              <div className="flex flex-wrap gap-5 rounded-lg border border-line bg-canvas p-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" {...register("show_on_web")} className="size-4 accent-emerald-600" />
                  Show on Web
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" {...register("favourite_product_by_nbi")} className="size-4 accent-emerald-600" />
                  Favourite by NBI
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" {...register("favourite_product_by_merchant")} className="size-4 accent-emerald-600" />
                  Favourite by Merchant
                </label>
              </div>
            </section>

            {/* RIGHT COLUMN */}
            <section className="flex flex-col rounded-xl border border-line bg-surface p-4 shadow-2xs sm:p-5 lg:h-[calc(100vh-330px)] lg:min-h-[360px]">
              <div className="shrink-0 space-y-3 rounded-xl border border-line bg-canvas p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    {...register("has_variant")}
                    className="size-4 accent-emerald-600"
                  />
                  Variants
                </label>

                {hasVariant &&
                  (optionDefs.length === 0 ? (
                    <p className="text-xs text-muted">
                      No variant templates configured for the selected sub-category.
                    </p>
                  ) : (
                    <SearchableSelect
                      label="Add Variant Code"
                      value=""
                      onChange={handleSelectVariantCode}
                      placeholder={
                        optionDefs.filter((o) => !activeVariantCodes.includes(o.code)).length === 0
                          ? "All variant codes added"
                          : "Search and select variant code..."
                      }
                      disabled={
                        optionDefs.filter((o) => !activeVariantCodes.includes(o.code)).length === 0
                      }
                      options={optionDefs
                        .filter((o) => !activeVariantCodes.includes(o.code))
                        .map((o) => ({
                          value: o.code,
                          label: `${o.label} (${o.code})`,
                        }))}
                    />
                  ))}
              </div>

              {hasVariant && optionDefs.length > 0 && (
                <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1">
                  {activeVariantCodes.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-line bg-canvas p-6 text-center text-xs text-muted">
                      Select a variant code above to configure its options.
                    </p>
                  ) : (
                    activeVariantCodes.map((code) => {
                      const opt = optionDefs.find((o) => o.code === code);
                      if (!opt) return null;

                      const tpl = subCatTemplate?.find((t) => t.code === opt.code);
                      const suggestedValues = tpl?.values ?? [];
                      const allowCustom = tpl?.allow_custom_values !== false;
                      const draft = customInputs[opt.code] ?? "";

                      const toggleSuggested = (val: string) => {
                        setOptionDefs((prev) =>
                          prev.map((item) => {
                            if (item.code !== opt.code) return item;
                            const exists = item.selectedSuggested.includes(val);
                            return {
                              ...item,
                              selectedSuggested: exists
                                ? item.selectedSuggested.filter((v) => v !== val)
                                : [...item.selectedSuggested, val],
                            };
                          })
                        );
                      };

                      const addCustomValue = () => {
                        const clean = draft.trim();
                        if (!clean || opt.customValues.length >= MAX_CUSTOM_VALUES) return;
                        const alreadyExists =
                          suggestedValues.some((v) => v.toLowerCase() === clean.toLowerCase()) ||
                          opt.customValues.some((v) => v.toLowerCase() === clean.toLowerCase());
                        if (alreadyExists) return;

                        setOptionDefs((prev) =>
                          prev.map((item) =>
                            item.code === opt.code
                              ? { ...item, customValues: [...item.customValues, clean] }
                              : item
                          )
                        );
                        setCustomInputs((prev) => ({ ...prev, [opt.code]: "" }));
                      };

                      const removeCustomValue = (val: string) => {
                        setOptionDefs((prev) =>
                          prev.map((item) =>
                            item.code === opt.code
                              ? { ...item, customValues: item.customValues.filter((v) => v !== val) }
                              : item
                          )
                        );
                      };

                      return (
                        <div
                          key={opt.code}
                          className="relative space-y-2.5 rounded-lg border border-line bg-surface p-3"
                        >
                          <button
                            type="button"
                            onClick={() => handleRemoveVariantCard(opt.code)}
                            title={`Remove ${opt.label}`}
                            aria-label={`Remove ${opt.label}`}
                            className="absolute right-2.5 top-2.5 flex size-6 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <X size={15} />
                          </button>

                          <div className="grid grid-cols-1 gap-2 pr-7 sm:grid-cols-2">
                            <Input
                              label="Variant Code (Locked)"
                              value={opt.code}
                              readOnly
                              className="bg-canvas font-mono text-xs text-muted"
                            />
                            <Input
                              label="Option Label"
                              value={opt.label}
                              onChange={(e) =>
                                setOptionDefs((prev) =>
                                  prev.map((item) =>
                                    item.code === opt.code ? { ...item, label: e.target.value } : item
                                  )
                                )
                              }
                            />
                          </div>

                          {suggestedValues.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-muted">Suggested Values:</p>
                              <div className="flex flex-wrap gap-2">
                                {suggestedValues.map((val) => (
                                  <label
                                    key={val}
                                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs text-ink"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={opt.selectedSuggested.includes(val)}
                                      onChange={() => toggleSuggested(val)}
                                      className="size-3.5 accent-emerald-600"
                                    />
                                    {val}
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {allowCustom && (
                            <div className="space-y-1.5 border-t border-line pt-2">
                              <p className="text-xs font-medium text-muted">
                                Custom Values ({opt.customValues.length}/{MAX_CUSTOM_VALUES}):
                              </p>
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Add custom value..."
                                  value={draft}
                                  disabled={opt.customValues.length >= MAX_CUSTOM_VALUES}
                                  onChange={(e) =>
                                    setCustomInputs((prev) => ({ ...prev, [opt.code]: e.target.value }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      addCustomValue();
                                    }
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={!draft.trim() || opt.customValues.length >= MAX_CUSTOM_VALUES}
                                  onClick={addCustomValue}
                                >
                                  Add
                                </Button>
                              </div>

                              {opt.customValues.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {opt.customValues.map((cv) => (
                                    <span
                                      key={cv}
                                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                                    >
                                      {cv}
                                      <button
                                        type="button"
                                        onClick={() => removeCustomValue(cv)}
                                        className="cursor-pointer hover:text-red-600"
                                      >
                                        <X size={12} />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          </div>

          <div className="flex justify-between gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(1)} disabled={isSubmitting}>
              <ArrowLeft size={16} /> Back
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}