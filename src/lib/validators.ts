import { z } from "zod";
import { isBdPhone } from "./format";

export const requiredPhone = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .refine(isBdPhone, "Enter a valid Bangladesh mobile number (01XXXXXXXXX)");

export const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || isBdPhone(v), "Enter a valid Bangladesh mobile number or leave it empty");
  