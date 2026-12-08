import { DEFAULT_SLOT_STYLE } from "./visualDefaults";
import type {
  VisualGradientPreset,
  VisualObjectFit,
  VisualSlotStyle,
} from "./visualTypes";

const ALLOWED_FIT = new Set<VisualObjectFit>(["cover", "contain", "fill"]);
const ALLOWED_GRADIENTS = new Set<VisualGradientPreset>([
  "elite-dark",
  "cinematic",
  "emerald-pitch",
  "inferno-red",
  "none",
]);

const SAFE_LOCAL_ASSET_RE = /^\/[A-Za-z0-9/_.-]+\.(webp|avif|png|jpg|jpeg|svg|mp4|webm|mp3)$/i;

export function isSafeLocalAssetPath(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length > 260) return false;
  if (value.includes("..") || value.includes("//") || value.includes("\\")) return false;
  if (/^(https?:|data:|javascript:|vbscript:)/i.test(value)) return false;
  return SAFE_LOCAL_ASSET_RE.test(value);
}

export function sanitizeAssetPath(value: unknown, fallback: string): string {
  return isSafeLocalAssetPath(value) ? value : fallback;
}

function clamp(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeSlotStyle(raw?: Partial<VisualSlotStyle> | null): VisualSlotStyle {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SLOT_STYLE };
  return {
    objectFit: ALLOWED_FIT.has(raw.objectFit as VisualObjectFit)
      ? (raw.objectFit as VisualObjectFit)
      : DEFAULT_SLOT_STYLE.objectFit,
    zoom: clamp(raw.zoom, 100, 200, DEFAULT_SLOT_STYLE.zoom),
    posX: clamp(raw.posX, 0, 100, DEFAULT_SLOT_STYLE.posX),
    posY: clamp(raw.posY, 0, 100, DEFAULT_SLOT_STYLE.posY),
    darken: clamp(raw.darken, 0, 95, DEFAULT_SLOT_STYLE.darken),
    opacity: clamp(raw.opacity, 10, 100, DEFAULT_SLOT_STYLE.opacity),
    gradient: ALLOWED_GRADIENTS.has(raw.gradient as VisualGradientPreset)
      ? (raw.gradient as VisualGradientPreset)
      : DEFAULT_SLOT_STYLE.gradient,
    brightness: clamp(raw.brightness, 50, 160, DEFAULT_SLOT_STYLE.brightness),
    contrast: clamp(raw.contrast, 50, 160, DEFAULT_SLOT_STYLE.contrast),
    saturate: clamp(raw.saturate, 0, 200, DEFAULT_SLOT_STYLE.saturate),
    blur: clamp(raw.blur, 0, 12, DEFAULT_SLOT_STYLE.blur),
  };
}
