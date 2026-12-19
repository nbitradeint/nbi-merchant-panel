import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

// user info in the cookie
export const sessionUserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  role: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
});