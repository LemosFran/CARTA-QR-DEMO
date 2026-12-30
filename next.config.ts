import type { NextConfig } from "next";

const supabaseBrowserKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.SUPABASE_ANON_KEY;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(supabaseBrowserKey
    ? { env: { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabaseBrowserKey } }
    : {}),
};

export default nextConfig;
