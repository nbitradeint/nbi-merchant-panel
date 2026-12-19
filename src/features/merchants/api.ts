import { ENDPOINTS } from "@/config/endpoints";
import { normalizePhone } from "@/lib/format";
import type {
  IMerchant,
  IRequestedMerchant,
  MerchantRequestQueryParams,
  MerchantRequestStatus,
  MerchantSubmitPayload,
} from "./types";

const PUBLIC_IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL ?? "";

export function getMerchantImageUrl(value?: string | null): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  return `${PUBLIC_IMAGE_BASE.replace(/\/+$/, "")}/${value.replace(/^\/+/, "")}`;
}

async function parseResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      json &&
      typeof json === "object" &&
      "message" in json &&
      typeof (json as { message: unknown }).message === "string"
        ? (json as { message: string }).message
        : fallbackError;
    throw new Error(msg);
  }
  if (json && typeof json === "object") {
    if ("data" in json && (json as { data: unknown }).data !== undefined) {
      return (json as { data: T }).data;
    }
    if ("merchants" in json && Array.isArray((json as { merchants: unknown }).merchants)) {
      return (json as { merchants: T }).merchants;
    }
  }
  return json as T;
}

function buildMerchantFormData(payload: Partial<MerchantSubmitPayload>): FormData {
  const formData = new FormData();

  const textFields: (keyof MerchantSubmitPayload)[] = [
    "shop_name",
    "shop_owner",
    "shop_address",
    "contact_no",
    "alternative_contact_no",
    "email",
    "division",
    "district",
    "seller_type",
    "type_id",
    "tin_number",
    "national_id",
    "ref_info",
  ];

  for (const key of textFields) {
    const raw = payload[key];
    if (typeof raw !== "string" || raw.trim() === "") continue;
    const value =
      key === "contact_no" || key === "alternative_contact_no" ? normalizePhone(raw) : raw.trim();
    formData.append(key, value);
  }

  if (payload.bank_details) {
    const bankData = {
      bank_name: payload.bank_details.bank_name?.trim() ?? "",
      branch: payload.bank_details.branch?.trim() ?? "",
      account_holder_name: payload.bank_details.account_holder_name?.trim() ?? "",
      account_no: payload.bank_details.account_no?.trim() ?? "",
    };
    formData.append("bank_details", JSON.stringify(bankData));
  }

  // Single banner files
  if (payload.shop_banner_web_file instanceof File) {
    formData.append(
      "shop_banner_web",
      payload.shop_banner_web_file,
      payload.shop_banner_web_file.name
    );
  }
  if (payload.shop_banner_app_file instanceof File) {
    formData.append(
      "shop_banner_app",
      payload.shop_banner_app_file,
      payload.shop_banner_app_file.name
    );
  }

  // Multiple shop_doc files
  if (Array.isArray(payload.shop_doc_files)) {
    for (const file of payload.shop_doc_files) {
      if (file instanceof File) {
        formData.append("shop_doc", file, file.name);
      }
    }
  }

  // Carry over existing banner keys if no File was attached
  if (!(payload.shop_banner_web_file instanceof File) && payload.shop_banner_web) {
    formData.append("shop_banner_web", payload.shop_banner_web);
  }
  if (!(payload.shop_banner_app_file instanceof File) && payload.shop_banner_app) {
    formData.append("shop_banner_app", payload.shop_banner_app);
  }

  // Carry over existing shop_doc keys if present
  if (Array.isArray(payload.shop_doc)) {
    for (const docKey of payload.shop_doc) {
      if (typeof docKey === "string" && docKey.trim() !== "") {
        formData.append("shop_doc", docKey.trim());
      }
    }
  }

  return formData;
}

function buildCleanMerchantJson(
  payload: Partial<MerchantSubmitPayload> & Partial<IMerchant>
): Record<string, unknown> {
  const {
    shop_doc_files: _docs,
    shop_banner_web_file: _web,
    shop_banner_app_file: _app,
    ...rest
  } = payload;

  const cleanJson: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) {
    if (v === "" || v === undefined) continue;
    if ((k === "contact_no" || k === "alternative_contact_no") && typeof v === "string") {
      cleanJson[k] = normalizePhone(v);
    } else {
      cleanJson[k] = v;
    }
  }
  return cleanJson;
}

export async function getMerchants(): Promise<IMerchant[]> {
  const res = await fetch(ENDPOINTS.MERCHANTS.LIST, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  const data = await parseResponse<IMerchant[]>(res, "Failed to fetch merchants");
  return Array.isArray(data) ? data : [];
}

function mimeTypeFromFilename(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return "image/jpeg";
}

async function urlToFile(key: string, fallbackName: string): Promise<File | null> {
  const base = PUBLIC_IMAGE_BASE.replace(/\/+$/, "");
  const relativePath =
    base && key.startsWith(base)
      ? key.slice(base.length).replace(/^\/+/, "")
      : key.replace(/^\/+/, "");

  const fetchUrl = /^https?:\/\//i.test(relativePath)
    ? relativePath
    : `/_cdn/${relativePath}`;

  try {
    const res = await fetch(fetchUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    const filename = relativePath.split("/").pop() || fallbackName;
    const mimeType = blob.type.startsWith("image/")
      ? blob.type
      : mimeTypeFromFilename(filename);

    return new File([blob], filename, { type: mimeType });
  } catch (err) {
    console.warn("[urlToFile] Failed to fetch image:", fetchUrl, err);
    return null;
  }
}

export async function createMerchant(payload: MerchantSubmitPayload): Promise<IMerchant> {
  const resolvedPayload: MerchantSubmitPayload = { ...payload };

  // Convert prefilled banner keys into File objects for Multer
  if (!(resolvedPayload.shop_banner_web_file instanceof File) && resolvedPayload.shop_banner_web) {
    const webFile = await urlToFile(resolvedPayload.shop_banner_web, "web-banner.jpg");
    if (webFile) resolvedPayload.shop_banner_web_file = webFile;
  }
  if (!(resolvedPayload.shop_banner_app_file instanceof File) && resolvedPayload.shop_banner_app) {
    const appFile = await urlToFile(resolvedPayload.shop_banner_app, "app-banner.jpg");
    if (appFile) resolvedPayload.shop_banner_app_file = appFile;
  }

  // Convert prefilled shop_doc string keys into File objects and combine with newly selected files
  if (Array.isArray(resolvedPayload.shop_doc) && resolvedPayload.shop_doc.length > 0) {
    const convertedDocs: File[] = [];
    const remainingKeys: string[] = [];

    for (let i = 0; i < resolvedPayload.shop_doc.length; i++) {
      const docKey = resolvedPayload.shop_doc[i];
      if (!docKey) continue;
      const docFile = await urlToFile(docKey, `shop-doc-${i + 1}.jpg`);
      if (docFile) {
        convertedDocs.push(docFile);
      } else {
        remainingKeys.push(docKey);
      }
    }

    resolvedPayload.shop_doc_files = [
      ...convertedDocs,
      ...(resolvedPayload.shop_doc_files ?? []),
    ].slice(0, 8);
    resolvedPayload.shop_doc = remainingKeys;
  }

  const formData = buildMerchantFormData(resolvedPayload);
  const res = await fetch(ENDPOINTS.MERCHANTS.CREATE, {
    method: "POST",
    headers: { Accept: "application/json" },
    credentials: "include",
    body: formData,
  });
  return parseResponse<IMerchant>(res, "Failed to create merchant");
}

export async function updateMerchant(
  id: string,
  payload: Partial<MerchantSubmitPayload> & Partial<IMerchant>
): Promise<IMerchant> {
  const keptDocs = Array.isArray(payload.shop_doc) ? payload.shop_doc : undefined;
  const hasNewFiles =
    payload.shop_banner_web_file instanceof File ||
    payload.shop_banner_app_file instanceof File ||
    (Array.isArray(payload.shop_doc_files) && payload.shop_doc_files.length > 0);

  if (hasNewFiles) {
    const formData = buildMerchantFormData(payload);

    const res = await fetch(ENDPOINTS.MERCHANTS.UPDATE(id), {
      method: "PATCH",
      headers: { Accept: "application/json" },
      credentials: "include",
      body: formData,
    });
    const updated = await parseResponse<IMerchant>(res, "Failed to update merchant");

    if (keptDocs) {
      const returnedDocs = Array.isArray(updated.shop_doc) ? updated.shop_doc : [];
      const mergedDocs = Array.from(new Set([...keptDocs, ...returnedDocs])).slice(0, 8);

      const syncRes = await fetch(ENDPOINTS.MERCHANTS.UPDATE(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "include",
        body: JSON.stringify({ shop_doc: mergedDocs }),
      });
      const synced = await parseResponse<IMerchant>(syncRes, "Failed to sync documents").catch(
        () => updated
      );
      return { ...updated, ...synced, shop_doc: mergedDocs };
    }

    return updated;
  }

  const cleanJson = buildCleanMerchantJson(payload);

  const res = await fetch(ENDPOINTS.MERCHANTS.UPDATE(id), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(cleanJson),
  });
  return parseResponse<IMerchant>(res, "Failed to update merchant");
}

export async function getMerchantRequests(params?: MerchantRequestQueryParams) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);

  const qs = query.toString();
  const url = `${ENDPOINTS.MERCHANT_REQUESTS.LIST}${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || "Failed to fetch merchant requests");
  }
  return {
    success: true,
    data: Array.isArray(json?.data) ? (json.data as IRequestedMerchant[]) : [],
    meta: json?.meta as
      | { page: number; limit: number; total: number; totalPages: number }
      | undefined,
  };
}

export async function getMerchantRequestById(id: string) {
  const res = await fetch(ENDPOINTS.MERCHANT_REQUESTS.DETAIL(id), {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  const data = await parseResponse<IRequestedMerchant>(
    res,
    "Failed to load merchant request details"
  );
  return { success: true, data };
}

export async function updateMerchantRequestStatus(
  id: string,
  status: MerchantRequestStatus
) {
  const res = await fetch(ENDPOINTS.MERCHANT_REQUESTS.UPDATE(id), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });
  const data = await parseResponse<IRequestedMerchant>(
    res,
    "Failed to update request status"
  );
  return { success: true, data };
}

export async function deleteMerchantRequest(id: string) {
  const res = await fetch(ENDPOINTS.MERCHANT_REQUESTS.DELETE(id), {
    method: "DELETE",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  await parseResponse<unknown>(res, "Failed to delete merchant request");
  return { success: true };
}