import type { IProduct, ProductSubmitPayload } from "./types";

const API_BASE = "/api/products";
const PUBLIC_IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL ;

export function getProductImageUrl(value?: string | null): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const imageBase = PUBLIC_IMAGE_BASE?.replace(/\/+$/, "");
  const imagePath = value.replace(/^\/+/, "");
  return imageBase ? `${imageBase}/${imagePath}` : `/${imagePath}`;
}

async function parseResponse<T>(res: Response, fallback: string): Promise<T> {
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      json && typeof json === "object" && "message" in json && typeof (json as { message: unknown }).message === "string"
        ? (json as { message: string }).message
        : fallback;
    throw new Error(msg);
  }
  if (json && typeof json === "object" && "data" in json && (json as { data: unknown }).data !== undefined) {
    return (json as { data: T }).data;
  }
  return json as T;
}

function normalizeWholesale(wholesale?: ProductSubmitPayload["wholesale"]) {
  if (!wholesale) return undefined;
  if (!wholesale.enabled) {
    return {
      enabled: false,
      min_quantity: 1,
      max_quantity: 0,
      price: 0,
    };
  }
  return wholesale;
}

function buildProductFormData(payload: Partial<ProductSubmitPayload>): FormData {
  const fd = new FormData();

  const scalarKeys: (keyof ProductSubmitPayload)[] = [
    "merchant_id",
    "type_id",
    "product_category",
    "product_subcategory",
    "product_title",
    "product_description",
    "purchase_price",
    "show_on_web",
    "favourite_product_by_merchant",
    "favourite_product_by_nbi",
    "has_variant",
  ];

  for (const key of scalarKeys) {
    const val = payload[key];
    if (val !== undefined && val !== "" && val !== null) {
      fd.append(key, String(val));
    }
  }

  // Nested objects sent as JSON strings (matching types-management's variant_options_template)
  if (payload.retail) fd.append("retail", JSON.stringify(payload.retail));
  if (payload.stock) fd.append("stock", JSON.stringify(payload.stock));
  if (payload.wholesale) {
    fd.append("wholesale", JSON.stringify(normalizeWholesale(payload.wholesale)));
  }
  if (Array.isArray(payload.option_definitions)) {
    fd.append("option_definitions", JSON.stringify(payload.option_definitions));
  }

  // Single images: web_img & app_img
  if (payload.web_img_file instanceof File) {
    fd.append("web_img", payload.web_img_file, payload.web_img_file.name);
  }
  if (payload.app_img_file instanceof File) {
    fd.append("app_img", payload.app_img_file, payload.app_img_file.name);
  }

  // Multiple images: details_img
  if (Array.isArray(payload.details_img_files)) {
    for (const file of payload.details_img_files) {
      if (file instanceof File) fd.append("details_img", file, file.name);
    }
  }

  return fd;
}

export async function getProducts(): Promise<IProduct[]> {
  const res = await fetch(API_BASE, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "same-origin",
  });
  const data = await parseResponse<IProduct[]>(res, "Failed to fetch products");
  return Array.isArray(data) ? data : [];
}

export async function createProduct(payload: ProductSubmitPayload): Promise<IProduct> {
  const res = await fetch(API_BASE, {
    method: "POST",
    credentials: "same-origin",
    body: buildProductFormData(payload),
  });
  return parseResponse<IProduct>(res, "Failed to create product");
}

export async function updateProduct(
  id: string,
  payload: Partial<ProductSubmitPayload> & Partial<IProduct>
): Promise<IProduct> {
  const keptDetails = Array.isArray(payload.details_img) ? payload.details_img : undefined;
  const hasFiles =
    payload.web_img_file instanceof File ||
    payload.app_img_file instanceof File ||
    (Array.isArray(payload.details_img_files) && payload.details_img_files.length > 0);

  if (hasFiles) {
    const fd = buildProductFormData(payload);
    if (keptDetails) {
      for (const url of keptDetails) {
        fd.append("details_img", url);
      }
    }
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      credentials: "same-origin",
      body: fd,
    });
    const updated = await parseResponse<IProduct>(res, "Failed to update product");

    // If backend replaced details_img with only the new files, merge kept + new (up to 8)
    if (keptDetails && Array.isArray(payload.details_img_files) && payload.details_img_files.length > 0) {
      const returned = Array.isArray(updated.details_img) ? updated.details_img : [];
      const merged = Array.from(new Set([...keptDetails, ...returned])).slice(0, 8);

      const syncRes = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ details_img: merged }),
      });
      const synced = await parseResponse<IProduct>(syncRes, "Failed to sync detail images").catch(() => updated);
      return { ...updated, ...synced, details_img: merged };
    }
    return updated;
  }

  // JSON PATCH when no new files were uploaded (omit existing web_img/app_img strings)
  const {
    web_img_file: _w,
    app_img_file: _a,
    details_img_files: _d,
    web_img: _webImg,
    app_img: _appImg,
    ...cleanJson
  } = payload;

  if (cleanJson.wholesale) {
    cleanJson.wholesale = normalizeWholesale(cleanJson.wholesale);
  }

  const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cleanJson),
  });
  return parseResponse<IProduct>(res, "Failed to update product");
}


export interface ProductStatusFlags {
  favourite_product_by_merchant: boolean;
  favourite_product_by_nbi: boolean;
  show_on_web: boolean;
  is_active: boolean;
}

export async function updateProductStatus(
  id: string,
  flags: ProductStatusFlags
): Promise<Partial<IProduct>> {
  const res = await fetch(`${API_BASE}/status/${encodeURIComponent(id)}`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      favourite_product_by_merchant: Boolean(flags.favourite_product_by_merchant),
      favourite_product_by_nbi: Boolean(flags.favourite_product_by_nbi),
      show_on_web: Boolean(flags.show_on_web),
      is_active: Boolean(flags.is_active),
    }),
  });
  return parseResponse<Partial<IProduct>>(res, "Failed to update product status");
}