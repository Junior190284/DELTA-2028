/**
 * DELTA-052A — CENTRAL ACHIEVEMENT REGISTRY
 * 
 * Centralny rejestr osiągnięć sportowych, treningowych, meczowych i kolekcjonerskich.
 * Zawiera:
 * 1. Zatwierdzone reguły z ACHIEVEMENTS_CATALOG (istniejące 100% kompatybilności wstecznej)
 * 2. Propozycje DELTA-052A (oznaczone jako isProposalRule: true, wymagające zatwierdzenia)
 * 3. Czyste funkcje sprawdzania postępu i wyliczania statusu
 */

import { ACHIEVEMENTS_CATALOG, type AchievementDefinition, type PlayerAchievementStatus } from "../achievements/engine.ts";
import type { CareerAchievementItem, AchievementGroup } from "./careerTypes.ts";

export interface ExtendedAchievementDefinition extends AchievementDefinition {
  isProposalRule?: boolean;
}

/**
 * Nowe propozycje osiągnięć DELTA-052 (do zatwierdzenia przez sztab/produkt):
 * UWAGA: Zgodnie z wytycznymi DELTA-052A, nowe progi NIE przyznają automatycznie
 * XP ani DP w produkcji bez oficjalnej zgody. Oznaczone jako isProposalRule: true.
 */
export const DELTA_052_PROPOSAL_ACHIEVEMENTS: ExtendedAchievementDefinition[] = [
  {
    id: "att_100_proposal",
    name: "100 Treningów (Klubowa Legenda Pracy)",
    description: "Zalicz 100 potwierdzonych treningów w barwach DELTA GM.",
    category: "attendance",
    rarity: "legend",
    target: 100,
    iconName: "Flame",
    rewardLabel: "Propozycja: Karta 100 Treningów",
    rewardDp: 0,
    isProposalRule: true
  },
  {
    id: "match_100_proposal",
    name: "100 Meczów (Stulecie na Boisku)",
    description: "Rozegraj 100 oficjalnych meczów ligowych i turniejowych.",
    category: "matches",
    rarity: "legend",
    target: 100,
    iconName: "Trophy",
    rewardLabel: "Propozycja: Odznaka 100 Meczów",
    rewardDp: 0,
    isProposalRule: true
  },
  {
    id: "assist_first_proposal",
    name: "Pierwsza Asysta",
    description: "Zanotuj pierwszą oficjalną asystę w meczu klubowym.",
    category: "goals",
    rarity: "common",
    target: 1,
    iconName: "Footprints",
    rewardLabel: "Propozycja: Pierwsza Asysta",
    rewardDp: 0,
    isProposalRule: true
  },
  {
    id: "assist_10_proposal",
    name: "10 Asyst (Kreator Gry)",
    description: "Zanotuj 10 oficjalnych asyst w meczach klubowych.",
    category: "goals",
    rarity: "gold",
    target: 10,
    iconName: "Sparkles",
    rewardLabel: "Propozycja: Asystent Sezonu",
    rewardDp: 0,
    isProposalRule: true
  },
  {
    id: "collection_starter_proposal",
    name: "Pierwsza Karta Specjalna",
    description: "Zdobądź w kolekcji swoją pierwszą kartę o rzadkości RARE lub wyższej.",
    category: "inferno",
    rarity: "rare",
    target: 1,
    iconName: "Award",
    rewardLabel: "Propozycja: Karta Kolekcjonera",
    rewardDp: 0,
    isProposalRule: true
  },
  {
    id: "collection_half_proposal",
    name: "Połowa Albumu",
    description: "Odblokuj przynajmniej 50% dostępnych kart w klubowym albumie.",
    category: "inferno",
    rarity: "gold",
    target: 50,
    iconName: "Layers",
    rewardLabel: "Propozycja: Odznaka Kolekcjonera 50%",
    rewardDp: 0,
    isProposalRule: true
  }
];

export const FULL_ACHIEVEMENT_CATALOG: ExtendedAchievementDefinition[] = [
  ...ACHIEVEMENTS_CATALOG.map(d => ({ ...d, isProposalRule: false })),
  ...DELTA_052_PROPOSAL_ACHIEVEMENTS
];

function mapCategoryToGroup(cat: string): AchievementGroup {
  switch (cat) {
    case "attendance":
      return "attendance";
    case "matches":
      return "matches";
    case "goals":
      return "goals";
    case "team":
      return "team";
    case "inferno":
      return "inferno";
    default:
      return "team";
  }
}

export interface PlayerStatsContext {
  playerId: string;
  matchCount: number;
  starterCount: number;
  captainCount: number;
  goalsCount: number;
  assistsCount: number;
  maxGoalsInSingleMatch: number;
  trainingCount: number;
  trainingStreak: number;
  specialCardsOwnedCount?: number;
  collectionCompletionPercent?: number;
  claimedAchievementIds?: string[];
  manualGrants?: string[];
}

/**
 * Czysta i deterministyczna ewaluacja osiągnięć
 */
export function evaluateCareerAchievements(
  ctx: PlayerStatsContext,
  includeProposals: boolean = true
): CareerAchievementItem[] {
  const definitions = includeProposals 
    ? FULL_ACHIEVEMENT_CATALOG 
    : FULL_ACHIEVEMENT_CATALOG.filter(d => !d.isProposalRule);

  const claimedSet = new Set(ctx.claimedAchievementIds || []);
  const manualSet = new Set(ctx.manualGrants || []);

  return definitions.map(def => {
    let currentValue = 0;

    switch (def.id) {
      // Treningi / Frekwencja
      case "att_1":
      case "att_5":
      case "att_10":
      case "att_25":
      case "att_50":
      case "att_100_proposal":
        currentValue = ctx.trainingCount;
        break;
      case "att_perfect_month":
        currentValue = (ctx.trainingCount >= 8 && ctx.trainingStreak >= 8) ? 1 : 0;
        break;

      // Mecze
      case "match_debut":
      case "match_10":
      case "match_25":
      case "match_50":
      case "match_100_proposal":
        currentValue = ctx.matchCount;
        break;

      // Bramki
      case "goal_first":
      case "goal_10":
      case "goal_25":
        currentValue = ctx.goalsCount;
        break;
      case "goal_dublet":
        currentValue = Math.min(2, ctx.maxGoalsInSingleMatch);
        break;
      case "goal_hattrick":
        currentValue = Math.min(3, ctx.maxGoalsInSingleMatch);
        break;

      // Asysty
      case "assist_first_proposal":
      case "assist_10_proposal":
        currentValue = ctx.assistsCount;
        break;

      // Drużyna
      case "team_captain_1":
      case "team_captain_5":
        currentValue = ctx.captainCount;
        break;
      case "team_tournament":
        currentValue = ctx.matchCount >= 1 ? 1 : 0;
        break;
      case "admin_special_honor":
        currentValue = manualSet.has(def.id) ? 1 : 0;
        break;

      // Kolekcjonerskie / Inferno
      case "collection_starter_proposal":
        currentValue = ctx.specialCardsOwnedCount || 0;
        break;
      case "collection_half_proposal":
        currentValue = ctx.collectionCompletionPercent || 0;
        break;
      case "inferno_strike":
        currentValue = (ctx.maxGoalsInSingleMatch >= 3 && ctx.assistsCount >= 1) ? 1 : 0;
        break;
      case "inferno_master":
        currentValue = (ctx.trainingCount >= 25 && ctx.matchCount >= 10 && ctx.goalsCount >= 10) ? 1 : 0;
        break;
      case "inferno_legend":
        currentValue = (ctx.matchCount >= 50 && ctx.goalsCount >= 25 && ctx.captainCount >= 5) ? 1 : 0;
        break;

      default:
        currentValue = 0;
    }

    const isUnlocked = currentValue >= def.target;
    const progressPercent = def.target > 0 
      ? Math.min(100, Math.round((currentValue / def.target) * 100))
      : 0;

    const status: "LOCKED" | "IN_PROGRESS" | "UNLOCKED" = isUnlocked
      ? "UNLOCKED"
      : currentValue > 0
      ? "IN_PROGRESS"
      : "LOCKED";

    const isClaimed = claimedSet.has(def.id);

    return {
      id: def.id,
      code: def.id,
      name: def.name,
      description: def.description,
      group: mapCategoryToGroup(def.category),
      rarity: def.rarity,
      currentValue,
      targetValue: def.target,
      progressPercent,
      status,
      isUnlocked,
      unlockedAt: isUnlocked ? null : null, // w DB jest w user_achievements
      iconName: def.iconName,
      rewardDp: def.rewardDp || 0,
      rewardCardType: def.rewardCardType,
      rewardLabel: def.rewardLabel,
      isClaimed,
      isProposalRule: def.isProposalRule
    };
  });
}
