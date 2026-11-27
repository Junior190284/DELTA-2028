"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  Flame,
  Sparkles,
  Trophy,
  Gift,
  Layers,
  Shield,
  Check,
  X,
  RotateCw,
  Search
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

export type PackOpenOutcome =
  | EliteCardItem
  | { headlineCard: EliteCardItem; allCards?: EliteCardItem[] };

export interface DeltaEliteCollectionExperienceProps {
  cards: EliteCardItem[];
  packs: ElitePackItem[];
  userDeltaPoints: number;
  onOpenPack?: (packId: string) => Promise<PackOpenOutcome>;
  userRole?: "parent" | "coach" | "player" | "admin";
  isLiveMode?: boolean;
  onRefresh?: () => Promise<void> | void;
}

function getWalkoutPoster(rarity: EliteCardItem["rarity"]): string {
  if (rarity === "legend") return "/media/walkouts/delta-legend-stadium.webp";
  if (rarity === "inferno") return "/media/walkouts/delta-inferno-red-stadium.webp";
  if (rarity === "matchday") return "/media/walkouts/delta-matchday-stadium.webp";
  if (rarity === "gold") return "/media/walkouts/delta-gold-stadium.webp";
  return "/media/walkouts/delta-standard-stadium.webp";
}

function getWalkoutVideoSrc(rarity: EliteCardItem["rarity"], isMobile: boolean): string {
  if (rarity === "legend") {
    return isMobile
      ? "/media/walkouts/delta-legend-stadium-mobile-v2.mp4"
      : "/media/walkouts/delta-legend-stadium-v2.mp4";
  }
  return isMobile
    ? "/media/walkouts/delta-inferno-stadium-v2.mp4"
    : "/media/walkouts/delta-inferno-stadium-desktop-v2.mp4";
}

function getRarityColor(rarity: EliteCardItem["rarity"]): string {
  switch (rarity) {
    case "legend":
      return "#f59e0b";
    case "inferno":
      return "#ef4444";
    case "matchday":
      return "#60a5fa";
    case "gold":
      return "#fbbf24";
    case "rare":
      return "#38bdf8";
    default:
      return "#94a3b8";
  }
}

export function DeltaEliteCollectionExperience({
  cards = [],
  packs = [],
  userDeltaPoints = 0,
  onOpenPack,
  isLiveMode = false
}: DeltaEliteCollectionExperienceProps) {
  const [activeTab, setActiveTab] = useState<"album" | "packs" | "inferno">("album");
  const [selectedCard, setSelectedCard] = useState<EliteCardItem | null>(null);

  // Filtry albumu
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "owned" | "missing">("all");
  const [rarityFilter, setRarityFilter] = useState<string>("all");

  // Stan otwierania paczki i walkoutu (zabezpieczenie przed podwójnym otwarciem)
  const [isOpeningPack, setIsOpeningPack] = useState(false);
  const [revealedCard, setRevealedCard] = useState<EliteCardItem | null>(null);
  const [revealedPackCards, setRevealedPackCards] = useState<EliteCardItem[]>([]);
  const [walkoutVideoError, setWalkoutVideoError] = useState(false);
  const [packErrorMsg, setPackErrorMsg] = useState<string | null>(null);
  const [isMuted] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkViewport = () => setIsMobileViewport(window.innerWidth < 768);
    checkViewport();
    window.addEventListener("resize", checkViewport);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", onMqChange);

    return () => {
      window.removeEventListener("resize", checkViewport);
      mq.removeEventListener?.("change", onMqChange);
    };
  }, []);

  // P6.7 Statystyki postępu kolekcji
  const stats = useMemo(() => {
    const totalCatalog = cards.length;
    const ownedCards = cards.filter((c) => c.isOwned);
    const uniqueOwned = ownedCards.length;
    const totalCopies = ownedCards.reduce((sum, c) => sum + (c.count || 1), 0);
    const completionPercent = totalCatalog > 0 ? Math.round((uniqueOwned / totalCatalog) * 100) : 0;
    const specialCards = ownedCards.filter(
      (c) => c.rarity === "gold" || c.rarity === "matchday" || c.rarity === "inferno" || c.rarity === "legend"
    ).length;

    return {
      totalCatalog,
      uniqueOwned,
      totalCopies,
      completionPercent,
      specialCards
    };
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cards.filter((c) => {
      if (statusFilter === "owned" && !c.isOwned) return false;
      if (statusFilter === "missing" && c.isOwned) return false;
      if (rarityFilter !== "all" && c.rarity !== rarityFilter) return false;
      if (q && !c.playerName.toLowerCase().includes(q) && !c.position.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [cards, searchQuery, statusFilter, rarityFilter]);

  // Obsługa bezpiecznego otwierania paczki
  const handleOpenPack = useCallback(
    async (pack: ElitePackItem) => {
      if (isOpeningPack) return;
      setIsOpeningPack(true);
      setWalkoutVideoError(prefersReducedMotion);
      setPackErrorMsg(null);

      try {
        if (onOpenPack) {
          const outcome = await onOpenPack(pack.id);
          if ("headlineCard" in outcome) {
            setRevealedCard(outcome.headlineCard);
            setRevealedPackCards(outcome.allCards || [outcome.headlineCard]);
          } else {
            setRevealedCard(outcome);
            setRevealedPackCards([outcome]);
          }
        } else if (!isLiveMode) {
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
          setRevealedPackCards([randomCard]);
        } else {
          throw new Error("Brak połączenia z serwerem otwierania paczek.");
        }
      } catch (err: any) {
        console.error("Pack open error:", err);
        setPackErrorMsg(err?.message || "Nie udało się otworzyć paczki. Spróbuj ponownie.");
        setIsOpeningPack(false);
      }
    },
    [isOpeningPack, onOpenPack, cards, isLiveMode, prefersReducedMotion]
  );

  const handleCloseWalkout = useCallback(() => {
    setIsOpeningPack(false);
    setRevealedCard(null);
    setRevealedPackCards([]);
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

          <div className="e5-inferno-dp-counter" aria-label="Dostępne Delta Points" data-testid="e5-dp-balance">
            <Sparkles size={24} color="#f59e0b" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase" }}>Delta Points</span>
              <span className="e5-inferno-dp-val">{userDeltaPoints} DP</span>
            </div>
          </div>
        </div>
      </section>

      {packErrorMsg && (
        <div className="e5-error-banner" role="alert">
          <span>{packErrorMsg}</span>
          <button
            type="button"
            className="e5-walkout-skip-btn"
            onClick={() => setPackErrorMsg(null)}
            aria-label="Zamknij komunikat błędu"
            style={{ background: "transparent", border: "none", color: "#fecaca", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
      )}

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
            <span className="e5-stat-tile-val">
              {stats.uniqueOwned} / {stats.totalCatalog}
            </span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Wszystkie Egzemplarze</span>
            <span className="e5-stat-tile-val">{stats.totalCopies}</span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Karty Specjalne</span>
            <span className="e5-stat-tile-val">{stats.specialCards}</span>
          </div>
          <div className="e5-collection-stat-tile">
            <span className="e5-stat-tile-label">Dostępne Paczki</span>
            <span className="e5-stat-tile-val">{packs.reduce((acc, p) => acc + p.availableCount, 0)}</span>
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

      {/* P6.2 PREMIUM COLLECTION ALBUM GRID + FILTERS */}
      {activeTab === "album" && (
        <>
          <div className="e5-filter-bar" role="search" aria-label="Filtry albumu kart">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: "1 1 200px", minWidth: 0 }}>
              <Search size={16} color="#94a3b8" />
              <input
                type="search"
                className="e5-filter-input"
                placeholder="Szukaj zawodnika lub pozycji..."
                aria-label="Szukaj zawodnika"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              className="e5-filter-select"
              aria-label="Filtruj status posiadania"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "owned" | "missing")}
            >
              <option value="all">Wszystkie ({cards.length})</option>
              <option value="owned">Posiadane ({stats.uniqueOwned})</option>
              <option value="missing">Brakujące ({Math.max(0, stats.totalCatalog - stats.uniqueOwned)})</option>
            </select>
            <select
              className="e5-filter-select"
              aria-label="Filtruj rzadkość"
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value)}
            >
              <option value="all">Wszystkie rangi</option>
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="gold">Gold</option>
              <option value="matchday">Matchday</option>
              <option value="inferno">Inferno</option>
              <option value="legend">Legend</option>
            </select>
          </div>

          <section className="e5-card-grid" aria-label="Album Kart Zawodników">
            {filteredCards.length === 0 ? (
              <p style={{ color: "#94a3b8", textAlign: "center", gridColumn: "1 / -1", padding: "24px 0" }}>
                Brak kart spełniających wybrane kryteria.
              </p>
            ) : (
              filteredCards.map((card) => (
                <div
                  key={card.id}
                  className={`e5-card-album-item rarity-${card.rarity} ${card.isOwned ? "owned" : "unowned"}`}
                  onClick={() => setSelectedCard(card)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedCard(card);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Karta ${card.playerName}, rzadkość ${card.rarity}`}
                >
                  <span className="e5-card-crest-badge">
                    <img src="/teamlogos/gm.webp" alt="" width={20} height={20} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </span>
                  <span className={`e5-card-badge-top ${card.rarity}`}>
                    {card.rarity}
                  </span>

                  <div className="e5-card-preview-stage">
                    <div className="e5-card-holo-overlay" aria-hidden="true" />
                    {card.imageUrl ? (
                      <img
                        src={card.imageUrl}
                        alt={card.playerName}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        loading="lazy"
                      />
                    ) : (
                      <div style={{ textAlign: "center", zIndex: 1 }}>
                        <Shield size={48} color={getRarityColor(card.rarity)} />
                        <div style={{ marginTop: "8px", fontWeight: 800, fontSize: "1.25rem", color: "#ffffff" }}>
                          {card.rating}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="e5-card-info-box">
                    <span className="e5-card-player-name">{card.playerName}</span>
                    <span className="e5-card-meta-text">
                      {card.position} • {card.isOwned ? `Posiadasz: x${card.count}` : "Nieposiadana"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </section>
        </>
      )}

      {/* P6.4 PACK STORE / AVAILABLE PACKS */}
      {activeTab === "packs" && (
        <section className="e5-packs-grid" aria-label="Dostępne Paczki Kart">
          {packs.length === 0 ? (
            <p style={{ color: "#94a3b8", textAlign: "center", gridColumn: "1 / -1" }}>Brak dostępnych paczek.</p>
          ) : (
            packs.map((pack) => {
              const canOpen = pack.availableCount > 0 || userDeltaPoints >= pack.costDp;
              return (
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

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: "0.9rem", color: "#f59e0b", fontWeight: 700 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Sparkles size={16} /> {pack.costDp} DP
                    </span>
                    {pack.availableCount > 0 && (
                      <span style={{ fontSize: "0.78rem", color: "#34d399" }}>
                        W ekwipunku: {pack.availableCount}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="e5-pack-open-btn"
                    onClick={() => handleOpenPack(pack)}
                    disabled={isOpeningPack || !canOpen}
                  >
                    {isOpeningPack ? (
                      <>
                        <RotateCw size={16} className="animate-spin" /> Otwieranie...
                      </>
                    ) : pack.availableCount > 0 ? (
                      <>
                        <Flame size={16} /> Otwórz posiadaną paczkę
                      </>
                    ) : (
                      <>
                        <Flame size={16} /> Kup i otwórz ({pack.costDp} DP)
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* P6.8 INFERNO VAULT SPECIALS */}
      {activeTab === "inferno" && (
        <section className="e5-card-grid" aria-label="Karty Specjalne Inferno i Legend">
          {cards
            .filter((c) => c.rarity === "inferno" || c.rarity === "legend" || c.rarity === "gold" || c.rarity === "matchday")
            .map((card) => (
              <div
                key={card.id}
                className={`e5-card-album-item rarity-${card.rarity} ${card.isOwned ? "owned" : "unowned"}`}
                onClick={() => setSelectedCard(card)}
                role="button"
                tabIndex={0}
              >
                <span className="e5-card-crest-badge">
                  <img src="/teamlogos/gm.webp" alt="" width={20} height={20} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                </span>
                <span className={`e5-card-badge-top ${card.rarity}`}>{card.rarity}</span>
                <div className="e5-card-preview-stage">
                  <div className="e5-card-holo-overlay" aria-hidden="true" />
                  <Flame size={48} color={getRarityColor(card.rarity)} />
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
            <div className="e5-walkout-fallback-card" style={{ borderColor: getRarityColor(selectedCard.rarity) }}>
              <img src="/teamlogos/gm.webp" alt="DELTA" width={36} height={36} style={{ marginBottom: "8px" }} />
              <Shield size={56} color={getRarityColor(selectedCard.rarity)} />
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#ffffff", marginTop: "14px", marginBottom: "4px" }}>
                {selectedCard.playerName}
              </h2>
              <span style={{ fontSize: "1rem", color: "#f87171", fontWeight: 700 }}>
                {selectedCard.rating} OVR • {selectedCard.position}
              </span>
              <span style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: "10px", textTransform: "uppercase" }}>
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
            {/* Wideo walkout z posterem (brak czarnego ekranu) i automatycznym cichym fallbackiem przy błędzie */}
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
                    background: "rgba(0,0,0,0.72)",
                    border: "1px solid rgba(255,255,255,0.25)",
                    borderRadius: "8px",
                    color: "#ffffff",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    padding: "8px 14px",
                    cursor: "pointer",
                    backdropFilter: "blur(6px)"
                  }}
                >
                  Pomiń animację
                </button>
                <video
                  src={getWalkoutVideoSrc(revealedCard.rarity, isMobileViewport)}
                  poster={getWalkoutPoster(revealedCard.rarity)}
                  preload="metadata"
                  autoPlay
                  playsInline
                  muted={isMuted}
                  onEnded={() => setWalkoutVideoError(true)}
                  onError={() => setWalkoutVideoError(true)}
                  style={{
                    width: "100%",
                    maxHeight: "380px",
                    borderRadius: "16px",
                    objectFit: "cover",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.8)"
                  }}
                />
              </div>
            ) : (
              <div className="e5-walkout-fallback-card" style={{ borderColor: getRarityColor(revealedCard.rarity) }}>
                <Flame size={56} color={getRarityColor(revealedCard.rarity)} />
                <span style={{ fontSize: "0.8rem", color: "#f87171", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: "8px" }}>
                  {revealedCard.rarity.toUpperCase()} WALKOUT
                </span>
                <h2 style={{ fontSize: "1.65rem", fontWeight: 900, color: "#ffffff", margin: "8px 0" }}>
                  {revealedCard.playerName}
                </h2>
                <span style={{ fontSize: "1.1rem", color: "#f59e0b", fontWeight: 800 }}>
                  {revealedCard.rating} OVR • {revealedCard.position}
                </span>
                <span style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: "10px" }}>
                  Rzadkość: {revealedCard.rarity.toUpperCase()}
                </span>
              </div>
            )}

            {revealedPackCards.length > 1 && (
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px", width: "100%" }}>
                {revealedPackCards.map((c, idx) => (
                  <span
                    key={`${c.cardId}-${idx}`}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      background: "rgba(15,23,42,0.85)",
                      border: `1px solid ${getRarityColor(c.rarity)}`,
                      color: "#ffffff"
                    }}
                  >
                    {c.playerName} ({c.rarity.toUpperCase()})
                  </span>
                ))}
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
