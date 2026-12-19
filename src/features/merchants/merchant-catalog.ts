export interface IMerchantCategory {
  _id?: string;
  merchant_id: string;
  type_id?: string;
  category_id: string;
  category_name?: string;
  display_order?: number;
  is_active?: boolean;
}

export interface IMerchantSubCategory {
  _id?: string;
  merchant_id: string;
  category_id: string;
  sub_category_id: string;
  sub_category_name?: string;
  display_order?: number;
  is_active?: boolean;
}

export interface ChangeOrderPayload {
  merchant_id: string;
  current_cat_id: string;
  updated_cat_id: string;
  current_position: number;
  updated_position: number;
}

export interface SubCategoryChangeOrderPayload {
  merchant_id: string;
  product_category: string;
  current_subcategory_id: string;
  updated_subcategory_id: string;
  current_position: number;
  updated_position: number;
}

function extractId(val: unknown): string {
  if (typeof val === "string") return val;
  if (val && typeof val === "object" && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
}

function extractName(val: unknown, key: string): string | undefined {
  if (val && typeof val === "object" && key in val) {
    const v = (val as Record<string, unknown>)[key];
    return typeof v === "string" ? v : undefined;
  }
  return undefined;
}

export async function getMerchantCategories(merchantId: string): Promise<IMerchantCategory[]> {
  const res = await fetch(`/api/merchants/${encodeURIComponent(merchantId)}/categories`, {
    credentials: "same-origin",
  });
  if (!res.ok) return [];
  const json = await res.json().catch(() => null);
  const rawList: Record<string, unknown>[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json)
    ? json
    : [];

  return rawList
    .map((item): IMerchantCategory | null => {
      const rawCat = item.product_category ?? item.category_id;
      const category_id = extractId(rawCat);
      if (!category_id) return null;
      return {
        _id: typeof item._id === "string" ? item._id : undefined,
        merchant_id: extractId(item.merchant_id) || merchantId,
        type_id: extractId(item.type_id) || undefined,
        category_id,
        category_name:
          (typeof item.category_name === "string" ? item.category_name : undefined) ??
          extractName(rawCat, "category_name"),
        display_order:
          typeof item.display_order === "number"
            ? item.display_order
            : typeof item.priority === "number"
            ? item.priority
            : undefined,
        is_active: item.is_active !== false,
      };
    })
    .filter((x): x is IMerchantCategory => x !== null);
}

export async function assignMerchantCategories(payload: {
  merchant_id: string;
  category_ids: string[];
}) {
  const res = await fetch(`/api/merchants/${encodeURIComponent(payload.merchant_id)}/categories`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category_ids: payload.category_ids }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to save merchant categories");
  }
  return res.json();
}

export async function getMerchantSubCategories(
  merchantId: string,
  categoryId?: string
): Promise<IMerchantSubCategory[]> {
  const qs = categoryId ? `?product_category=${encodeURIComponent(categoryId)}` : "";
  const res = await fetch(`/api/merchants/${encodeURIComponent(merchantId)}/sub-categories${qs}`, {
    credentials: "same-origin",
  });
  if (!res.ok) return [];
  const json = await res.json().catch(() => null);
  const rawList: Record<string, unknown>[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json)
    ? json
    : [];

  return rawList
    .map((item): IMerchantSubCategory | null => {
      const rawCat = item.product_category ?? item.category_id;
      const rawSub = item.product_subcategory ?? item.sub_category_id;
      const category_id = extractId(rawCat);
      const sub_category_id = extractId(rawSub);
      if (!sub_category_id) return null;
      return {
        _id: typeof item._id === "string" ? item._id : undefined,
        merchant_id: extractId(item.merchant_id) || merchantId,
        category_id,
        sub_category_id,
        sub_category_name:
          (typeof item.sub_category_name === "string" ? item.sub_category_name : undefined) ??
          extractName(rawSub, "sub_category_name"),
        display_order: typeof item.display_order === "number" ? item.display_order : undefined,
        is_active: item.is_active !== false,
      };
    })
    .filter((x): x is IMerchantSubCategory => x !== null);
}

export async function assignMerchantSubCategories(payload: {
  merchant_id: string;
  product_category: string;
  sub_category_ids: string[];
}) {
  const res = await fetch(`/api/merchants/${encodeURIComponent(payload.merchant_id)}/sub-categories`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product_category: payload.product_category,
      sub_category_ids: payload.sub_category_ids,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to save merchant sub-categories");
  }
  return res.json();
}

export async function toggleMerchantCategoryActive(
  merchantId: string,
  recordId: string,
  is_active: boolean
) {
  const res = await fetch(`/api/merchants/${encodeURIComponent(merchantId)}/categories`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: recordId, is_active }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to update category status");
  }
  return res.json();
}

export async function toggleMerchantSubCategoryActive(
  merchantId: string,
  recordId: string,
  is_active: boolean
) {
  const res = await fetch(`/api/merchants/${encodeURIComponent(merchantId)}/sub-categories`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: recordId, is_active }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to update sub-category status");
  }
  return res.json();
}

export async function changeMerchantCategoryOrder(payload: ChangeOrderPayload) {
  const res = await fetch(
    `/api/merchants/${encodeURIComponent(payload.merchant_id)}/categories/change-order`,
    {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to change category position");
  }
  return res.json();
}

export async function changeMerchantSubCategoryOrder(payload: SubCategoryChangeOrderPayload) {
  const res = await fetch(
    `/api/merchants/${encodeURIComponent(payload.merchant_id)}/sub-categories/change-order`,
    {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Failed to change sub-category position");
  }
  return res.json();
}