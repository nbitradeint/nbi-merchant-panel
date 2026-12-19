import { z } from "zod";
import { ASSIGNABLE_ROLES } from "@/features/auth/types";
import { optionalPhone, requiredPhone } from "@/lib/validators";
import { isStrongPassword } from "./password";

export const passwordSchema = z.string().refine(isStrongPassword, "Password does not meet all the requirements");

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(100, "Name is too long"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(191),
  phone: requiredPhone,
  altPhone: optionalPhone,
  password: passwordSchema,
  role: z
    .string()
    .refine((v) => (ASSIGNABLE_ROLES as readonly string[]).includes(v), "Choose a role"),
});

export const updatePasswordSchema = z.object({ password: passwordSchema });

export type CreateAdminUserInput = z.infer<typeof createAdminUserSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;