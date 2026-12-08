import type {
  VisualConfigV2,
  VisualSlotPlacement,
  VisualSlotStyle,
  VisualVideoEventConfig,
} from "./visualTypes";

export const DEFAULT_SLOT_STYLE: VisualSlotStyle = {
  objectFit: "cover",
  zoom: 100,
  posX: 50,
  posY: 50,
  darken: 40,
  opacity: 100,
  gradient: "elite-dark",
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
};

export const DEFAULT_PLACEMENTS: VisualSlotPlacement[] = [
  { id: "dash-hero-match-desktop", module: "Dashboard", slot: "Hero Match Backdrop", type: "background", variant: "desktop", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/elite/matchday-stadium-hero.webp" },
  { id: "dash-hero-match-mobile", module: "Dashboard", slot: "Hero Match Backdrop", type: "background", variant: "mobile", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/elite/matchday-stadium-mobile.webp" },
  { id: "dash-hero-train-desktop", module: "Dashboard", slot: "Hero Training Backdrop", type: "background", variant: "desktop", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/elite/training-ground-hero.webp" },
  { id: "dash-hero-train-mobile", module: "Dashboard", slot: "Hero Training Backdrop", type: "background", variant: "mobile", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/elite/training-ground-mobile.webp" },
  { id: "dash-road-panel", module: "Dashboard", slot: "Road to Glory Panel BG", type: "banner", variant: "responsive", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/broadcast-hof-banner.jpg" },
  { id: "dash-collection-panel", module: "Dashboard", slot: "Collection / Inferno Panel BG", type: "banner", variant: "responsive", target: "components/dashboard/delta-elite-dashboard.css", asset: "/assets/elite/inferno-chamber-mobile.webp" },
  { id: "match-hero-desktop", module: "Match Hub", slot: "Match Day Hero", type: "background", variant: "desktop", target: "components/matches/delta-elite-match.css", asset: "/assets/elite/matchday-stadium-hero.webp" },
  { id: "match-hero-mobile", module: "Match Hub", slot: "Match Day Hero", type: "background", variant: "mobile", target: "components/matches/delta-elite-match.css", asset: "/assets/elite/matchday-stadium-mobile.webp" },
  { id: "match-club-crest", module: "Match Hub", slot: "Delta Club Crest", type: "crest", variant: "responsive", target: "components/matches/DeltaEliteMatchExperience.tsx", asset: "/teamlogos/gm.webp" },
  { id: "train-hero-desktop", module: "Training Hub", slot: "Training Center Hero", type: "background", variant: "desktop", target: "components/training/delta-elite-training.css", asset: "/assets/elite/training-ground-hero.webp" },
  { id: "train-hero-mobile", module: "Training Hub", slot: "Training Center Hero", type: "background", variant: "mobile", target: "components/training/delta-elite-training.css", asset: "/assets/elite/training-ground-mobile.webp" },
  { id: "train-banner", module: "Training Hub", slot: "Broadcast Training Banner", type: "banner", variant: "responsive", target: "app/globals.css", asset: "/assets/broadcast-training-banner.jpg" },
  { id: "player-locker-desktop", module: "Player Profile", slot: "Locker Room Hero", type: "background", variant: "desktop", target: "components/player/delta-elite-player.css", asset: "/assets/elite/player-locker-room-hero.webp" },
  { id: "player-stage-mobile", module: "Player Profile", slot: "Player Stage Mobile", type: "background", variant: "mobile", target: "components/player/delta-elite-player.css", asset: "/assets/elite/player-mobile-stage.webp" },
  { id: "coll-chamber-desktop", module: "Collection", slot: "Collection Chamber Hero", type: "background", variant: "desktop", target: "components/collection/delta-elite-collection.css", asset: "/assets/elite/inferno-chamber-hero.webp" },
  { id: "coll-chamber-mobile", module: "Collection", slot: "Collection Chamber Mobile", type: "background", variant: "mobile", target: "components/collection/delta-elite-collection.css", asset: "/assets/elite/inferno-chamber-mobile.webp" },
  { id: "landing-hero-desktop", module: "Public Landing", slot: "Cinematic Stadium Hero", type: "background", variant: "desktop", target: "components/public/delta-elite-landing.css", asset: "/assets/elite/public-hero-stadium.webp" },
  { id: "landing-hero-mobile", module: "Public Landing", slot: "Cinematic Stadium Hero (Mobile)", type: "background", variant: "mobile", target: "components/public/delta-elite-landing.css", asset: "/assets/elite/stadium-mobile.avif" },
  { id: "landing-crest", module: "Public Landing", slot: "Public Nav Club Crest", type: "crest", variant: "responsive", target: "components/public/PublicNav.tsx", asset: "/teamlogos/gm-crest.webp" },
];

export const DEFAULT_VIDEOS: Record<string, VisualVideoEventConfig> = {
  Walkout: { video: "/media/walkouts/delta-legend-stadium-v2.mp4", poster: "/media/walkouts/delta-gold-stadium.webp", mobileFallback: "/assets/elite/matchday-stadium-mobile.webp", volume: 80, muted: true, autoplay: true, loop: false, startTime: 0, endTime: 10, fadeInMs: 400, fadeOutMs: 400, reducedMotionFallback: true },
  "Match Day": { video: "/media/walkouts/delta-inferno-stadium-desktop-v1.mp4", poster: "/assets/elite/matchday-stadium-hero.webp", mobileFallback: "/assets/elite/matchday-stadium-mobile.webp", volume: 70, muted: true, autoplay: true, loop: true, startTime: 0, endTime: 10, fadeInMs: 300, fadeOutMs: 300, reducedMotionFallback: true },
  Inferno: { video: "/media/walkouts/inferno-bg.mp4", poster: "/assets/elite/inferno-chamber-hero.webp", mobileFallback: "/assets/elite/inferno-chamber-mobile.webp", volume: 85, muted: true, autoplay: true, loop: true, startTime: 0, endTime: 10, fadeInMs: 500, fadeOutMs: 500, reducedMotionFallback: true },
  "Pack Opening": { video: "/media/walkouts/delta-inferno-stadium-v2.mp4", poster: "/assets/elite/inferno-chamber-hero.webp", mobileFallback: "/assets/elite/inferno-chamber-mobile.webp", volume: 90, muted: false, autoplay: true, loop: false, startTime: 0, endTime: 10, fadeInMs: 250, fadeOutMs: 350, reducedMotionFallback: true },
  "Level Up": { video: "/media/walkouts/delta-legend-stadium-v1.mp4", poster: "/media/walkouts/delta-gold-stadium.webp", mobileFallback: "/assets/elite/player-mobile-stage.webp", volume: 80, muted: true, autoplay: true, loop: false, startTime: 0, endTime: 8, fadeInMs: 300, fadeOutMs: 300, reducedMotionFallback: true },
  Achievements: { video: "/media/walkouts/delta-inferno-stadium-desktop-v2.mp4", poster: "/assets/broadcast-hof-banner.jpg", mobileFallback: "/assets/broadcast-hof-banner.jpg", volume: 75, muted: true, autoplay: true, loop: false, startTime: 0, endTime: 8, fadeInMs: 300, fadeOutMs: 300, reducedMotionFallback: true },
  "Legend Unlock": { video: "/media/walkouts/delta-legend-stadium-mobile-v2.mp4", poster: "/media/walkouts/delta-gold-stadium.webp", mobileFallback: "/assets/elite/public-hero-stadium-mobile.webp", volume: 95, muted: false, autoplay: true, loop: false, startTime: 0, endTime: 10, fadeInMs: 400, fadeOutMs: 500, reducedMotionFallback: true },
};

export const DEFAULT_VISUAL_CONFIG: VisualConfigV2 = {
  schemaVersion: "2.0",
  versionId: "default-elite-5",
  note: "Default DELTA ELITE 5.0 visual configuration",
  placements: DEFAULT_PLACEMENTS,
  styles: {},
  videos: DEFAULT_VIDEOS,
};
