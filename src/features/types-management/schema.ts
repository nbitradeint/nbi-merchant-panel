import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Enter a name (at least 2 characters)")
  .max(80, "Name is too long (80 characters at most)");

export const addFormSchema = z.object({ name: nameSchema });
export type AddFormValues = z.infer<typeof addFormSchema>;