"use client";

import React, { useState } from "react";
import { DeltaEliteCollectionExperience, type EliteCardItem, type ElitePackItem } from "@/components/collection/DeltaEliteCollectionExperience";

const DEMO_CARDS: EliteCardItem[] = [
  {
    id: "card-01",
    cardId: "c-kacper-wisniewski",
    playerName: "Kacper Wiśniewski",
    rarity: "inferno",
    rating: 89,
    position: "ŚN",
    isOwned: true,
    count: 2,
    seasonId: "2026-autumn"
  },
  {
    id: "card-02",
    cardId: "c-ryszard-rybacki",
    playerName: "Ryszard Rybacki",
    rarity: "legend",
    rating: 92,
    position: "ŚPO",
    isOwned: true,
    count: 1,
    seasonId: "2026-autumn"
  },
  {
    id: "card-03",
    cardId: "c-adam-kowalski",
    playerName: "Adam Kowalski",
    rarity: "gold",
    rating: 84,
    position: "BR",
    isOwned: true,
    count: 1
  },
  {
    id: "card-04",
    cardId: "c-tomasz-zielinski",
    playerName: "Tomasz Zieliński",
    rarity: "matchday",
    rating: 81,
    position: "ŚO",
    isOwned: false,
    count: 0
  },
  {
    id: "card-05",
    cardId: "c-jan-nowak",
    playerName: "Jan Nowak",
    rarity: "rare",
    rating: 79,
    position: "LP",
    isOwned: true,
    count: 3
  },
  {
    id: "card-06",
    cardId: "c-piotr-wojcik",
    playerName: "Piotr Wójcik",
    rarity: "common",
    rating: 74,
    position: "PP",
    isOwned: false,
    count: 0
  }
];

const DEMO_PACKS: ElitePackItem[] = [
  {
    id: "pack-inferno-01",
    name: "Paczka DELTA INFERNO Master",
    description: "Gwarantowana karta rzadkości INFERNO lub wyższej z sezonu 2026/2027.",
    costDp: 250,
    rarityGuaranteed: "Gwarancja INFERNO",
    availableCount: 1,
    isFeatured: true
  },
  {
    id: "pack-matchday-01",
    name: "Paczka Matchday Special",
    description: "Nagroda za frekwencję meczową. Szansa na karty kapitańskie.",
    costDp: 100,
    rarityGuaranteed: "Karta Meczowa",
    availableCount: 2,
    isFeatured: false
  },
  {
    id: "pack-standard-01",
    name: "Paczka Treningowa",
    description: "Standardowa paczka za zdobyte punkty aktywności na treningach.",
    costDp: 50,
    rarityGuaranteed: "Standard",
    availableCount: 0,
    isFeatured: false
  }
];

export default function PreviewCollectionExperiencePage() {
  const [cards, setCards] = useState<EliteCardItem[]>(DEMO_CARDS);
  const [dp, setDp] = useState<number>(350);

  const handleOpenPack = async (packId: string): Promise<EliteCardItem> => {
    // Symulacja opóźnienia serwera
    await new Promise(res => setTimeout(res, 600));

    // Nagroda
    const newCard: EliteCardItem = {
      id: `reward-${Date.now()}`,
      cardId: `c-reward-${Date.now()}`,
      playerName: "Aleksander Lewandowski",
      rarity: "inferno",
      rating: 88,
      position: "LS",
      isOwned: true,
      count: 1
    };

    setCards(prev => {
      const existing = prev.find(c => c.cardId === newCard.cardId);
      if (existing) {
        return prev.map(c => c.cardId === newCard.cardId ? { ...c, count: c.count + 1 } : c);
      }
      return [newCard, ...prev];
    });

    setDp(prev => Math.max(0, prev - 50));
    return newCard;
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#070c18", color: "#ffffff", padding: "16px 0" }}>
      {/* Pasek kontrolny DEV / QA Preview */}
      <div 
        style={{
          maxWidth: "1320px",
          margin: "0 auto 16px",
          padding: "12px 16px",
          background: "#0f172a",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f87171" }}>DELTA ELITE 5.0 (P6 PREVIEW):</span>
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Kolekcja & Inferno Walkout</span>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setDp(prev => prev + 100)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: "#1e293b",
              color: "#f59e0b",
              border: "1px solid rgba(245, 158, 11, 0.3)",
              cursor: "pointer"
            }}
          >
            +100 DP (Test)
          </button>
        </div>
      </div>

      <DeltaEliteCollectionExperience
        cards={cards}
        packs={DEMO_PACKS}
        userDeltaPoints={dp}
        onOpenPack={handleOpenPack}
      />
    </div>
  );
}
