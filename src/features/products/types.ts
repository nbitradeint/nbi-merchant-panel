export type LessType = "FIXED" | "PERCENTAGE";

export interface PopulatedMerchantRef {
  _id: string;
  shop_name?: string;
}

export interface PopulatedTypeRef {
  _id: string;
  type_name?: string;
}

export interface ProductRetail {
  price: number;
  less_type: LessType;
  less_amount: number;
  sale_price: number;
  is_available: boolean;
}

export interface ProductStock {
  quantity: number;
  low_stock_alert: number;
  max_allowed_stock: number;
}

export interface ProductWholesale {
  enabled: boolean;
  min_quantity: number;
  max_quantity: number;
  price: number;
}

export interface IProduct {
  _id?: string;
  merchant_id: string | PopulatedMerchantRef;
  type_id: string | PopulatedTypeRef;
  product_category: string;
  product_subcategory: string;
  product_title: string;
  web_img: string;
  app_img: string;
  details_img?: string[];
  product_description: string;
  favourite_product_by_merchant: boolean;
  favourite_product_by_nbi: boolean;
  show_on_web: boolean;
  is_active: boolean;
  purchase_price: number;
  retail: ProductRetail;
  stock: ProductStock;
  wholesale: ProductWholesale;
  has_variant: boolean;
  option_definitions?: unknown[];
  barcode?: string;
  product_slug?: string;
  created_at?: string;
  updated_at?: string;
}

export type ProductSubmitPayload = Omit<
  IProduct,
  | "_id"
  | "is_active"
  | "barcode"
  | "product_slug"
  | "created_at"
  | "updated_at"
  | "web_img"
  | "app_img"
  | "merchant_id"
  | "type_id"
> & {
  merchant_id: string;
  type_id: string;
  web_img?: string;
  app_img?: string;
  web_img_file?: File | null;
  app_img_file?: File | null;
  details_img_files?: File[];
};

export function getProductMerchantId(raw: IProduct["merchant_id"] | undefined): string {
  if (!raw) return "";
  return typeof raw === "string" ? raw : raw._id ?? "";
}

export function getProductMerchantName(raw: IProduct["merchant_id"] | undefined): string | undefined {
  if (!raw || typeof raw === "string") return undefined;
  return raw.shop_name;
}

export function getProductTypeId(raw: IProduct["type_id"] | undefined): string {
  if (!raw) return "";
  return typeof raw === "string" ? raw : raw._id ?? "";
}

export function getProductTypeName(raw: IProduct["type_id"] | undefined): string | undefined {
  if (!raw || typeof raw === "string") return undefined;
  return raw.type_name;
}