import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  SITE_URL: z.string().url("SITE_URL must be a valid URL").optional(),
  SUPABASE_URL: z
    .string()
    .url("SUPABASE_URL must be a valid URL"),
  SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "SUPABASE_PUBLISHABLE_KEY is required"),
  SUPABASE_SECRET_KEY: z
    .string()
    .min(1, "SUPABASE_SECRET_KEY is required"),
  SUPABASE_JWKS_URL: z
    .string()
    .url("SUPABASE_JWKS_URL must be a valid URL"),
  SUPABASE_TICKETS_BUCKET: z.string().min(1).default("tickets"),
  CASHFREE_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
  CASHFREE_APP_ID: z.string().min(1, "CASHFREE_APP_ID is required"),
  CASHFREE_SECRET_KEY: z.string().min(1, "CASHFREE_SECRET_KEY is required"),
  CASHFREE_WEBHOOK_SECRET: z.string().min(1).optional(),
  CASHFREE_API_VERSION: z.string().min(1).default("2023-08-01"),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  RESEND_FROM_EMAIL: z
    .string()
    .min(1, "RESEND_FROM_EMAIL is required")
    .default("Priya Raagaalee <onboarding@resend.dev>"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validates required server-side environment variables with Zod.
 * Throws an explicit error listing every missing or invalid variable.
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(
      `Invalid or missing server environment variables:\n${details}\n\nCopy .env.example to .env.local and fill in the required values.`
    );
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function checkServerEnv(): { ok: boolean; errors: string[] } {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (parsed.success) {
    return { ok: true, errors: [] };
  }
  return {
    ok: false,
    errors: parsed.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`
    ),
  };
}
