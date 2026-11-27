/**
 * DELTA-052A — CAREER MILESTONES & SEASONS ENGINE
 * 
 * Silnik kamieni milowych oraz obsługi sezonów w karierze zawodnika.
 * 
 * Założenia:
 * 1. Elastyczne sezony bez niszczenia historii.
 * 2. Brak sztywnych założeń datowych, jeśli w systemie istnieje CURRENT_SEASON.
 * 3. Gotowość na wiele sezonów i porównania progresu zawodnika w czasie.
 */

import { CURRENT_SEASON, type SeasonInfo } from "../game/seasons.ts";
import type {
  CareerMilestoneItem,
  SeasonCareerRecord,
  SeasonComparison,
  TrainingStats,
  OfficialMatchStats
} from "./careerTypes.ts";

export interface MilestoneProgressContext {
  verifiedTrainings: number;
  officialMatches: number;
  officialGoals: number;
  captainMatches: number;
  sportsXp: number;
  joinedClubDate?: string | null;
}

export const CANONICAL_CAREER_MILESTONES = [
  {
    id: "ms-trainings-10",
    category: "trainings" as const,
    title: "10 Treningów",
    description: "Zaliczono 10 zweryfikowanych jednostek treningowych",
    threshold: 10,
    iconName: "Zap"
  },
  {
    id: "ms-trainings-25",
    category: "trainings" as const,
    title: "25 Treningów",
    description: "Osiągnięto 25 odbytych treningów klubowych",
    threshold: 25,
    iconName: "Zap"
  },
  {
    id: "ms-trainings-50",
    category: "trainings" as const,
    title: "50 Treningów (Tytan Pracy)",
    description: "50 regularnych treningów w barwach DELTA",
    threshold: 50,
    iconName: "Flame"
  },
  {
    id: "ms-matches-5",
    category: "matches" as const,
    title: "5 Meczów",
    description: "Rozegrano 5 oficjalnych meczów ligowych",
    threshold: 5,
    iconName: "CalendarDays"
  },
  {
    id: "ms-matches-10",
    category: "matches" as const,
    title: "10 Meczów (Matchday Hero)",
    description: "10 oficjalnych spotkań w klubowej karierze",
    threshold: 10,
    iconName: "Trophy"
  },
  {
    id: "ms-matches-25",
    category: "matches" as const,
    title: "25 Meczów (Filar Drużyny)",
    description: "25 spotkań ligowych i turniejowych",
    threshold: 25,
    iconName: "Shield"
  },
  {
    id: "ms-goals-5",
    category: "goals" as const,
    title: "5 Goli",
    description: "Zdobyto 5 oficjalnych bramek dla zespołu",
    threshold: 5,
    iconName: "Goal"
  },
  {
    id: "ms-goals-10",
    category: "goals" as const,
    title: "10 Goli w Karierze",
    description: "Dwucyfrowy dorobek strzelecki",
    threshold: 10,
    iconName: "Target"
  },
  {
    id: "ms-xp-1000",
    category: "xp" as const,
    title: "1000 Sports XP",
    description: "Zdobyto 1000 punktów doświadczenia sportowego",
    threshold: 1000,
    iconName: "Star"
  }
];

/**
 * Wylicza status kamieni milowych kariery
 */
export function calculateCareerMilestones(
  ctx: MilestoneProgressContext
): CareerMilestoneItem[] {
  return CANONICAL_CAREER_MILESTONES.map(m => {
    let currentValue = 0;
    switch (m.category) {
      case "trainings":
        currentValue = ctx.verifiedTrainings;
        break;
      case "matches":
        currentValue = ctx.officialMatches;
        break;
      case "goals":
        currentValue = ctx.officialGoals;
        break;
      case "xp":
        currentValue = ctx.sportsXp;
        break;
    }

    const achieved = currentValue >= m.threshold;

    return {
      id: m.id,
      category: m.category,
      title: m.title,
      description: m.description,
      achieved,
      achievedDate: achieved ? (ctx.joinedClubDate || null) : null,
      threshold: m.threshold,
      currentValue,
      iconName: m.iconName
    };
  });
}

/**
 * Definicje sezonów klubowych DELTA
 */
export const CLUB_SEASONS_CATALOG: SeasonInfo[] = [
  {
    id: "season_spring_2026",
    name: "Sezon Wiosna 2026: Start Ligi 2018",
    startDate: "2026-03-01",
    endDate: "2026-06-30",
    isActive: false,
    theme: "spring_green",
    totalTiers: 20
  },
  CURRENT_SEASON
];

export interface RawSeasonEvent {
  date: string;
  type: "training" | "match";
  xp: number;
  goals?: number;
  assists?: number;
  isCaptain?: boolean;
}

/**
 * Agreguje statystyki i historię z podziałem na sezony
 */
export function buildSeasonComparison(params: {
  events: RawSeasonEvent[];
  achievementsUnlockedCount?: number;
  allTimeTraining: TrainingStats;
  allTimeMatches: OfficialMatchStats;
  totalSportsXp: number;
}): SeasonComparison {
  const seasonsMap: SeasonCareerRecord[] = CLUB_SEASONS_CATALOG.map(season => {
    const seasonEvents = params.events.filter(e => {
      return e.date >= season.startDate && e.date <= season.endDate;
    });

    let trCount = 0;
    let trXp = 0;
    let matchCount = 0;
    let matchXp = 0;
    let goals = 0;
    let assists = 0;
    let captainCount = 0;

    seasonEvents.forEach(e => {
      if (e.type === "training") {
        trCount++;
        trXp += e.xp;
      } else if (e.type === "match") {
        matchCount++;
        matchXp += e.xp;
        goals += e.goals || 0;
        assists += e.assists || 0;
        if (e.isCaptain) captainCount++;
      }
    });

    const isCurrent = season.id === CURRENT_SEASON.id;

    return {
      seasonId: season.id,
      seasonName: season.name,
      startDate: season.startDate,
      endDate: season.endDate,
      isCurrent,
      trainingStats: {
        attendedCount: trCount,
        attendanceRatePercent: trCount > 0 ? 100 : 0,
        trainingXp: trXp
      },
      matchStats: {
        playedCount: matchCount,
        goals,
        assists,
        captainCount,
        matchXp
      },
      seasonTotalXp: trXp + matchXp,
      achievementsUnlockedCount: isCurrent ? (params.achievementsUnlockedCount || 0) : 0
    };
  });

  const currentSeason = seasonsMap.find(s => s.isCurrent) || null;

  return {
    currentSeason,
    allSeasons: seasonsMap,
    allTimeAggregation: {
      totalSeasonsCount: seasonsMap.length,
      totalSportsXp: params.totalSportsXp,
      totalMatches: params.allTimeMatches.playedMatchesCount,
      totalGoals: params.allTimeMatches.goals,
      totalAssists: params.allTimeMatches.assists,
      totalTrainings: params.allTimeTraining.verifiedAttendanceCount
    }
  };
}
