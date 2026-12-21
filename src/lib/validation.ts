import { z } from "zod";
import { GENDER_OPTIONS, MAX_ATTENDEES_PER_ORDER } from "@/lib/constants";

export const ticketTierSchema = z.enum(["Standard", "Premium", "VIP"]);

export const phoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()]/g, ""))
  .refine(
    (val) => /^(\+91)?[6-9]\d{9}$/.test(val),
    "Enter a valid +91 10-digit mobile number"
  );

export const attendeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),
  age: z.coerce
    .number({ invalid_type_error: "Enter a valid age" })
    .int("Age must be a whole number")
    .min(5, "Age must be at least 5")
    .max(100, "Age must be 100 or less"),
  gender: z.enum(GENDER_OPTIONS, {
    errorMap: () => ({ message: "Please select a gender" }),
  }),
  contact: phoneSchema,
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  song_request: z
    .string()
    .trim()
    .max(150, "Song recommendation is too long")
    .optional()
    .default(""),
  tier: ticketTierSchema,
});

export const createOrderSchema = z.object({
  attendees: z
    .array(attendeeSchema)
    .min(1, "Add at least one attendee")
    .max(
      MAX_ATTENDEES_PER_ORDER,
      `You can register up to ${MAX_ATTENDEES_PER_ORDER} attendees per order`
    ),
});

export const scanRequestSchema = z.object({
  qr_token: z
    .string()
    .trim()
    .min(6, "Invalid QR token")
    .max(256, "Invalid QR token"),
});

export const adminTicketsQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  tier: z.enum(["all", "Standard", "Premium", "VIP"]).optional().default("all"),
  status: z.enum(["all", "pending", "valid", "used"]).optional().default("all"),
});

export type AttendeeInput = z.infer<typeof attendeeSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
