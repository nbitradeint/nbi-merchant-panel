import { ENDPOINTS } from "@/config/endpoints";
import type { CatalogLevel } from "./types";

export type LevelConfig = {
  title: string; // column heading
  singular: string;
  path: string; // backend path
  nameField: string; // field names the backend uses
  imageField: string;
  pageSize: number;
};

export const LEVEL_CONFIG: Record<CatalogLevel, LevelConfig> = {
  types: {
    title: "Types",
    singular: "Type",
    path: ENDPOINTS.CATALOG.TYPES,
    nameField: "type_name",
    imageField: "type_img",
    pageSize: 10,
  },
  categories: {
    title: "Categories",
    singular: "Category",
    path: ENDPOINTS.CATALOG.CATEGORIES,
    nameField: "category_name",
    imageField: "category_img",
    pageSize: 10,
  },
  "sub-categories": {
    title: "Sub-Categories",
    singular: "Sub-category",
    path: ENDPOINTS.CATALOG.SUB_CATEGORIES,
    nameField: "sub_category_name",
    imageField: "sub_category_img",
    pageSize: 10,
  },
};