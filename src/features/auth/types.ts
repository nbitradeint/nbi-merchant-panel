export const ASSIGNABLE_ROLES = ["admin", "manager", "data_entry", "accountant", "officer"] as const;
export const ROLES = ["super_admin", ...ASSIGNABLE_ROLES] as const;
export type Role = (typeof ROLES)[number];

export type SessionUser = {
  id: string;
  merchant_id: string;
  name: string;
  role: string; 
  email: string;
  phone: string | null;
};