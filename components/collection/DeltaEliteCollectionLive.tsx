"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCw } from "lucide-react";
import {
  DeltaEliteCollectionExperience,
  type EliteCardItem,
  type ElitePackItem,
  type PackOpenOutcome
} from "./DeltaEliteCollectionExperience";
import { PACK_PRICES } from "@/lib/economy/security";

function mapDbRarityToElite(rarity: string | null | undefined): EliteCardItem["rarity"] {
  const r = (rarity || "common").toLowerCase();
  if (r === "legendary" || r === "legend") return "legend";
  if (r === "inferno") return "inferno";
  if (r === "matchday") return "matchday";
  if (r === "epic" || r === "gold") return "gold";
  if (r === "rare") return "rare";
  return "common";
}

function getPackCost(packId: string): number {
  const prices = PACK_PRICES as Record<string, number>;
  return prices[packId] ?? 100;
}

export function DeltaEliteCollectionLive({
  userRole = "parent"
}: {
  userRole?: "parent" | "coach" | "player" | "admin";
}) {
  const [cards, setCards] = useState<EliteCardItem[]>([]);
  const [packs, setPacks] = useState<ElitePackItem[]>([]);
  const [deltaPoints, setDeltaPoints] = useState<number>(0);
  const [unopenedPacks, setUnopenedPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCollection = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/cards/collection", { cache: "no-store" });
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Sesja wygasła. Zaloguj się ponownie, aby zobaczyć swoją kolekcję.");
        }
        throw new Error("Nie udało się pobrać kolekcji kart.");
      }
      const data = await res.json();

      const userCounts = new Map<string, number>();
      for (const uc of data.userCards || []) {
        const cid = String(uc.card_id || uc.card_definition?.id || "");
        if (cid) userCounts.set(cid, (userCounts.get(cid) || 0) + 1);
      }

      const mappedCards: EliteCardItem[] = (data.allCards || []).map((c: any) => {
        const cid = String(c.id);
        const count = userCounts.get(cid) || 0;
        return {
          id: cid,
          cardId: cid,
          playerName: c.player?.display_name || c.title || "Zawodnik DELTA",
          rarity: mapDbRarityToElite(c.rarity),
          rating: Number(c.overall_rating || c.ovr || 75),
          position: c.player?.position || c.position || "POM",
          isOwned: count > 0,
          count,
          imageUrl: c.image_url || null
        };
      });

      const unopened = data.unopenedPacks || [];
      const packCountByType = new Map<string, number>();
      for (const up of unopened) {
        const pt = String(up.pack_type_id || "standard_pack");
        packCountByType.set(pt, (packCountByType.get(pt) || 0) + 1);
      }

      const mappedPacks: ElitePackItem[] = (data.packDefinitions || []).map((p: any) => ({
        id: String(p.id),
        name: p.name,
        description: p.description || "",
        costDp: getPackCost(String(p.id)),
        rarityGuaranteed: (p.min_rarity || "common").toUpperCase(),
        availableCount: packCountByType.get(String(p.id)) || 0,
        imageUrl: p.image_url || null,
        isFeatured: p.theme === "inferno" || p.theme === "legend"
      }));

      setCards(mappedCards);
      setPacks(mappedPacks);
      setUnopenedPacks(unopened);
      setDeltaPoints(Number(data.deltaPoints || 0));
    } catch (err: any) {
      setError(err?.message || "Błąd ładowania kolekcji.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollection();
  }, [loadCollection]);

  const handleOpenPack = useCallback(
    async (packTypeId: string): Promise<PackOpenOutcome> => {
      const existingPack = unopenedPacks.find(
        (up) => String(up.pack_type_id) === packTypeId && !up.is_opened
      );

      let packIdToOpen = existingPack ? String(existingPack.id) : undefined;

      if (!packIdToOpen) {
        const buyKey = `buy-${packTypeId}-${crypto.randomUUID()}`;
        const buyRes = await fetch("/api/cards/buy-pack", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": buyKey
          },
          body: JSON.stringify({
            pack_type_id: packTypeId,
            idempotency_key: buyKey
          })
        });
        const buyData = await buyRes.json().catch(() => ({}));
        if (!buyRes.ok) {
          throw new Error(buyData.error || "Nie można zakupić paczki (sprawdź saldo DP).");
        }
        packIdToOpen = buyData.pack?.id || buyData.user_unopened_pack_id;
      }

      const openKey = `open-${packTypeId}-${crypto.randomUUID()}`;
      const openRes = await fetch("/api/cards/open-pack", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": openKey
        },
        body: JSON.stringify({
          user_unopened_pack_id: packIdToOpen,
          pack_type_id: packTypeId,
          idempotency_key: openKey
        })
      });

      const openData = await openRes.json().catch(() => ({}));
      if (!openRes.ok) {
        throw new Error(openData.error || "Nie udało się otworzyć paczki.");
      }

      const drawn: any[] = openData.cards || [];
      const mappedDrawn: EliteCardItem[] = drawn.map((c: any, idx: number) => ({
        id: String(c.id || `drawn-${idx}`),
        cardId: String(c.id || `drawn-${idx}`),
        playerName: c.player?.display_name || c.title || "Zawodnik DELTA",
        rarity: mapDbRarityToElite(c.rarity),
        rating: Number(c.overall_rating || c.ovr || 78),
        position: c.player?.position || c.position || "POM",
        isOwned: true,
        count: 1,
        imageUrl: c.image_url || null
      }));

      const rarityOrder = ["common", "rare", "gold", "matchday", "inferno", "legend"];
      const headline =
        [...mappedDrawn].sort(
          (a, b) => rarityOrder.indexOf(b.rarity) - rarityOrder.indexOf(a.rarity)
        )[0] ||
        mappedDrawn[0];

      // Pełna resynchronizacja z rzeczywistą bazą danych
      await loadCollection();

      return {
        headlineCard: headline,
        allCards: mappedDrawn
      };
    },
    [unopenedPacks, loadCollection]
  );

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", gap: "10px" }}>
        <RotateCw size={20} className="animate-spin" /> Ładowanie Skarbca Kart DELTA...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: "720px", margin: "40px auto", padding: "24px", borderRadius: "12px", background: "rgba(127,29,29,0.35)", border: "1px solid rgba(239,68,68,0.4)", color: "#fecaca" }}>
        <p style={{ margin: "0 0 12px" }}>{error}</p>
        <Link href="/dashboard" style={{ color: "#fbbf24", fontWeight: 700, textDecoration: "none" }}>
          ← Wróć do pulpitu
        </Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#070c18", color: "#ffffff", padding: "12px 0 48px" }}>
      <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 16px 8px" }}>
        <Link
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            minHeight: "44px",
            color: "#cbd5e1",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "0.9rem"
          }}
        >
          <ArrowLeft size={18} /> Wróć do Pulpitu DELTA
        </Link>
      </div>

      <DeltaEliteCollectionExperience
        cards={cards}
        packs={packs}
        userDeltaPoints={deltaPoints}
        onOpenPack={handleOpenPack}
        userRole={userRole}
        isLiveMode={true}
        onRefresh={loadCollection}
      />
    </div>
  );
}

export default DeltaEliteCollectionLive;
