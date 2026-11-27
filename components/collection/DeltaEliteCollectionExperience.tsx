"use client";

import React, { useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { 
  Flame, 
  Sparkles, 
  Trophy, 
  Gift, 
  Layers, 
  Shield, 
  Star, 
  Check, 
  Lock, 
  X, 
  RotateCw,
  Play,
  Volume2,
  VolumeX,
  FastForward,
  ChevronRight,
  Info
} from "lucide-react";
import "./delta-elite-collection.css";

export interface EliteCardItem {
  id: string;
  cardId: string;
  playerName: string;
  rarity: "common" | "rare" | "gold" | "matchday" | "inferno" | "legend";
  rating: number;
  position: string;
  isOwned: boolean;
  count: number;
  imageUrl?: string | null;
  seasonId?: string;
}

export interface ElitePackItem {
  id: string;
  name: string;
  description: string;
  costDp: number;
  rarityGuaranteed: string;
  availableCount: number;
  imageUrl?: string | null;
  isFeatured?: boolean;
}

export interface DeltaEliteCollectionExperienceProps {
  cards: EliteCardItem[];
  packs: ElitePackItem[];
  userDeltaPoints: number;
  onOpenPack?: (packId: string) => Promise<EliteCardItem>;
  userRole?: "parent" | "coach" | "player";
}

export function DeltaEliteCollectionExperience({
  cards = [],
  packs = [],
  userDeltaPoints = 0,
  onOpenPack,
  userRole = "parent"
}: DeltaEliteCollectionExperienceProps) {
  const [activeTab, setActiveTab] = useState<"album" | "packs" | "inferno">("album");
  const [selectedCard, setSelectedCard] = useState<EliteCardItem | null>(null);
  
  // Stan otwierania paczki i walkoutu (zabezpieczenie przed podwójnym otwarciem)
  const [isOpeningPack, setIsOpeningPack] = useState(false);
  const [revealedCard, setRevealedCard] = useState<EliteCardItem | null>(null);
  const [walkoutVideoError, setWalkoutVideoError] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // P6.7 Statystyki postępu kolekcji
  const stats = useMemo(() => {
    const totalCatalog = cards.length;
    const ownedCards = cards.filter(c => c.isOwned);
    const uniqueOwned = ownedCards.length;
    const completionPercent = totalCatalog > 0 ? Math.round((uniqueOwned / totalCatalog) * 100) : 0;
    const specialCards = ownedCards.filter(c => c.rarity === "gold" || c.rarity === "inferno" || c.rarity === "legend").length;

    return {
      totalCatalog,
      uniqueOwned,
      completionPercent,
      specialCards
    };
  }, [cards]);

  // Obsługa bezpiecznego otwierania paczki
  const handleOpenPack = useCallback(async (pack: ElitePackItem) => {
    if (isOpeningPack) return;
    setIsOpeningPack(true);
    setWalkoutVideoError(false);

    try {
      if (onOpenPack) {
        const reward = await onOpenPack(pack.id);
        setRevealedCard(reward);
      } else {
        // Syntetyczny fallback
        const randomCard = cards[Math.floor(Math.random() * cards.length)] || {
          id: "reward-fallback-01",
          cardId: "c-fallback",
          playerName: "Mikołaj Warszawa",
          rarity: "inferno",
          rating: 88,
          position: "ŚPO",
          isOwned: true,
          count: 1
        };
        setRevealedCard(randomCard);
      }
    } catch (err) {
      console.error("Pack open error:", err);
      setIsOpeningPack(false);
    }
  }, [isOpeningPack, onOpenPack, cards]);

  const handleCloseWalkout = useCallback(() => {
    setIsOpeningPack(false);
    setRevealedCard(null);
  }, []);

  const handleVideoError = useCallback(() => {
    setWalkoutVideoError(true);
  }, []);

  return (
    <div className="e5-inferno-container" data-testid="delta-elite-collection-experience">
      {/* P6.1 CINEMATIC INFERNO HUB HERO */}
      <section className="e5-inferno-hero" aria-label="Centrum Kolekcji DELTA INFERNO">
        <div className="e5-inferno-hero-content">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span className="e5-inferno-badge-glow">
              <Flame size={14} /> DELTA DARK INFERNO 5.0
            </span>
            <h1 className="e5-inferno-title">Skarbiec Kart i Kolekcja Klubowa</h1>
            <p className="e5-inferno-subtitle">
              Oficjalne karty zawodników Akademii DELTA Warszawa. Zdobywaj unikalne karty za postępy sportowe, frekwencję i wyzwania.
            </p>
          </div>

          <div className="e5-inferno-dp-counter" aria-label="Dostępne Delta Points">
            <Sparkles size={24} color="#f59e0b" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase" }}>Delta Points</span>
              <span className="e5-inferno-dp-val">{userDeltaPoints} DP</span>
            </div>
          </div>
        </div>
      </section>

      {/* P6.7 COLLECTION PROGRESS SUMMARY */}
      <section className="e5-collection-progress-card" aria-label="Postęp Albumu Kolekcji">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Trophy size={20} color="#f59e0b" />
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>
              Stan Kolekcji Sezonu 2026/2027
            </h2>
          </div>
          <span style={{ fontSize: "0.85rem", color: "#f87171", fontWeight: 700 }}>
            Ukończono {stats.completionPercent}%
          </span>
        </div>

        <div className="e5-collection-progress-bar-wrap">
          <div className="e5-collection-bar-track" role="progressbar" aria-valuenow={stats.completionPercent} aria-valuemin={0} aria-valuemax={100}>
            <div className="e5-collection-bar-fill" style={{ width: `${stats.completionPercent}%` }} />
          </div>
        </div>

        <div className="e5-collection-stats-grid">
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Zdobyte Karty</span>
            <span className="e5-stat-tile-val">{stats.uniqueOwned} / {stats.totalCatalog}</span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Karty Specjalne</span>
            <span className="e5-stat-tile-val">{stats.specialCards}</span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Dostępne Paczki</span>
            <span className="e5-stat-tile-val">{packs.reduce((acc, p) => acc + p.availableCount, 0)}</span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Status Kolekcji</span>
            <span className="e5-stat-tile-val" style={{ color: "#10b981", fontSize: "1.1rem" }}>
              {stats.completionPercent >= 50 ? "Mistrzowski" : "W toku"}
            </span>
          </div>
        </div>
      </section>

      {/* TABS NAVIGATION */}
      <nav className="e5-inferno-tabs" role="tablist" aria-label="Kategorie kolekcji">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "album"}
          className={`e5-inferno-tab-btn ${activeTab === "album" ? "active" : ""}`}
          onClick={() => setActiveTab("album")}
        >
          <Layers size={16} /> Album Kart ({stats.uniqueOwned})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "packs"}
          className={`e5-inferno-tab-btn ${activeTab === "packs" ? "active" : ""}`}
          onClick={() => setActiveTab("packs")}
        >
          <Gift size={16} /> Sklep Paczek ({packs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "inferno"}
          className={`e5-inferno-tab-btn ${activeTab === "inferno" ? "active" : ""}`}
          onClick={() => setActiveTab("inferno")}
        >
          <Flame size={16} /> Strefa Inferno & Legendy
        </button>
      </nav>

      {/* P6.2 PREMIUM COLLECTION ALBUM GRID */}
      {activeTab === "album" && (
        <section className="e5-card-grid" aria-label="Album Kart Zawodników">
          {cards.length === 0 ? (
            <p style={{ color: "#94a3b8", textAlign: "center", gridColumn: "1 / -1" }}>Brak kart w albumie.</p>
          ) : (
            cards.map((card) => (
              <div
                key={card.id}
                className={`e5-card-album-item ${card.isOwned ? "owned" : "unowned"}`}
                onClick={() => setSelectedCard(card)}
                role="button"
                tabIndex={0}
                aria-label={`Karta ${card.playerName}, rzadkość ${card.rarity}`}
              >
                <span className={`e5-card-badge-top ${card.rarity}`}>
                  {card.rarity}
                </span>

                <div className="e5-card-preview-stage">
                  <div style={{ textAlign: "center" }}>
                    <Shield size={48} color={card.rarity === "inferno" ? "#ef4444" : card.rarity === "legend" ? "#f59e0b" : "#94a3b8"} />
                    <div style={{ marginTop: "8px", fontWeight: 800, fontSize: "1.25rem", color: "#ffffff" }}>
                      {card.rating}
                    </div>
                  </div>
                </div>

                <div className="e5-card-info-box">
                  <span className="e5-card-player-name">{card.playerName}</span>
                  <span className="e5-card-meta-text">{card.position} • {card.isOwned ? `Liczba: ${card.count}` : "Nieposiadana"}</span>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* P6.4 PACK STORE / AVAILABLE PACKS */}
      {activeTab === "packs" && (
        <section className="e5-packs-grid" aria-label="Dostępne Paczki Kart">
          {packs.length === 0 ? (
            <p style={{ color: "#94a3b8", textAlign: "center", gridColumn: "1 / -1" }}>Brak dostępnych paczek.</p>
          ) : (
            packs.map((pack) => (
              <div key={pack.id} className={`e5-pack-card ${pack.isFeatured ? "featured" : ""}`}>
                <div className="e5-pack-art-wrapper">
                  <Gift size={48} color={pack.isFeatured ? "#f59e0b" : "#ef4444"} />
                  <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#ffffff", marginTop: "8px" }}>
                    {pack.rarityGuaranteed}
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>{pack.name}</h3>
                  <p style={{ fontSize: "0.8rem", color: "#94a3b8", margin: 0 }}>{pack.description}</p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.9rem", color: "#f59e0b", fontWeight: 700 }}>
                  <Sparkles size={16} /> {pack.costDp} DP
                </div>

                <button
                  type="button"
                  className="e5-pack-open-btn"
                  onClick={() => handleOpenPack(pack)}
                  disabled={isOpeningPack || (pack.availableCount <= 0 && userDeltaPoints < pack.costDp)}
                >
                  {isOpeningPack ? (
                    <>
                      <RotateCw size={16} className="animate-spin" /> Otwieranie...
                    </>
                  ) : (
                    <>
                      <Flame size={16} /> Otwórz Paczkę
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </section>
      )}

      {/* P6.8 INFERNO VAULT SPECIALS */}
      {activeTab === "inferno" && (
        <section className="e5-card-grid" aria-label="Karty Specjalne Inferno i Legend">
          {cards
            .filter(c => c.rarity === "inferno" || c.rarity === "legend" || c.rarity === "gold")
            .map((card) => (
              <div
                key={card.id}
                className={`e5-card-album-item ${card.isOwned ? "owned" : "unowned"}`}
                onClick={() => setSelectedCard(card)}
                role="button"
                tabIndex={0}
              >
                <span className={`e5-card-badge-top ${card.rarity}`}>{card.rarity}</span>
                <div className="e5-card-preview-stage">
                  <Flame size={48} color="#ef4444" />
                </div>
                <div className="e5-card-info-box">
                  <span className="e5-card-player-name">{card.playerName}</span>
                  <span className="e5-card-meta-text">{card.rating} OVR • {card.position}</span>
                </div>
              </div>
            ))}
        </section>
      )}

      {/* P6.3 CARD DETAIL MODAL */}
      {selectedCard && (
        <div className="e5-walkout-overlay" role="dialog" aria-modal="true" aria-label="Szczegóły Karty">
          <button type="button" className="e5-walkout-close-btn" onClick={() => setSelectedCard(null)} aria-label="Zamknij">
            <X size={20} />
          </button>
          <div className="e5-walkout-stage">
            <div className="e5-walkout-fallback-card">
              <Shield size={64} color="#f59e0b" />
              <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#ffffff", marginTop: "16px", marginBottom: "4px" }}>
                {selectedCard.playerName}
              </h2>
              <span style={{ fontSize: "1rem", color: "#f87171", fontWeight: 700 }}>
                {selectedCard.rating} OVR • {selectedCard.position}
              </span>
              <span style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: "12px", textTransform: "uppercase" }}>
                Rzadkość: {selectedCard.rarity}
              </span>
              <span style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "4px" }}>
                {selectedCard.isOwned ? `Posiadasz: ${selectedCard.count} szt.` : "Karta jeszcze nieodblokowana"}
              </span>
            </div>
            <button
              type="button"
              className="e5-pack-open-btn"
              style={{ maxWidth: "260px" }}
              onClick={() => setSelectedCard(null)}
            >
              Wróć do Albumu
            </button>
          </div>
        </div>
      )}

      {/* P6.5 & P6.6 CINEMATIC PACK OPENING & WALKOUT REVEAL (Z PEŁNYM STATYCZNYM FALLBACKIEM) */}
      {isOpeningPack && revealedCard && (
        <div className="e5-walkout-overlay" role="dialog" aria-modal="true" aria-label="Otwarcie Paczki">
          <button type="button" className="e5-walkout-close-btn" onClick={handleCloseWalkout} aria-label="Zamknij i odbierz kartę">
            <X size={20} />
          </button>

          <div className="e5-walkout-stage">
            {/* Wideo walkout z automatycznym cichym fallbackiem przy błędzie lub braku pliku */}
            {!walkoutVideoError ? (
              <div style={{ position: "relative", width: "100%" }}>
                <button
                  type="button"
                  className="e5-walkout-skip-btn"
                  onClick={() => setWalkoutVideoError(true)}
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    zIndex: 10,
                    background: "rgba(0,0,0,0.65)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "8px",
                    color: "#ffffff",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    padding: "6px 12px",
                    cursor: "pointer",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  Pomiń animację
                </button>
                <video
                  src={revealedCard.rarity === "legend" ? "/media/walkouts/delta-legend-stadium-v2.mp4" : "/media/walkouts/delta-inferno-stadium-v2.mp4"}
                  autoPlay
                  playsInline
                  muted={isMuted}
                  onError={() => setWalkoutVideoError(true)}
                  style={{
                    width: "100%",
                    maxHeight: "360px",
                    borderRadius: "16px",
                    objectFit: "cover",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.8)",
                  }}
                />
              </div>
            ) : (
              <div className="e5-walkout-fallback-card">
                <Flame size={64} color="#ef4444" />
                <span style={{ fontSize: "0.8rem", color: "#f87171", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: "8px" }}>
                  INFERNO WALKOUT
                </span>
                <h2 style={{ fontSize: "1.75rem", fontWeight: 900, color: "#ffffff", margin: "8px 0" }}>
                  {revealedCard.playerName}
                </h2>
                <span style={{ fontSize: "1.1rem", color: "#f59e0b", fontWeight: 800 }}>
                  {revealedCard.rating} OVR • {revealedCard.position}
                </span>
                <span style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: "12px" }}>
                  Rzadkość: {revealedCard.rarity.toUpperCase()}
                </span>
              </div>
            )}

            <div style={{ display: "flex", gap: "12px", width: "100%", maxWidth: "320px" }}>
              <button
                type="button"
                className="e5-pack-open-btn"
                onClick={handleCloseWalkout}
              >
                <Check size={18} /> Dodaj do Kolekcji
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeltaEliteCollectionExperience;
