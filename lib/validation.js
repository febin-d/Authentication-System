import { z } from "zod";

const requiredString = (message) =>
  z.string({ error: message }).trim().min(1, message);

export const signupSchema = z.object({
  name: requiredString("Name is required"),
  email: requiredString("Email is required")
    .email("Please enter a valid email address")
    .toLowerCase(),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: requiredString("Email is required")
    .email("Please enter a valid email address")
    .toLowerCase(),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

/**
 * Convert a ZodError into `{ field: "first message" }`.
 */
export function formatErrors(zodError) {
  const errors = {};
  for (const issue of zodError.issues) {
    const field = issue.path[0] || "form";
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
