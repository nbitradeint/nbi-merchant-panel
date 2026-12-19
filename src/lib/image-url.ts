import "server-only";

// The backend sends a file name like "1794735612956-955240311.jpeg". This builds the full address.
export function buildImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const base = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}/${value.replace(/^\/+/, "")}`;
}