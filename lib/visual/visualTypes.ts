export type VisualObjectFit = "cover" | "contain" | "fill";
export type VisualGradientPreset =
  | "elite-dark"
  | "cinematic"
  | "emerald-pitch"
  | "inferno-red"
  | "none";

export interface VisualSlotStyle {
  objectFit: VisualObjectFit;
  zoom: number; // 100 - 200
  posX: number; // 0 - 100
  posY: number; // 0 - 100
  darken: number; // 0 - 95
  opacity: number; // 10 - 100
  gradient: VisualGradientPreset;
  brightness: number; // 50 - 160
  contrast: number; // 50 - 160
  saturate: number; // 0 - 200
  blur: number; // 0 - 12
}

export interface VisualSlotResponsiveStyle {
  desktop?: Partial<VisualSlotStyle>;
  mobile?: Partial<VisualSlotStyle>;
}

export interface VisualSlotPlacement {
  id: string;
  module: string;
  slot: string;
  type: string;
  variant: "desktop" | "mobile" | "responsive";
  target: string;
  asset: string;
}

export interface VisualVideoEventConfig {
  video: string;
  poster: string;
  mobileFallback: string;
  volume: number;
  muted: boolean;
  autoplay: boolean;
  loop: boolean;
  startTime: number;
  endTime: number;
  fadeInMs: number;
  fadeOutMs: number;
  reducedMotionFallback: boolean;
}

export interface VisualConfigV2 {
  schemaVersion: "2.0";
  versionId?: string;
  note?: string;
  savedAt?: string;
  placements: VisualSlotPlacement[];
  styles?: Record<string, VisualSlotResponsiveStyle>;
  videos?: Record<string, VisualVideoEventConfig>;
}
