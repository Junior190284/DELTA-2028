import fs from "node:fs";
import path from "node:path";
import rawConfig from "./visualConfig.json";
import { DEFAULT_PLACEMENTS, DEFAULT_VISUAL_CONFIG } from "./visualDefaults";
import type { VisualConfigV2, VisualSlotStyle } from "./visualTypes";
import { sanitizeAssetPath, sanitizeSlotStyle } from "./visualValidation";

const DEFAULT_BY_ID = new Map(DEFAULT_PLACEMENTS.map((p) => [p.id, p]));

function readRuntimeConfig(): Partial<VisualConfigV2> | null {
  if (process.env.NODE_ENV !== "production") {
    try {
      const p = path.join(process.cwd(), "lib", "visual", "visualConfig.json");
      return JSON.parse(fs.readFileSync(p, "utf8")) as Partial<VisualConfigV2>;
    } catch {
      // fallback to static import
    }
  }
  return rawConfig as Partial<VisualConfigV2> | null;
}

export function getVisualConfig(): VisualConfigV2 {
  const cfg = readRuntimeConfig();
  if (!cfg || cfg.schemaVersion !== "2.0" || !Array.isArray(cfg.placements)) {
    return DEFAULT_VISUAL_CONFIG;
  }
  return {
    schemaVersion: "2.0",
    versionId: typeof cfg.versionId === "string" ? cfg.versionId : DEFAULT_VISUAL_CONFIG.versionId,
    note: typeof cfg.note === "string" ? cfg.note : "",
    savedAt: typeof cfg.savedAt === "string" ? cfg.savedAt : undefined,
    placements: cfg.placements,
    styles: cfg.styles && typeof cfg.styles === "object" ? cfg.styles : {},
    videos: cfg.videos && typeof cfg.videos === "object" ? cfg.videos : DEFAULT_VISUAL_CONFIG.videos,
  };
}

export function getSlotAsset(slotId: string): string {
  const cfg = getVisualConfig();
  const fallback = DEFAULT_BY_ID.get(slotId)?.asset ?? "/assets/elite/matchday-stadium-hero.webp";
  const found = cfg.placements.find((p) => p.id === slotId);
  return sanitizeAssetPath(found?.asset, fallback);
}

export function getSlotStyle(slotId: string, profile: "desktop" | "mobile"): VisualSlotStyle {
  const cfg = getVisualConfig();
  const raw = cfg.styles?.[slotId]?.[profile];
  return sanitizeSlotStyle(raw);
}

export function buildGradientLayer(style: VisualSlotStyle): string {
  const a = (style.darken / 100).toFixed(2);
  const b = Math.min(0.95, style.darken / 100 + 0.35).toFixed(2);
  if (style.gradient === "none") return `linear-gradient(180deg, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${a}) 100%)`;
  if (style.gradient === "cinematic") {
    return `radial-gradient(circle at 50% 30%, rgba(7,12,24,${((style.darken * 0.4) / 100).toFixed(2)}), rgba(7,12,24,${b}))`;
  }
  if (style.gradient === "emerald-pitch") {
    return `linear-gradient(180deg, rgba(6,30,20,${a}) 0%, rgba(7,14,10,${b}) 100%)`;
  }
  if (style.gradient === "inferno-red") {
    return `linear-gradient(180deg, rgba(60,10,16,${a}) 0%, rgba(12,6,14,${b}) 100%)`;
  }
  return `linear-gradient(180deg, rgba(8,15,32,${a}) 0%, rgba(8,15,32,${b}) 100%)`;
}

export function buildVisualRuntimeCss(): string {
  const cfg = getVisualConfig();
  const slotIds = [
    "dash-hero-match-desktop",
    "dash-hero-match-mobile",
    "dash-hero-train-desktop",
    "dash-hero-train-mobile",
    "dash-road-panel",
    "dash-collection-panel",
    "match-hero-desktop",
    "match-hero-mobile",
    "train-hero-desktop",
    "train-hero-mobile",
    "landing-hero-desktop",
    "landing-hero-mobile",
    "player-locker-desktop",
    "player-stage-mobile",
    "rtg-gold-stadium",
    "ach-vault-bg",
    "coll-chamber-desktop",
    "coll-chamber-mobile",
    "coll-card-frame",
    "coll-card-fx",
    "match-club-crest",
    "landing-crest",
    "train-banner",
    "rtg-banner",
  ];

  const vars: string[] = [
    `--delta-vis-version: "${(cfg.versionId || "default").replace(/"/g, "")}";`,
  ];

  for (const id of slotIds) {
    const asset = getSlotAsset(id);
    const prof = id.endsWith("-mobile") ? "mobile" : "desktop";
    const st = getSlotStyle(id, prof);
    vars.push(`--vis-${id}-img: url("${asset}");`);
    vars.push(`--vis-${id}-pos: ${st.posX}% ${st.posY}%;`);
    vars.push(`--vis-${id}-size: ${st.objectFit === "contain" ? "contain" : st.objectFit === "fill" ? "100% 100%" : "cover"};`);
    vars.push(`--vis-${id}-grad: ${buildGradientLayer(st)};`);
    vars.push(
      `--vis-${id}-filter: brightness(${st.brightness}%) contrast(${st.contrast}%) saturate(${st.saturate}%) blur(${st.blur}px);`
    );
    vars.push(`--vis-${id}-opacity: ${(st.opacity / 100).toFixed(2)};`);
  }

  return `:root {\n  ${vars.join("\n  ")}\n}`;
}
