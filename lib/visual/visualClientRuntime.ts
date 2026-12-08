import rawConfig from "./visualConfig.json";
import type { VisualConfigV2 } from "./visualTypes";
import { sanitizeAssetPath } from "./visualValidation";

export function getClientSlotAsset(slotId: string, fallback: string): string {
  const cfg = rawConfig as Partial<VisualConfigV2> | null;
  if (!cfg || cfg.schemaVersion !== "2.0" || !Array.isArray(cfg.placements)) {
    return fallback;
  }
  const found = cfg.placements.find((p) => p.id === slotId);
  return sanitizeAssetPath(found?.asset, fallback);
}
