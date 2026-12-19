export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export const DEFAULT_MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB per image (set by the backend team)

const EXTENSIONS: Record<string, readonly string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
};

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// "JPG, JPEG, PNG, WEBP, GIF"
export const typeNames = (types: readonly string[]) =>
  types
    .flatMap((t) => EXTENSIONS[t] ?? [])
    .map((e) => e.toUpperCase())
    .join(", ");

// Returns an error message, or null when the file is fine.
// Both the file type AND the file name ending must be on the allowed list.
export function validateImage(
  file: File,
  { types = IMAGE_TYPES, maxBytes = DEFAULT_MAX_IMAGE_BYTES }: { types?: readonly string[]; maxBytes?: number } = {}
): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExtensions = types.flatMap((t) => EXTENSIONS[t] ?? []);

  if (!types.includes(file.type) || !allowedExtensions.includes(extension)) {
    return `${file.name}: only ${typeNames(types)} images are allowed.`;
  }
  if (file.size === 0) return `${file.name}: the file is empty.`;
  if (file.size > maxBytes) return `${file.name}: too large (max ${formatBytes(maxBytes)}).`;
  return null;
}