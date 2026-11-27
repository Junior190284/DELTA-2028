import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  let authHeader: string | undefined = undefined;
  try {
    const headerStore = await headers();
    authHeader = headerStore.get("authorization") || undefined;
  } catch {}

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const isBuildPhase =
      process.env.NEXT_PHASE === "phase-production-build" ||
      process.env.npm_lifecycle_event === "build";
    if (isBuildPhase) {
      return createServerClient("https://placeholder.supabase.co", "placeholder-anon-key", {
        cookies: {
          getAll: () => [],
          setAll: () => {}
        }
      });
    }
    throw new Error(
      "Missing Supabase configuration: NEXT_PUBLIC_SUPABASE_URL and key are required."
    );
  }

  return createServerClient(
    url,
    key,
    {
      global: {
        headers: authHeader ? { Authorization: authHeader } : undefined
      },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        }
      }
    }
  );
}
