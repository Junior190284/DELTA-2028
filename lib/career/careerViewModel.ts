/**
 * DELTA-052A — CAREER VIEWMODEL CONTRACT & ADAPTER
 * 
 * Centralny ViewModel dla Codexa (DELTA ELITE 5.0).
 * Zapewnia:
 * 1. Pełny kontrakt ze stanami: ready, loading, empty, restricted, unavailable, error.
 * 2. Bezpieczne wartości domyślne dla każdego pola (brak crashy przy pustych danych).
 * 3. 100% spójność z istniejącym ekosystemem UI4 i Player Career Hub.
 */

import type {
  CareerViewModel,
  CareerDataStatus,
  DataAvailabilityInfo,
  PlayerIdentity,
  CareerOverview,
  TrainingStats,
  OfficialMatchStats,
  CareerPersonalRecords,
  CareerTimelineEvent,
  CareerAchievementItem,
  CareerMilestoneItem,
  SeasonComparison,
  GamingAndCollectionStats
} from "./careerTypes.ts";

/**
 * Tworzy pusty / inicjalny stan ViewModelu dla stanów niedostępności lub ładowania
 */
export function createEmptyCareerViewModel(
  status: CareerDataStatus = "empty",
  options?: {
    playerId?: string;
    displayName?: string;
    errorMessage?: string;
    restrictedReason?: string;
  }
): CareerViewModel {
  const availability: DataAvailabilityInfo = {
    status,
    isReady: status === "ready",
    isEmpty: status === "empty",
    isRestricted: status === "restricted",
    isUnavailable: status === "unavailable",
    errorMessage: options?.errorMessage,
    restrictedReason: options?.restrictedReason,
    sourceOfTruth: {
      officialMatches: "matches, match_lineup, match_events, match_attendance",
      trainingSessions: "training_sessions, training_attendance",
      achievements: "user_achievements, ACHIEVEMENTS_CATALOG",
      cards: "user_cards, card_definitions",
      xp: "calculateVerifiedSportsXp (v7f3b2)"
    }
  };

  const playerIdentity: PlayerIdentity = {
    playerId: options?.playerId || "",
    displayName: options?.displayName || "Zawodnik DELTA",
    shirtNumber: null,
    position: null,
    photoUrl: null,
    primaryTeamId: null,
    primaryTeamName: "DELTA Górny Mokotów 2018",
    ageCategory: "Rocznik 2018",
    currentClub: {
      clubId: "delta-warszawa",
      clubName: "DELTA Warszawa (Górny Mokotów)",
      sportDiscipline: "football",
      joinedDate: null
    },
    sportPassport: {
      isMultiClubReady: true,
      registeredClubsCount: 1,
      totalRegisteredSeasons: 2,
      clubAffiliations: [
        {
          clubId: "delta-warszawa",
          clubName: "DELTA Warszawa (Górny Mokotów)",
          discipline: "football",
          startDate: "2026-03-01",
          endDate: null,
          role: "Zawodnik",
          isCurrent: true
        }
      ]
    }
  };

  const trainingStats: TrainingStats = {
    verifiedAttendanceCount: 0,
    rsvpYesCount: 0,
    rsvpNoCount: 0,
    excusedCount: 0,
    totalScheduled: 0,
    attendanceRatePercent: 0,
    attendanceStreak: 0,
    longestAttendanceStreak: 0,
    firstTrainingDate: null,
    lastTrainingDate: null
  };

  const officialMatchStats: OfficialMatchStats = {
    playedMatchesCount: 0,
    starterMatchesCount: 0,
    substituteMatchesCount: 0,
    captainMatchesCount: 0,
    goals: 0,
    assists: 0,
    hatTricksCount: 0,
    braceCount: 0,
    cleanSheetsGoalkeeper: 0,
    firstMatchDate: null,
    lastMatchDate: null
  };

  const gamingSummary: GamingAndCollectionStats = {
    unopenedPacksCount: 0,
    cardsOwnedCount: 0,
    uniqueCardsCount: 0,
    totalCardsInCatalog: 120,
    collectionCompletionPercent: 0,
    specialCardsCount: 0,
    completedMissionsCount: 0,
    unclaimedAchievementsCount: 0,
    deltaPointsBalance: 0,
    streakCount: 0,
    canDailySpin: false
  };

  const overview: CareerOverview = {
    playerIdentity,
    progression: {
      totalSportsXp: 0,
      playerLevel: 1,
      currentLevelXp: 0,
      xpNeededForNextLevel: 400,
      levelProgressPercent: 0,
      stadiumTierId: "tier-1-street",
      stadiumTierName: "Street Pitch",
      nextStadiumTierName: "Local Ground",
      xpToNextStadiumTier: 400
    },
    trainingSummary: trainingStats,
    officialMatchSummary: officialMatchStats,
    gamingSummary
  };

  const personalRecords: CareerPersonalRecords = {
    mostGoalsSingleMatch: {
      id: "rec-goals-single-match",
      key: "most_goals_single_match",
      title: "Najwięcej goli w jednym meczu",
      value: 0,
      formattedValue: "Brak danych",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    mostAssistsSingleMatch: {
      id: "rec-assists-single-match",
      key: "most_assists_single_match",
      title: "Najwięcej asyst w jednym meczu",
      value: 0,
      formattedValue: "Brak danych",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    longestAttendanceStreak: {
      id: "rec-attendance-streak",
      key: "longest_attendance_streak",
      title: "Najdłuższa seria obecności",
      value: 0,
      formattedValue: "0 treningów",
      unit: "treningów",
      recordCategory: "streak",
      isAllTimeRecord: true
    },
    totalVerifiedTrainings: {
      id: "rec-total-trainings",
      key: "total_trainings",
      title: "Łączna liczba odbytych treningów",
      value: 0,
      formattedValue: "0",
      unit: "treningów",
      recordCategory: "training",
      isAllTimeRecord: true
    },
    totalOfficialMatches: {
      id: "rec-total-matches",
      key: "total_official_matches",
      title: "Liczba oficjalnych meczów",
      value: 0,
      formattedValue: "0",
      unit: "meczów",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    totalCaptainAppearances: {
      id: "rec-captain-appearances",
      key: "total_captain_appearances",
      title: "Występy z opaską kapitana",
      value: 0,
      formattedValue: "0",
      unit: "meczów",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    totalCareerGoals: {
      id: "rec-total-goals",
      key: "total_career_goals",
      title: "Łączna liczba goli w karierze",
      value: 0,
      formattedValue: "0",
      unit: "goli",
      recordCategory: "career",
      isAllTimeRecord: true
    }
  };

  const seasons: SeasonComparison = {
    currentSeason: null,
    allSeasons: [],
    allTimeAggregation: {
      totalSeasonsCount: 0,
      totalSportsXp: 0,
      totalMatches: 0,
      totalGoals: 0,
      totalAssists: 0,
      totalTrainings: 0
    }
  };

  return {
    availability,
    playerIdentity,
    overview,
    trainingStats,
    officialMatchStats,
    personalRecords,
    timeline: [],
    achievements: {
      all: [],
      unlockedCount: 0,
      totalCount: 0,
      completionPercent: 0,
      unclaimedRewardsCount: 0
    },
    milestones: [],
    seasons,
    collectionProgress: {
      totalOwned: 0,
      uniqueCards: 0,
      totalCatalogCards: 120,
      completionPercent: 0,
      unopenedPacks: 0,
      specialCardsCount: 0
    }
  };
}
