import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    SUPABASE_URL: process.env.SUPABASE_URL ?? "",
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY ?? "",
  },
  images: {
    unoptimized: false,
  },
  serverExternalPackages: ["pdf-lib", "@pdf-lib/fontkit", "qrcode"],
};

export default nextConfig;
