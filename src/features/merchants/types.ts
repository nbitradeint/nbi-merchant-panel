export type SellerType = "B2C" | "B2B" | "BOTH";


export interface IMerchantBankDetails {
  bank_name?: string;
  branch?: string;
  account_holder_name?: string;
  account_no?: string;
}

export interface IMerchant {
  _id?: string;
  shop_name: string;
  type_id?: string;
  shop_address: string;
  contact_no: string;
  alternative_contact_no?: string;
  email?: string;
  tin_number?: string;
  national_id?: string;
  shop_owner: string;
  minimum_order_amount: number;
  delivery_notice?: string;
  shop_notice?: string;
  ref_info?: string;
  shop_doc?: string[];
  shop_banner_app?: string;
  shop_banner_web?: string;
  district: string;
  division: string;
  is_closed: boolean;
  is_banned: boolean;
  banned_resson?: string;
  seller_type: SellerType;
  is_active: boolean;
  bank_details?: IMerchantBankDetails;
  created_by?: string;
  updated_by?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateMerchantInput = Omit<
  IMerchant,
  | "_id"
  | "is_active"
  | "created_by"
  | "updated_by"
  | "is_closed"
  | "is_banned"
  | "banned_resson"
  | "minimum_order_amount"
  | "delivery_notice"
  | "shop_notice"
  | "createdAt"
  | "updatedAt"
>;

export type MerchantSubmitPayload = CreateMerchantInput & {
  shop_doc_files?: File[];
  shop_banner_web_file?: File | null;
  shop_banner_app_file?: File | null;
};


export type MerchantRequestStatus = "Pending" | "Rejected" | "Accepted";

export interface IRequestedMerchant {
  _id: string;
  shop_name: string;
  type_id?: string | { _id: string; name?: string };
  shop_address: string;
  contact_no: string;
  alternative_contact_no?: string | null;
  email?: string | null;
  tin_number?: string | null;
  national_id?: string | null;
  shop_owner: string;
  ref_info?: string;
  shop_doc?: string[];
  shop_banner_app?: string;
  shop_banner_web?: string;
  district: string;
  division: string;
  seller_type: "B2C" | "B2B" | "BOTH";
  bank_details?: IMerchantBankDetails;
  status: MerchantRequestStatus;
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MerchantRequestQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: MerchantRequestStatus | "";
}


