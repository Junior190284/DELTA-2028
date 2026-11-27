import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const isBuildPhase =
      process.env.NEXT_PHASE === "phase-production-build" ||
      process.env.npm_lifecycle_event === "build";
    if (isBuildPhase || typeof window === "undefined") {
      return createBrowserClient("https://placeholder.supabase.co", "placeholder-anon-key");
    }
    throw new Error(
      "Missing Supabase configuration: NEXT_PUBLIC_SUPABASE_URL and key are required."
    );
  }

  return createBrowserClient(url, key);
}
