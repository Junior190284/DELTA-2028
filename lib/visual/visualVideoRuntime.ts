import { DEFAULT_VIDEOS } from "./visualDefaults";
import { getVisualConfig } from "./visualRuntime";
import type { VisualVideoEventConfig } from "./visualTypes";
import { sanitizeAssetPath } from "./visualValidation";

export type VisualVideoEventName =
  | "Walkout"
  | "Match Day"
  | "Inferno"
  | "Pack Opening"
  | "Level Up"
  | "Achievements"
  | "Legend Unlock";

export const VISUAL_VIDEO_EVENTS: VisualVideoEventName[] = [
  "Walkout",
  "Match Day",
  "Inferno",
  "Pack Opening",
  "Level Up",
  "Achievements",
  "Legend Unlock",
];

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function getVideoEventConfig(eventName: VisualVideoEventName): VisualVideoEventConfig {
  const def = DEFAULT_VIDEOS[eventName];
  const cfg = getVisualConfig();
  const raw = cfg.videos?.[eventName];
  if (!raw || typeof raw !== "object") return { ...def };

  return {
    video: sanitizeAssetPath(raw.video, def.video),
    poster: sanitizeAssetPath(raw.poster, def.poster),
    mobileFallback: sanitizeAssetPath(raw.mobileFallback, def.mobileFallback),
    volume: clampNum(raw.volume, 0, 100, def.volume),
    muted: typeof raw.muted === "boolean" ? raw.muted : def.muted,
    autoplay: typeof raw.autoplay === "boolean" ? raw.autoplay : def.autoplay,
    loop: typeof raw.loop === "boolean" ? raw.loop : def.loop,
    startTime: clampNum(raw.startTime, 0, 120, def.startTime),
    endTime: clampNum(raw.endTime, 0, 120, def.endTime),
    fadeInMs: clampNum(raw.fadeInMs, 0, 5000, def.fadeInMs),
    fadeOutMs: clampNum(raw.fadeOutMs, 0, 5000, def.fadeOutMs),
    reducedMotionFallback:
      typeof raw.reducedMotionFallback === "boolean"
        ? raw.reducedMotionFallback
        : def.reducedMotionFallback,
  };
}
