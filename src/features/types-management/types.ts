export const LEVELS = ["types", "categories", "sub-categories"] as const;
export type CatalogLevel = (typeof LEVELS)[number];

export const isLevel = (value: string): value is CatalogLevel => (LEVELS as readonly string[]).includes(value);

export type VariantOptionTemplate = {
  code: string;
  label: string;
  values: string[];
  allow_custom_values?: boolean;
};

export type CatalogItem = {
  id: string;
  name: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string | null;
  parentId?: string;
  variantOptions?: VariantOptionTemplate[];
};

export type CatalogPage = {
  items: CatalogItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  
};