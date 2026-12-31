"use client";

import { ArrowLeft, ArrowUpDown, Layers, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DisplayOrderSwap } from "@/components/ui/display-order-swap";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { RefreshButton } from "@/components/ui/refresh-button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { StatusToggle } from "@/components/ui/status-toggle";
import { Thumb } from "@/components/ui/thumb";
import { fetchAllCatalogLevels } from "@/features/types-management/slice";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  assignMerchantCatThunk,
  assignMerchantSubCatThunk,
  fetchAllMerchants,
  fetchMerchantCatalogData,
  fetchMerchantCatsThunk,
  fetchMerchantSubsThunk,
  swapMerchantCategoryOrderThunk,
  swapMerchantSubCategoryOrderThunk,
  toggleMerchantCategoryActiveThunk,
  toggleMerchantSubCategoryActiveThunk,
} from "../slice";

export function MerchantCatalogManager({ merchantId }: { merchantId: string }) {
  const dispatch = useAppDispatch();

  const {
    allMerchants,
    allLoading: merchantLoading,
    merchantCategories: rawMerchantCats,
    merchantSubCategories: rawMerchantSubs,
    catsLoading,
    subsLoading,
  } = useAppSelector((s) => s.merchants);

  const {
    types: allTypes,
    categories: allMasterCats,
    subCategories: allMasterSubs,
  } = useAppSelector((s) => s.typesManagement);

  const [mobileTab, setMobileTab] = useState<"cats" | "subs">("cats");

  const [catSearch, setCatSearch] = useState("");
  const [subFilterCatId, setSubFilterCatId] = useState("");
  const [subSearch, setSubSearch] = useState("");

  const [addCatOpen, setAddCatOpen] = useState(false);
  const [pickedCatId, setPickedCatId] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const [addSubOpen, setAddSubOpen] = useState(false);
  const [filterCatId, setFilterCatId] = useState("");
  const [pickedSubId, setPickedSubId] = useState("");
  const [savingSub, setSavingSub] = useState(false);

  const [catSwapFromId, setCatSwapFromId] = useState<string | null>(null);
  const [subSwapFromId, setSubSwapFromId] = useState<string | null>(null);
  const [swappingOrder, setSwappingOrder] = useState(false);

  useEffect(() => {
    if (allMerchants.length === 0) {
      void dispatch(fetchAllMerchants());
    }
    if (allTypes.length === 0 || allMasterCats.length === 0 || allMasterSubs.length === 0) {
      void dispatch(fetchAllCatalogLevels());
    }
  }, [dispatch, allMerchants.length, allTypes.length, allMasterCats.length, allMasterSubs.length]);

  useEffect(() => {
    if (merchantId) {
      void dispatch(fetchMerchantCatalogData(merchantId));
    }
  }, [dispatch, merchantId]);

  const merchant = allMerchants.find((m) => m._id === merchantId);
  const merchantTypeId =
    typeof merchant?.type_id === "string"
      ? merchant.type_id
      : Array.isArray(merchant?.type_id)
      ? merchant.type_id[0] ?? ""
      : "";

  const orderedCats = useMemo(() => {
    return [...rawMerchantCats]
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999))
      .map((mc, idx) => {
        const master = allMasterCats.find((c) => c.id === mc.category_id);
        return {
          ...mc,
          id: mc._id || mc.category_id,
          order: mc.display_order ?? idx + 1,
          label: mc.category_name || master?.name || mc.category_id,
          imageUrl: master?.imageUrl ?? null,
        };
      });
  }, [rawMerchantCats, allMasterCats]);

  const orderedSubs = useMemo(() => {
    return [...rawMerchantSubs]
      .map((ms) => {
        const masterSub = allMasterSubs.find((s) => s.id === ms.sub_category_id);
        const parentCatId = ms.category_id || masterSub?.parentId || "";
        const parentCatName =
          orderedCats.find((c) => c.category_id === parentCatId)?.label ||
          allMasterCats.find((c) => c.id === parentCatId)?.name ||
          "Unknown Category";

        return {
          ...ms,
          id: ms._id || ms.sub_category_id,
          order: ms.display_order ?? 1,
          label: ms.sub_category_name || masterSub?.name || ms.sub_category_id,
          resolvedCategoryId: parentCatId,
          resolvedCategoryName: parentCatName,
          imageUrl: masterSub?.imageUrl ?? null,
        };
      })
      .sort(
        (a, b) =>
          a.resolvedCategoryName.localeCompare(b.resolvedCategoryName) ||
          a.order - b.order
      );
  }, [rawMerchantSubs, allMasterSubs, allMasterCats, orderedCats]);

  const typeObj = allTypes.find((t) => t.id === merchantTypeId);
  const typeName = typeObj?.name ?? "Not assigned";
  const isTypeActive = typeObj ? typeObj.isActive : false;

  const isMerchantOperational = Boolean(
    merchant && (merchant.is_active ?? true) && !merchant.is_banned && !merchant.is_closed
  );
  const canModify = isMerchantOperational && isTypeActive && Boolean(merchantTypeId);

  const assignedCatIdSet = useMemo(() => new Set(orderedCats.map((c) => c.category_id)), [orderedCats]);
  const assignedSubIdSet = useMemo(() => new Set(orderedSubs.map((s) => s.sub_category_id)), [orderedSubs]);

  const activeMerchantCatIds = useMemo(() => {
    const ids = new Set<string>();
    for (const mc of orderedCats) {
      const master = allMasterCats.find((c) => c.id === mc.category_id);
      if ((mc.is_active ?? true) && (master ? master.isActive : true)) {
        ids.add(mc.category_id);
      }
    }
    return ids;
  }, [orderedCats, allMasterCats]);

  const addCategoryOptions = useMemo(
    () =>
      allMasterCats
        .filter(
          (cat) =>
            cat.isActive &&
            (!merchantTypeId || cat.parentId === merchantTypeId) &&
            !assignedCatIdSet.has(cat.id)
        )
        .map((cat) => ({ value: cat.id, label: cat.name })),
    [allMasterCats, merchantTypeId, assignedCatIdSet]
  );

  const merchantActiveCategoryOptions = useMemo(
    () =>
      orderedCats
        .filter((mc) => activeMerchantCatIds.has(mc.category_id))
        .map((mc) => ({ value: mc.category_id, label: mc.label })),
    [orderedCats, activeMerchantCatIds]
  );

  const addSubCategoryOptions = useMemo(() => {
    return allMasterSubs
      .filter((sub) => {
        if (!sub.isActive || assignedSubIdSet.has(sub.id)) return false;
        if (filterCatId) return sub.parentId === filterCatId;
        return Boolean(sub.parentId && activeMerchantCatIds.has(sub.parentId));
      })
      .map((sub) => ({ value: sub.id, label: sub.name }));
  }, [allMasterSubs, assignedSubIdSet, filterCatId, activeMerchantCatIds]);

  const filteredCats = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return orderedCats;
    return orderedCats.filter(
      (mc) =>
        mc.label.toLowerCase().includes(q) ||
        mc.category_id.toLowerCase().includes(q) ||
        String(mc.order) === q
    );
  }, [orderedCats, catSearch]);

  const filteredSubs = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return orderedSubs.filter((ms) => {
      if (subFilterCatId && ms.resolvedCategoryId !== subFilterCatId) return false;
      if (!q) return true;
      return (
        ms.label.toLowerCase().includes(q) ||
        ms.resolvedCategoryName.toLowerCase().includes(q) ||
        String(ms.order) === q
      );
    });
  }, [orderedSubs, subFilterCatId, subSearch]);

  const selectedSubForSwap = useMemo(
    () => (subSwapFromId ? orderedSubs.find((s) => s.id === subSwapFromId) : undefined),
    [orderedSubs, subSwapFromId]
  );

  const subCategoriesInSwapGroup = useMemo(
    () =>
      selectedSubForSwap
        ? orderedSubs.filter((s) => s.resolvedCategoryId === selectedSubForSwap.resolvedCategoryId)
        : [],
    [orderedSubs, selectedSubForSwap]
  );

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canModify || !pickedCatId) return;
    setSavingCat(true);
    try {
      await dispatch(
        assignMerchantCatThunk({
          merchant_id: merchantId,
          category_ids: [pickedCatId],
        })
      ).unwrap();
      setPickedCatId("");
      setAddCatOpen(false);
      toast.success("Category added to merchant");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to add category");
    } finally {
      setSavingCat(false);
    }
  };

  const handleAddSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canModify || !pickedSubId) return;

    const chosenSub = allMasterSubs.find((s) => s.id === pickedSubId);
    const resolvedCategoryId = filterCatId || chosenSub?.parentId || "";
    if (!resolvedCategoryId) {
      toast.error("Could not determine the parent category for this sub-category.");
      return;
    }

    setSavingSub(true);
    try {
      await dispatch(
        assignMerchantSubCatThunk({
          merchant_id: merchantId,
          product_category: resolvedCategoryId,
          sub_category_ids: [pickedSubId],
        })
      ).unwrap();
      setPickedSubId("");
      setFilterCatId("");
      setAddSubOpen(false);
      toast.success("Sub-category added to merchant");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to add sub-category");
    } finally {
      setSavingSub(false);
    }
  };

  if (!merchantId) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-muted">
        No merchant selected.{" "}
        <Link href="/merchants" className="font-medium text-emerald-700 underline">
          Go back to Merchant Info
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* <PageHeader
        title={merchant ? `Catalog Setup — ${merchant.shop_name}` : "Merchant Categories & Sub-Categories"}
        description="Manage this merchant's assigned categories, sub-categories, and display order."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {merchantTypeId && (
              <Badge variant={isTypeActive ? "success" : "warning"}>
                <Layers size={18} className="mr-1" /> {typeName}
                {!isTypeActive && typeObj ? " (Inactive)" : ""}
              </Badge>
            )}
            <Link href="/merchants">
              <Button variant="secondary" size="sm" className="max-lg:rounded-full">
                <ArrowLeft size={14} /> Back to Merchants
              </Button>
            </Link>
          </div>
        }
      /> */}

      {!merchantLoading && merchant && !isMerchantOperational && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          This merchant is currently{" "}
          <strong>{merchant.is_banned ? "Banned" : merchant.is_closed ? "Closed" : "Inactive"}</strong>.
          Activate the merchant before modifying its catalog.
        </div>
      )}

      {!merchantLoading && merchant && isMerchantOperational && merchantTypeId && typeObj && !isTypeActive && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This merchant&apos;s Product Type (<strong>{typeName}</strong>) is currently <strong>Inactive</strong>.
        </div>
      )}

      {merchantLoading && allMerchants.length === 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="h-[520px] animate-pulse rounded-xl bg-hover" />
          <div className="h-[520px] animate-pulse rounded-xl bg-hover" />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {/* Mobile-only tabs */}
          <div className="sticky top-0 z-20 grid grid-cols-2 gap-1 rounded-full border border-line bg-surface p-1 shadow-sm lg:hidden">
            {(
              [
                ["cats", "Categories"],
                ["subs", "Sub-Categories"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={mobileTab === key}
                onClick={() => setMobileTab(key)}
                className={cn(
                  "h-10 cursor-pointer rounded-full text-sm font-semibold",
                  mobileTab === key ? "bg-emerald-600 text-white" : "text-muted"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ================= COLUMN 1: CATEGORIES CARD ================= */}
          <section
            className={cn(
              "flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface max-lg:rounded-3xl",
              mobileTab !== "cats" && "max-lg:hidden"
            )}
          >
            <header className="flex flex-wrap items-start justify-between gap-2 px-4 pt-4">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-ink max-lg:text-lg">Categories</h2>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted">
                    {orderedCats.length} {orderedCats.length === 1 ? "item" : "items"}
                  </p>
                  <RefreshButton
                    size="sm"
                    isRefreshing={catsLoading && orderedCats.length > 0}
                    onRefresh={async () => {
                      await dispatch(fetchMerchantCatsThunk(merchantId));
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  className="max-lg:h-10 max-lg:rounded-full"
                  disabled={!canModify}
                  onClick={() => {
                    setPickedCatId("");
                    setAddCatOpen(true);
                  }}
                >
                  <Plus size={14} /> Add category
                </Button>
              </div>
            </header>

            <div className="relative px-4 pb-3 pt-3">
              <Search size={16} className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                type="search"
                aria-label="Search merchant categories"
                placeholder="Search by name, ID, or order #"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                className="pl-9 max-lg:h-11 max-lg:rounded-full"
              />
            </div>

            <div
              className={cn(
                "h-[360px] overflow-y-auto overscroll-contain border-t border-line p-2 transition-opacity max-lg:h-auto max-lg:overflow-visible lg:h-[calc(100vh-290px)] lg:min-h-[380px] lg:max-h-[560px]",
                catsLoading && orderedCats.length > 0 && "opacity-60"
              )}
            >
              {catsLoading && orderedCats.length === 0 ? (
                <div className="space-y-2 p-1">
                  {[0, 1, 2, 3].map((n) => (
                    <div key={n} className="h-14 animate-pulse rounded-lg bg-hover" />
                  ))}
                </div>
              ) : filteredCats.length === 0 ? (
                <p className="px-3 py-10 text-center text-sm text-muted">
                  {catSearch.trim()
                    ? `Nothing matches “${catSearch.trim()}”.`
                    : 'No categories yet. Use “Add category”.'}
                </p>
              ) : (
                <ul className="space-y-1 max-lg:space-y-2">
                  {filteredCats.map((mc) => {
                    const isActive = mc.is_active !== false;
                    return (
                      <li
                        key={mc.id}
                        className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-hover max-lg:rounded-2xl max-lg:bg-canvas max-lg:p-3"
                      >
                        <span
                          title={`Display order #${mc.order}`}
                          className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-100 font-mono text-xs font-semibold text-emerald-700 max-lg:rounded-full"
                        >
                          {mc.order}
                        </span>
                        <Thumb src={mc.imageUrl} name={mc.label} />
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-sm font-medium", isActive ? "text-ink" : "text-muted")}>
                            {mc.label}
                          </p>
                          <p className="truncate font-mono text-xs text-muted" title={mc.category_id}>
                            #{mc.category_id.slice(-8)}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            aria-label="Change Position"
                            className="max-lg:size-10 max-lg:justify-center max-lg:rounded-full max-lg:p-0"
                            disabled={!canModify || orderedCats.length < 2}
                            onClick={() => setCatSwapFromId(mc.id)}
                          >
                            <ArrowUpDown size={13} /> <span className="max-lg:hidden">Change Position</span>
                          </Button>
                          <StatusToggle
                            checked={isActive}
                            itemName={mc.label}
                            disabled={!canModify}
                            onToggle={(nextActive) =>
                              dispatch(
                                toggleMerchantCategoryActiveThunk({
                                  merchant_id: merchantId,
                                  id: mc.id,
                                  product_category: mc.category_id,
                                  nextActive,
                                })
                              ).unwrap()
                            }
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* ================= COLUMN 2: SUB-CATEGORIES CARD ================= */}
          <section
            className={cn(
              "flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface max-lg:rounded-3xl",
              mobileTab !== "subs" && "max-lg:hidden"
            )}
          >
            <header className="flex flex-wrap items-start justify-between gap-2 px-4 pt-4">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-ink max-lg:text-lg">Sub-Categories</h2>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted">
                    {orderedSubs.length} {orderedSubs.length === 1 ? "item" : "items"}
                  </p>
                  <RefreshButton
                    size="sm"
                    isRefreshing={subsLoading && orderedSubs.length > 0}
                    onRefresh={async () => {
                      await dispatch(fetchMerchantSubsThunk(merchantId));
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  className="max-lg:h-10 max-lg:rounded-full"
                  disabled={!canModify || merchantActiveCategoryOptions.length === 0}
                  onClick={() => {
                    setFilterCatId("");
                    setPickedSubId("");
                    setAddSubOpen(true);
                  }}
                >
                  <Plus size={14} /> Add sub-category
                </Button>
              </div>
            </header>

            <div className="space-y-1.5 px-4 pb-3 pt-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <SearchableSelect
                  aria-label="Filter sub-categories by category"
                  value={subFilterCatId}
                  onChange={(catId) => setSubFilterCatId(catId)}
                  placeholder="Category: All"
                  options={[
                    { value: "", label: "All Categories" },
                    ...orderedCats.map((c) => ({
                      value: c.category_id,
                      label: `${c.label}`,
                    })),
                  ]}
                />

                <div className="relative">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <Input
                    type="search"
                    aria-label="Search merchant sub-categories"
                    placeholder="Search sub-category or order #..."
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    className="pl-9 max-lg:h-11 max-lg:rounded-full"
                  />
                </div>
              </div>

              {(subFilterCatId || subSearch.trim()) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSubFilterCatId("");
                      setSubSearch("");
                    }}
                    className="cursor-pointer text-xs text-muted underline hover:text-ink"
                  >
                    Reset filter
                  </button>
                </div>
              )}
            </div>

            <div
              className={cn(
                "h-[360px] overflow-y-auto overscroll-contain border-t border-line p-2 transition-opacity max-lg:h-auto max-lg:overflow-visible lg:h-[calc(100vh-290px)] lg:min-h-[380px] lg:max-h-[560px]",
                subsLoading && orderedSubs.length > 0 && "opacity-60"
              )}
            >
              {subsLoading && orderedSubs.length === 0 ? (
                <div className="space-y-2 p-1">
                  {[0, 1, 2, 3].map((n) => (
                    <div key={n} className="h-14 animate-pulse rounded-lg bg-hover" />
                  ))}
                </div>
              ) : filteredSubs.length === 0 ? (
                <p className="px-3 py-10 text-center text-sm text-muted">
                  {subSearch.trim()
                    ? `Nothing matches “${subSearch.trim()}”.`
                    : 'No sub-categories yet. Use “Add sub-category”.'}
                </p>
              ) : (
                <ul className="space-y-1 max-lg:space-y-2">
                  {filteredSubs.map((ms) => {
                    const isActive = ms.is_active !== false;
                    return (
                      <li
                        key={ms.id}
                        className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-hover max-lg:rounded-2xl max-lg:bg-canvas max-lg:p-3"
                      >
                        <span
                          title={`Display order #${ms.order} in ${ms.resolvedCategoryName}`}
                          className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-100 font-mono text-xs font-semibold text-emerald-700 max-lg:rounded-full"
                        >
                          {ms.order}
                        </span>
                        <Thumb src={ms.imageUrl} name={ms.label} />
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-sm font-medium", isActive ? "text-ink" : "text-muted")}>
                            {ms.label}
                          </p>
                          <p className="truncate text-xs text-muted" title={ms.resolvedCategoryName}>
                            {ms.resolvedCategoryName}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            aria-label="Change Position"
                            className="max-lg:size-10 max-lg:justify-center max-lg:rounded-full max-lg:p-0"
                            disabled={
                              !canModify ||
                              orderedSubs.filter((s) => s.resolvedCategoryId === ms.resolvedCategoryId).length < 2
                            }
                            onClick={() => setSubSwapFromId(ms.id)}
                          >
                            <ArrowUpDown size={13} /> <span className="max-lg:hidden">Change Position</span>
                          </Button>
                          <StatusToggle
                            checked={isActive}
                            itemName={ms.label}
                            disabled={!canModify}
                            onToggle={(nextActive) =>
                              dispatch(
                                toggleMerchantSubCategoryActiveThunk({
                                  merchant_id: merchantId,
                                  id: ms.id,
                                  product_category: ms.resolvedCategoryId,
                                  product_subcategory: ms.sub_category_id,
                                  nextActive,
                                })
                              ).unwrap()
                            }
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ================= ADD CATEGORY MODAL ================= */}
      <Modal open={addCatOpen} onClose={() => setAddCatOpen(false)} title="Add Category">
        <form onSubmit={handleAddCategory} className="space-y-5">
          <SearchableSelect
            label={`Type (${typeName})`}
            value={pickedCatId}
            onChange={setPickedCatId}
            placeholder={
              addCategoryOptions.length === 0
                ? "All active categories are already added"
                : "Search and select a category..."
            }
            disabled={addCategoryOptions.length === 0 || savingCat}
            options={addCategoryOptions}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setAddCatOpen(false)} disabled={savingCat}>
              Cancel
            </Button>
            <Button type="submit" disabled={!pickedCatId || savingCat}>
              {savingCat ? "Adding..." : "Add category"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= ADD SUB-CATEGORY MODAL ================= */}
      <Modal open={addSubOpen} onClose={() => setAddSubOpen(false)} title="Add Sub-Category">
        <form onSubmit={handleAddSubCategory} className="space-y-5">
          <div className="space-y-1">
            <SearchableSelect
              label="Category (Optional)"
              value={filterCatId}
              onChange={(val) => {
                setFilterCatId(val);
                setPickedSubId("");
              }}
              placeholder="Search and select a category..."
              disabled={savingSub}
              options={merchantActiveCategoryOptions}
            />
            {filterCatId && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFilterCatId("");
                    setPickedSubId("");
                  }}
                  className="cursor-pointer text-xs text-muted underline hover:text-ink"
                >
                  Clear category filter
                </button>
              </div>
            )}
          </div>

          <SearchableSelect
            label="Sub-Category *"
            value={pickedSubId}
            onChange={setPickedSubId}
            placeholder={
              addSubCategoryOptions.length === 0
                ? "No available sub-categories"
                : "Search and select a sub-category..."
            }
            disabled={addSubCategoryOptions.length === 0 || savingSub}
            options={addSubCategoryOptions}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setAddSubOpen(false)} disabled={savingSub}>
              Cancel
            </Button>
            <Button type="submit" disabled={!pickedSubId || savingSub}>
              {savingSub ? "Adding..." : "Add sub-category"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= CHANGE CATEGORY POSITION MODAL ================= */}
      <Modal
        open={Boolean(catSwapFromId)}
        onClose={() => !swappingOrder && setCatSwapFromId(null)}
        size="md"
        title="Change Category Position"
      >
        <DisplayOrderSwap
          items={orderedCats}
          selectedFromId={catSwapFromId}
          lockFromItem
          itemLabel="Selected Category"
          disabled={!canModify || swappingOrder}
          className="rounded-xl border border-line bg-canvas/40 p-4 sm:border-t"
          onSwap={async (from, to) => {
            setSwappingOrder(true);
            try {
              await dispatch(
                swapMerchantCategoryOrderThunk({
                  merchant_id: merchantId,
                  current_cat_id: from.id,
                  updated_cat_id: to.id,
                  current_position: from.order,
                  updated_position: to.order,
                })
              ).unwrap();
              toast.success(`Swapped #${from.order} (${from.label}) with #${to.order} (${to.label})`);
              setCatSwapFromId(null);
            } catch (err) {
              toast.error(typeof err === "string" ? err : "Failed to change category position");
            } finally {
              setSwappingOrder(false);
            }
          }}
        />
      </Modal>

      {/* ================= CHANGE SUB-CATEGORY POSITION MODAL ================= */}
      <Modal
        open={Boolean(subSwapFromId)}
        onClose={() => !swappingOrder && setSubSwapFromId(null)}
        size="md"
        title="Change Sub-Category Position"
      >
        <DisplayOrderSwap
          items={subCategoriesInSwapGroup}
          selectedFromId={subSwapFromId}
          lockFromItem
          itemLabel="Selected Sub-Category"
          subtitle="Direct change position within category"
          disabled={!canModify || swappingOrder}
          className="rounded-xl border border-line bg-canvas/40 p-4 sm:border-t"
          topSlot={
            selectedSubForSwap && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-ink">Category (Locked)</p>
                <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink">
                  <span className="truncate">{selectedSubForSwap.resolvedCategoryName}</span>
                </div>
              </div>
            )
          }
          onSwap={async (from, to) => {
            setSwappingOrder(true);
            try {
              await dispatch(
                swapMerchantSubCategoryOrderThunk({
                  merchant_id: merchantId,
                  product_category: from.resolvedCategoryId,
                  current_subcategory_id: from.id,
                  updated_subcategory_id: to.id,
                  current_position: from.order,
                  updated_position: to.order,
                })
              ).unwrap();
              toast.success(`Swapped #${from.order} (${from.label}) with #${to.order} (${to.label})`);
              setSubSwapFromId(null);
            } catch (err) {
              toast.error(typeof err === "string" ? err : "Failed to change sub-category position");
            } finally {
              setSwappingOrder(false);
            }
          }}
        />
      </Modal>
    </div>
  );
}