import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/current-profile";
import DeltaEliteCollectionLive from "@/components/collection/DeltaEliteCollectionLive";

export const dynamic = "force-dynamic";

/**
 * Authenticated production route for DELTA ELITE 5.0 Collection & Pack Opening.
 */
export default async function CollectionPage() {
  const { user, profile } = await getCurrentProfile();
  if (!user) {
    redirect("/login?next=/collection");
  }

  const role = (profile?.role as "parent" | "coach" | "player" | "admin") || "parent";
  return <DeltaEliteCollectionLive userRole={role} />;
}
