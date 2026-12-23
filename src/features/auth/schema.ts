import { z } from "zod";

export const signInSchema = z.object({
  mobile: z.string().trim().min(10).max(15),
  password: z.string().min(1),
});

// user info in the cookie
export const sessionUserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  role: z.string(),
  phone: z.string(),
  email: z.string().nullable().optional(),
});