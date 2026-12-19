import "server-only";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { buildImageUrl } from "@/lib/image-url";
import { LEVEL_CONFIG } from "./levels";
import type { CatalogItem, CatalogLevel, CatalogPage } from "./types";

export type CatalogResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

const recordSchema = z.record(z.string(), z.unknown());
const listSchema = z.object({ data: z.array(recordSchema) }); // assumption: { success, data: [...] }
const oneSchema = z.object({ data: recordSchema });

function failure(res: { status: number; message: string | null }): CatalogResult<never> {
  if (res.status === 0) {
    return { ok: false, status: 502, message: "Cannot reach the server. Check your connection and try again." };
  }
  if (res.status === 401) return { ok: false, status: 401, message: "Your session has expired. Please sign in again." };
  if (res.message) {
    return { ok: false, status: res.status || 500, message: res.message };
  }
  return { ok: false, status: 502, message: "The server had a problem. Please try again shortly." };
}

// backend record -> what the screen uses
function toItem(level: CatalogLevel, raw: Record<string, unknown>): CatalogItem | null {
  const cfg = LEVEL_CONFIG[level];
  const id = raw._id;
  const name = raw[cfg.nameField];
  if (typeof id !== "string" || typeof name !== "string") return null;
  const image = raw[cfg.imageField];

  let parentId: string | undefined;
  if (level === "categories" && raw.type_id) {
    parentId = typeof raw.type_id === "object" && raw.type_id !== null && "_id" in raw.type_id
      ? String((raw.type_id as { _id: unknown })._id)
      : String(raw.type_id);
  } else if (level === "sub-categories" && raw.category_id) {
    parentId = typeof raw.category_id === "object" && raw.category_id !== null && "_id" in raw.category_id
      ? String((raw.category_id as { _id: unknown })._id)
      : String(raw.category_id);
  }

  return {
    id,
    name,
    imageUrl: buildImageUrl(typeof image === "string" ? image : null),
    isActive: raw.is_active !== false,
    createdAt: typeof raw.created_at === "string" ? raw.created_at : null,
    parentId,
    variantOptions: Array.isArray(raw.variant_options_template)
      ? (raw.variant_options_template as CatalogItem["variantOptions"])
      : undefined,
  };
}



const newestFirst = (a: CatalogItem, b: CatalogItem) =>
  (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name);

export async function listCatalog(
  level: CatalogLevel,
  params: { page: number; search: string; limit?: number; parentId?: string },
  token: string
): Promise<CatalogResult<CatalogPage>> {
  const res = await apiFetch(LEVEL_CONFIG[level].path, { token });
  if (!res.ok) return failure(res);

  const parsed = listSchema.safeParse(res.body);
  if (!parsed.success) {
    return { ok: false, status: 502, message: "The server sent the list in an unexpected format." };
  }

  let all = parsed.data.data
    .map((record) => toItem(level, record))
    .filter((item): item is CatalogItem => item !== null)
    .sort(newestFirst);

  // Filter by parent Type or parent Category first
  if (params.parentId) {
    all = all.filter((i) => i.parentId === params.parentId);
  }

  const q = params.search.trim().toLowerCase();
  const filtered = q
    ? all.filter((i) => i.name.toLowerCase().includes(q) || i.id.toLowerCase().includes(q))
    : all;

  const limit = params.limit ?? LEVEL_CONFIG[level].pageSize;
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const page = Math.min(Math.max(1, params.page), totalPages);

  return {
    ok: true,
    data: {
      items: filtered.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total: filtered.length,
      totalPages,
    },
  };
}

export async function createCatalogItem(
  level: CatalogLevel,
  form: FormData,
  token: string
): Promise<CatalogResult<CatalogItem>> {
  const res = await apiFetch(LEVEL_CONFIG[level].path, { method: "POST", body: form, token, timeoutMs: 30000 });
  if (!res.ok) return failure(res);

  const parsed = oneSchema.safeParse(res.body);
  const item = parsed.success ? toItem(level, parsed.data.data) : null;
  if (!item) return { ok: false, status: 502, message: "The item was saved, but the server's reply was unexpected." };
  return { ok: true, data: item };
}

// assumption: PATCH <path>/<id> with { is_active }. 
export async function setCatalogActive(
  level: CatalogLevel,
  id: string,
  isActive: boolean,
  token: string
): Promise<CatalogResult<{ is_active: boolean }>> {
  const res = await apiFetch(`${LEVEL_CONFIG[level].path}/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { is_active: isActive },
    token,
  });
  return res.ok ? { ok: true, data: { is_active: isActive } } : failure(res);
}

export async function updateCatalogItem(
  level: CatalogLevel,
  id: string,
  form: FormData,
  token: string
): Promise<CatalogResult<CatalogItem>> {
  const res = await apiFetch(`${LEVEL_CONFIG[level].path}/${encodeURIComponent(id)}`, {
    method: "PATCH", // Change to "PUT" if your senior's backend expects PUT
    body: form,
    token,
    timeoutMs: 30000,
  });
  if (!res.ok) return failure(res);

  const parsed = oneSchema.safeParse(res.body);
  const item = parsed.success ? toItem(level, parsed.data.data) : null;
  if (!item) return { ok: false, status: 502, message: "The item was updated, but the server's reply was unexpected." };
  return { ok: true, data: item };
}
