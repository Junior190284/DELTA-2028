/**
 * DELTA ELITE 5.0 — Central Asset System (DELTA-052/P9)
 * 
 * Provides unified, verified access to stadium backgrounds, card frames, packs,
 * and team crests with built-in desktop/mobile variants and zero-404 fallbacks.
 */

export type EliteAssetModule =
  | "public"
  | "dashboard"
  | "match"
  | "training"
  | "player"
  | "collection"
  | "fantasy";

export type CardRarityTier =
  | "common"
  | "rare"
  | "gold"
  | "matchday"
  | "inferno"
  | "legend";

export interface EliteAssetDescriptor {
  src: string;
  fallback: string;
  alt: string;
  safeZone: string;
  width: number;
  height: number;
}

export interface EliteCardVisuals {
  tier: CardRarityTier;
  label: string;
  frameSrc: string;
  bgSrc: string;
  fxSrc?: string;
  accentColor: string;
  holoStyle: string;
}

// 1. Stadium Hero Assets with Mobile / Desktop mapping and zero-404 verified fallbacks
export const ELITE_STADIUM_ASSETS: Record<
  EliteAssetModule,
  { desktop: EliteAssetDescriptor; mobile: EliteAssetDescriptor }
> = {
  public: {
    desktop: {
      src: "/assets/elite/public-hero-stadium.webp",
      fallback: "/media/walkouts/delta-gold-stadium.webp",
      alt: "Nocny stadion K.S. Delta Warszawa",
      safeZone: "Centralne 60% wolne na oficjalne hasło i CTA",
      width: 1920,
      height: 1080,
    },
    mobile: {
      src: "/assets/elite/public-hero-stadium-mobile.webp",
      fallback: "/media/walkouts/delta-standard-stadium.webp",
      alt: "Pionowy kadr stadionu z perspektywy murawy",
      safeZone: "Górne 30% na herb, dół 35% na CTA",
      width: 1080,
      height: 1350,
    },
  },
  dashboard: {
    desktop: {
      src: "/assets/elite/stadium-dusk.avif",
      fallback: "/media/walkouts/delta-gold-stadium.webp",
      alt: "Główny stadion DELTA ELITE 5.0 o zmierzchu",
      safeZone: "Centralne 58% bez elementów dekoracyjnych",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/stadium-mobile.avif",
      fallback: "/media/walkouts/delta-standard-stadium.webp",
      alt: "Korytarz wyjściowy ze stadionu na murawę",
      safeZone: "Środkowy obszar pionowy pod dane meczu",
      width: 1080,
      height: 1350,
    },
  },
  match: {
    desktop: {
      src: "/assets/elite/matchday-stadium-hero.webp",
      fallback: "/media/walkouts/delta-matchday-stadium.webp",
      alt: "Arena meczowa z oświetleniem jupiterów",
      safeZone: "Centrum kadru pod tablicę wyników i herby",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/matchday-stadium-mobile.webp",
      fallback: "/media/walkouts/delta-matchday-stadium.webp",
      alt: "Pionowa arena meczowa",
      safeZone: "Górne 40% na scoreboard, dół na nawigację",
      width: 1080,
      height: 1920,
    },
  },
  training: {
    desktop: {
      src: "/assets/elite/training-ground-hero.webp",
      fallback: "/media/walkouts/delta-standard-stadium.webp",
      alt: "Boisko treningowe akademii DELTA",
      safeZone: "Centrum pod karty przygotowania i RSVP",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/training-ground-mobile.webp",
      fallback: "/media/walkouts/delta-standard-stadium.webp",
      alt: "Pionowy kadr boiska treningowego",
      safeZone: "Górne 40% na RSVP, dół na ćwiczenia",
      width: 1080,
      height: 1920,
    },
  },
  player: {
    desktop: {
      src: "/assets/elite/player-locker-room-hero.webp",
      fallback: "/media/walkouts/delta-inferno-tunnel-prelude.webp",
      alt: "Gabinety szatniowe i strefa zawodnika",
      safeZone: "Środek pod kartę zawodnika i statystyki",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/player-mobile-stage.webp",
      fallback: "/media/walkouts/delta-inferno-tunnel-prelude.webp",
      alt: "Podium prezentacji zawodnika",
      safeZone: "Centralny kadr pionowy",
      width: 1080,
      height: 1920,
    },
  },
  collection: {
    desktop: {
      src: "/assets/elite/inferno-chamber-hero.webp",
      fallback: "/media/walkouts/delta-inferno-red-stadium.webp",
      alt: "Cinematic INFERNO Hub i album kart",
      safeZone: "Centrum pod interaktywny grid kart",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/inferno-chamber-mobile.webp",
      fallback: "/media/walkouts/delta-inferno-red-stadium.webp",
      alt: "Pionowa komnata INFERNO",
      safeZone: "Pionowy kadr na paczki i karty",
      width: 1080,
      height: 1920,
    },
  },
  fantasy: {
    desktop: {
      src: "/assets/elite/game-inferno-arena.webp",
      fallback: "/media/walkouts/delta-gold-stadium.webp",
      alt: "Arena taktyczna DELTA Fantasy League",
      safeZone: "Centrum pod boisko taktyczne 8 zawodników (6+2)",
      width: 2560,
      height: 1440,
    },
    mobile: {
      src: "/assets/elite/game-inferno-arena-mobile.webp",
      fallback: "/media/walkouts/delta-gold-stadium.webp",
      alt: "Pionowa arena taktyczna DELTA Fantasy",
      safeZone: "Pionowy układ boiska i ławki",
      width: 1080,
      height: 1920,
    },
  },
};

/**
 * Returns the best stadium asset for a module with fallback safety
 */
export function getEliteStadiumAsset(
  module: EliteAssetModule,
  isMobile: boolean = false
): EliteAssetDescriptor {
  const config = ELITE_STADIUM_ASSETS[module] || ELITE_STADIUM_ASSETS.dashboard;
  return isMobile ? config.mobile : config.desktop;
}

// 2. Official Pack Store Cutouts
export const ELITE_PACK_ASSETS: Record<CardRarityTier, string> = {
  common: "/media/walkouts/delta-standard-pack-cutout.webp",
  rare: "/media/walkouts/delta-standard-pack-cutout.webp",
  gold: "/media/walkouts/delta-gold-pack-cutout.webp",
  matchday: "/media/walkouts/delta-matchday-pack-cutout.webp",
  inferno: "/media/walkouts/delta-inferno-pack-cutout.webp",
  legend: "/media/walkouts/delta-legend-pack-cutout.webp",
};

export function getElitePackAsset(tier: CardRarityTier | string): string {
  const key = (tier || "common").toLowerCase() as CardRarityTier;
  return ELITE_PACK_ASSETS[key] || ELITE_PACK_ASSETS.common;
}

// 3. Card Visual Styling and Metallic / Holo Reflex Tiers
export const ELITE_CARD_VISUALS: Record<CardRarityTier, EliteCardVisuals> = {
  common: {
    tier: "common",
    label: "Common",
    frameSrc: "/assets/cards/templates/frame_base.png",
    bgSrc: "/assets/cards/base/base-background.png",
    accentColor: "#94a3b8",
    holoStyle: "none",
  },
  rare: {
    tier: "rare",
    label: "Rare",
    frameSrc: "/assets/cards/templates/frame_base.png",
    bgSrc: "/assets/cards/base/base-background.png",
    accentColor: "#38bdf8",
    holoStyle: "linear-gradient(135deg, rgba(56, 189, 248, 0.25), transparent 60%)",
  },
  gold: {
    tier: "gold",
    label: "Gold Master",
    frameSrc: "/assets/cards/templates/frame_gold.png",
    bgSrc: "/assets/cards/bg-gold.jpg",
    accentColor: "#fbbf24",
    holoStyle: "linear-gradient(135deg, rgba(251, 191, 36, 0.35), rgba(245, 158, 11, 0.1) 50%, transparent)",
  },
  matchday: {
    tier: "matchday",
    label: "Matchday Hero",
    frameSrc: "/assets/cards/matchday-hero/matchday-hero-frame.png",
    bgSrc: "/assets/cards/matchday-hero/matchday-hero-background.png",
    fxSrc: "/assets/cards/matchday-hero/matchday-hero-fx.png",
    accentColor: "#60a5fa",
    holoStyle: "linear-gradient(120deg, rgba(96, 165, 250, 0.35), rgba(59, 130, 246, 0.15) 45%, transparent)",
  },
  inferno: {
    tier: "inferno",
    label: "Inferno Ultra",
    frameSrc: "/assets/cards/templates/frame_inferno.png",
    bgSrc: "/assets/cards/bg-inferno.jpg",
    fxSrc: "/assets/cards/inferno-ultra/inferno-ultra-fx.png",
    accentColor: "#ef4444",
    holoStyle: "linear-gradient(135deg, rgba(239, 68, 68, 0.4), rgba(220, 38, 38, 0.15) 50%, rgba(245, 158, 11, 0.25))",
  },
  legend: {
    tier: "legend",
    label: "Club Legend",
    frameSrc: "/assets/cards/templates/frame_legend.jpg",
    bgSrc: "/assets/cards/bg-legend.jpg",
    fxSrc: "/assets/cards/delta-icon/delta-icon-fx.png",
    accentColor: "#f59e0b",
    holoStyle: "radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.45), rgba(239, 68, 68, 0.2) 60%, transparent)",
  },
};

export function getEliteCardAssets(tier: string | null | undefined): EliteCardVisuals {
  const normalized = (tier || "common").toLowerCase() as CardRarityTier;
  return ELITE_CARD_VISUALS[normalized] || ELITE_CARD_VISUALS.common;
}

// 4. Team Identity
export function getEliteTeamCrest(isDelta: boolean = true): string {
  return isDelta ? "/teamlogos/gm-crest.webp" : "/teamlogos/gm-crest.webp";
}
