import { z } from "zod";
import { isBdPhone } from "@/lib/format";

export const merchantFormSchema = z.object({
  // Left Column: Merchant Owner Info
  shop_owner: z.string().trim().min(2, "Shop owner name is required").max(150, "Owner name is too long"),
  contact_no: z
    .string()
    .trim()
    .min(1, "Contact number is required")
    .refine(isBdPhone, "Enter a valid Bangladesh mobile number (01XXXXXXXXX)"),
  alternative_contact_no: z
    .string()
    .trim()
    .refine((v) => v === "" || isBdPhone(v), "Enter a valid Bangladesh mobile number or leave empty"),
  email: z.string().trim().email("Enter a valid email address").optional().or(z.literal("")),
  national_id: z
    .string()
    .trim()
    .refine((v) => !v || /^(\d{10}|\d{13}|\d{17})$/.test(v), "NID must be 10, 13, or 17 digits").optional(),
  tin_number: z.string().trim().optional(),
  ref_info: z.string().trim().optional(),

  bank_details: z
    .object({
      bank_name: z.string().trim().optional(),
      branch: z.string().trim().optional(),
      account_holder_name: z.string().trim().optional(),
      account_no: z.string().trim().optional(),
    })
    .optional(),

  // Right Column: Store Info
  shop_name: z.string().trim().min(2, "Shop name is required").max(150, "Shop name is too long"),
  seller_type: z.enum(["B2C", "B2B", "BOTH"]),
  type_id: z.string().trim().min(2, "Product TYPE is required").max(100, "Select Product type from the list"),
  division: z.string().trim().min(1, "Division is required"),
  district: z.string().trim().min(1, "District is required"),
  shop_address: z.string().trim().min(3, "Shop address is required").max(500, "Address is too long"),
});

export type MerchantFormValues = z.infer<typeof merchantFormSchema>;