import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-less Supabase client for public reads (server components, RSC prefetch).
 * The catalog is public data, so no session handling is needed.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}
