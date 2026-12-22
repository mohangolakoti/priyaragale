import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY environment variables."
    );
  }

  return createBrowserClient(url, publishableKey);
}
