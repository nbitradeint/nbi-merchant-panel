"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SingleFileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { LEVEL_CONFIG } from "../levels";
import { addFormSchema, type AddFormValues } from "../schema";
import {
  createCatalogItemThunk,
  fetchCatalogLevel,
  updateCatalogItemThunk,
} from "../slice";
import type { CatalogItem, CatalogLevel } from "../types";
import {
  ALLOWED_VARIANT_CODES,
  VARIANT_PRESETS,
  normalizeSuggestedValues,
  type VariantCode,
} from "../variant-presets";

interface VariantAxis {
  code: VariantCode;
  label: string;
  rawValues: string;
}

export function AddItemDialog({
  level,
  editingItem = null,
  onClose,
}: {
  level: CatalogLevel | null;
  editingItem?: CatalogItem | null;
  onClose: () => void;
}) {
  const title = level
    ? `${editingItem ? "Edit" : "Add"} ${LEVEL_CONFIG[level].singular}`
    : "";

  return (
    <Modal open={!!level} onClose={onClose} title={title}>
      {level && (
        <AddForm
          key={`${level}-${editingItem?.id ?? "new"}`}
          level={level}
          editingItem={editingItem}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function AddForm({
  level,
  editingItem,
  onClose,
}: {
  level: CatalogLevel;
  editingItem: CatalogItem | null;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const isEdit = Boolean(editingItem);
  const cfg = LEVEL_CONFIG[level];

  const [isPending, setIsPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [image, setImage] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | undefined>();
  const [parentError, setParentError] = useState<string | undefined>();

  const [parentId, setParentId] = useState<string>(editingItem?.parentId ?? "");
  const [variantAxes, setVariantAxes] = useState<VariantAxis[]>(() =>
    (editingItem?.variantOptions ?? []).map((v) => ({
      code: v.code as VariantCode,
      label: v.label,
      rawValues: v.values.join(", "),
    }))
  );

  const { register, handleSubmit, formState: { errors } } = useForm<AddFormValues>({
    resolver: zodResolver(addFormSchema),
    defaultValues: { name: editingItem?.name ?? "" },
  });
  const [variantError, setVariantError] = useState<string | undefined>();

  const allTypes = useAppSelector((s) => s.typesManagement.types);
  const allCategories = useAppSelector((s) => s.typesManagement.categories);

  useEffect(() => {
    if (allTypes.length === 0) void dispatch(fetchCatalogLevel("types"));
    if (level === "sub-categories" && allCategories.length === 0) {
      void dispatch(fetchCatalogLevel("categories"));
    }
  }, [dispatch, level, allTypes.length, allCategories.length]);

  const activeTypeIds = new Set(allTypes.filter((t) => t.isActive).map((t) => t.id));
  const availableTypes = allTypes.filter(
    (t) => t.isActive || (isEdit && t.id === editingItem?.parentId)
  );

  const availableCategories = allCategories.filter((c) => {
    const parentTypeActive = !c.parentId || activeTypeIds.has(c.parentId);
    const selfAndParentActive = c.isActive && parentTypeActive;
    return selfAndParentActive || (isEdit && c.id === editingItem?.parentId);
  });

  const addAxis = () => {
    if (variantAxes.length >= 3) return;
    const defaultPreset = VARIANT_PRESETS[0];
    setVariantAxes([
      ...variantAxes,
      {
        code: defaultPreset.code,
        label: defaultPreset.label,
        rawValues: defaultPreset.defaultValues.join(", "),
      },
    ]);
    setVariantError(undefined);
  };

  const removeAxis = (index: number) => {
    setVariantAxes(variantAxes.filter((_, i) => i !== index));
  };

  const updateAxis = (index: number, changes: Partial<VariantAxis>) => {
    setVariantAxes((prev) =>
      prev.map((axis, i) => {
        if (i !== index) return axis;
        const updated = { ...axis, ...changes };
        if (changes.code) {
          const match = VARIANT_PRESETS.find((p) => p.code === changes.code);
          if (match) {
            updated.label = match.label;
            updated.rawValues = match.defaultValues.join(", ");
          }
        }
        return updated;
      })
    );
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    if (level === "categories" && !parentId) {
      setParentError("Please select a parent type.");
      return;
    }
    if (level === "sub-categories" && !parentId) {
      setParentError("Please select a parent category.");
      return;
    }
    if (!isEdit && !image) {
      setImageError(`Choose an image for this ${cfg.singular.toLowerCase()}.`);
      return;
    }

    const formData = new FormData();
    formData.set("name", values.name);
    if (image) formData.set("image", image);

    if (parentId) {
      if (level === "categories") {
        formData.set("type_id", parentId);
      }
      if (level === "sub-categories") {
        formData.set("category_id", parentId);
        const selectedCat = availableCategories.find((c) => c.id === parentId);
        if (selectedCat?.parentId) {
          formData.set("type_id", selectedCat.parentId);
        }
      }
    }

    if (level === "sub-categories" && variantAxes.length > 0) {
      const template = variantAxes.map((axis) => ({
        code: axis.code,
        label: axis.label.trim(),
        values: normalizeSuggestedValues(axis.rawValues),
        allow_custom_values: true,
      }));

      for (const t of template) {
        if (!t.label) {
          setVariantError("Every variant option must have a label.");
          return;
        }
        if (t.values.length === 0) {
          setVariantError(`Add at least one value for "${t.label}".`);
          return;
        }
      }

      formData.set("variant_options_template", JSON.stringify(template));
    }

    setIsPending(true);
    try {
      if (isEdit && editingItem) {
        const item = await dispatch(
          updateCatalogItemThunk({ level, id: editingItem.id, formData })
        ).unwrap();
        toast.success(`${item.item.name} updated`);
      } else {
        const item = await dispatch(createCatalogItemThunk({ level, formData })).unwrap();
        toast.success(`${item.item.name} added`);
      }
      onClose();
    } catch (err) {
      setSubmitError(typeof err === "string" ? err : "Failed to save item");
    } finally {
      setIsPending(false);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <SingleFileUpload
        label={`${cfg.singular} image`}
        required
        currentUrl={editingItem?.imageUrl}
        value={image}
        error={imageError}
        disabled={isPending}
        onChange={(file) => {
          setImage(file);
          setImageError(undefined);
        }}
      />

      {level === "categories" && (
        <Select
          id="parent-type"
          label="Parent Type"
          required
          value={parentId}
          error={parentError}
          onChange={(e) => {
            setParentId(e.target.value);
            setParentError(undefined);
          }}
        >
          <option value="">Select a type...</option>
          {availableTypes.map((t) => (
            <option key={t.id} value={t.id} disabled={!t.isActive}>
              {t.name}{!t.isActive ? " (Inactive)" : ""}
            </option>
          ))}
        </Select>
      )}

      {level === "sub-categories" && (
        <Select
          id="parent-category"
          label="Parent Category"
          required
          value={parentId}
          error={parentError}
          onChange={(e) => {
            setParentId(e.target.value);
            setParentError(undefined);
          }}
        >
          <option value="">Select a category...</option>
          {availableCategories.map((c) => {
            const isSelectable = c.isActive && (!c.parentId || activeTypeIds.has(c.parentId));
            return (
              <option key={c.id} value={c.id} disabled={!isSelectable}>
                {c.name}{!isSelectable ? " (Inactive)" : ""}
              </option>
            );
          })}
        </Select>
      )}

      <Input
        id="item-name"
        label={`${cfg.singular} name`}
        placeholder={`e.g. ${level === "types" ? "Electronics" : level === "categories" ? "Clothing" : "Men's T-Shirt"}`}
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />

      {level === "sub-categories" && (
        <div className="space-y-3 rounded-xl border border-line bg-canvas p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Variant Options (Max 3)</p>
              <p className="text-xs text-muted">Options buyers select on product pages (e.g., Size, Color).</p>
            </div>
            {variantAxes.length < 3 && (
              <Button type="button" size="sm" variant="secondary" onClick={addAxis}>
                <Plus size={14} /> Add option
              </Button>
            )}
          </div>

          {variantAxes.map((axis, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-line bg-surface p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted">Axis #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeAxis(idx)}
                  className="text-danger hover:text-danger/80"
                  aria-label="Remove axis"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Select
                  id={`axis-code-${idx}`}
                  label="Master Code"
                  value={axis.code}
                  onChange={(e) => updateAxis(idx, { code: e.target.value as VariantCode })}
                >
                  {ALLOWED_VARIANT_CODES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </Select>

                <Input
                  id={`axis-label-${idx}`}
                  label="Display Label"
                  value={axis.label}
                  onChange={(e) => updateAxis(idx, { label: e.target.value })}
                  placeholder="e.g. Size (Alpha), Color"
                />
              </div>

              <Input
                id={`axis-values-${idx}`}
                label="Suggested Values (comma-separated)"
                value={axis.rawValues}
                onChange={(e) => updateAxis(idx, { rawValues: e.target.value })}
                placeholder="e.g. S, M, L, XL, XXL"
              />
            </div>
          ))}

          {variantError && <p className="text-xs text-danger">{variantError}</p>}
        </div>
      )}

      {submitError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {submitError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : isEdit ? "Save changes" : `Add ${cfg.singular.toLowerCase()}`}
        </Button>
      </div>
    </form>
  );
}