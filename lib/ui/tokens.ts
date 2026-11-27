/**
 * DELTA ELITE 5.0 — DESIGN TOKENS (TYPESCRIPT)
 * Central type-safe token references shared by every experience.
 */

export const DELTA_COLORS = {
  canvas: "#080F20",
  canvasSubtle: "#0B1428",
  surface1: "#101B31",
  surface2: "#14233D",
  surface3: "#1A2C4B",
  surfaceHover: "#20375C",
  crimson: {
    primary: "#dc2626",
    hover: "#ef4444",
    active: "#b91c1c",
    subtle: "rgba(220, 38, 38, 0.14)",
    border: "rgba(220, 38, 38, 0.35)",
  },
  gold: {
    primary: "#D8B76C",
    hover: "#E7CD91",
    active: "#B89245",
    subtle: "rgba(216, 183, 108, 0.12)",
    border: "rgba(216, 183, 108, 0.35)",
  },
  electric: "#54B5F5",
  pitch: "#35C98F",
  inferno: "#E54E50",
  legend: "#905BF4",
  text: {
    primary: "#F2F5FA",
    secondary: "#B2BED0",
    muted: "#7E8DA5",
    inverse: "#080F20",
  },
  status: {
    success: "#35C98F",
    info: "#54B5F5",
    warning: "#D8B76C",
    danger: "#E54E50",
  }
} as const;

export const DELTA_LAYOUT = {
  touchMinPx: 44,
  touchOptimalPx: 48,
  radii: {
    sm: "6px",
    md: "10px",
    lg: "14px",
    xl: "18px",
    xxl: "24px",
    full: "9999px",
  }
} as const;

export const DELTA_MOTION = {
  instant: 100,
  fast: 160,
  normal: 240,
  deliberate: 420,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

export const DELTA_BREAKPOINTS = {
  compact: 360,
  mobile: 430,
  tablet: 768,
  desktop: 1024,
  wide: 1440,
  ultraWide: 1920,
} as const;
