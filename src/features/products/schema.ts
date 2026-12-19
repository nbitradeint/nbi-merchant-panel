import { z } from "zod";

export const MIN_WHOLESALE_QTY = 1; 

export const productFormSchema = z
  .object({
    // Step 1: Catalog, Title & Description
    product_title: z.string().trim().min(2, "Product title is required").max(200),
    merchant_id: z.string().trim().min(1, "Select a merchant"),
    type_id: z.string().trim().min(1, "Select a product type"),
    product_category: z.string().trim().min(1, "Select a category"),
    product_subcategory: z.string().trim().min(1, "Select a sub-category"),
    product_description: z.string().trim().min(1, "Product description is required"),
    show_on_web: z.boolean(),
    favourite_product_by_merchant: z.boolean(),
    favourite_product_by_nbi: z.boolean(),

    // Step 2: Pricing, Stock, Wholesale & Variants
    purchase_price: z.number().min(0, "Purchase price cannot be negative"),
    retail: z.object({
      price: z.number().min(1, "Retail price must be greater than 0"),
      less_type: z.enum(["FIXED", "PERCENTAGE"]),
      less_amount: z.number().min(0, "Discount cannot be negative"),
      sale_price: z.number().min(0),
      is_available: z.boolean(),
    }),
    stock: z.object({
      quantity: z.number().int().min(0, "Quantity cannot be negative"),
      low_stock_alert: z.number().int().min(0),
      max_allowed_stock: z.number().int().min(1),
    }),
    wholesale: z.object({
      enabled: z.boolean(),
      min_quantity: z.number().int().min(0),
      max_quantity: z.number().int().min(0),
      price: z.number().min(0),
    }),
    has_variant: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.wholesale.enabled) return;

    if (data.wholesale.min_quantity <= MIN_WHOLESALE_QTY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["wholesale", "min_quantity"],
        message: `Minimum wholesale quantity must be at least ${MIN_WHOLESALE_QTY}`,
      });
    }

    if (data.wholesale.max_quantity <= data.wholesale.min_quantity) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["wholesale", "max_quantity"],
        message: "Max quantity must be greater than min quantity",
      });
    }

    if (data.wholesale.price <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["wholesale", "price"],
        message: "Wholesale price must be greater than 0",
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;