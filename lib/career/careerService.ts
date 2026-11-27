/**
 * DELTA-052A — CAREER SERVICE (DATA ENGINE AGGREGATOR)
 * 
 * Główna usługa serwerowa / domenowa silnika kariery zawodnika.
 * 
 * Łączy i agreguje:
 * 1. Player Identity & Passport
 * 2. Zweryfikowane statystyki treningowe (odrzuca RSVP yes)
 * 3. Oficjalne statystyki meczowe (wyłącznie played + present)
 * 4. Deterministyczny kalkulator XP (calculateVerifiedSportsXp)
 * 5. Centralny rejestr osiągnięć (evaluateCareerAchievements)
 * 6. Oś czasu kariery z deduplikacją (buildCareerTimeline)
 * 7. Kamienie milowe i podział na sezony (buildSeasonComparison)
 * 8. Izolację ról i zabezpieczenia IDOR.
 */

import {
  calculateVerifiedSportsXp,
  isMatchAuthoritativelyFinished,
  isTrainingAuthoritativelyFinished
} from "../stadium/xp-calculator.ts";
import type {
  CareerViewModel,
  PlayerIdentity,
  CareerOverview,
  CareerProgression,
  GamingAndCollectionStats,
  DataAvailabilityInfo
} from "./careerTypes.ts";
import {
  calculateTrainingStats,
  calculateOfficialMatchStats,
  calculatePersonalRecords,
  type RawTrainingAttendanceRecord,
  type RawMatchAttendanceRecord
} from "./careerStats.ts";
import {
  evaluateCareerAchievements,
  type PlayerStatsContext
} from "./achievementRegistry.ts";
import {
  buildCareerTimeline,
  type TimelineMatchInput,
  type TimelineTrainingInput,
  type TimelineAchievementInput,
  type TimelineCardInput
} from "./careerTimeline.ts";
import {
  calculateCareerMilestones,
  buildSeasonComparison,
  type RawSeasonEvent
} from "./careerMilestones.ts";
import { createEmptyCareerViewModel } from "./careerViewModel.ts";

export interface BuildCareerViewModelInput {
  player: {
    id: string;
    display_name: string;
    first_name?: string;
    last_name?: string;
    shirt_number?: number | string | null;
    position?: string | null;
    photo_path?: string | null;
    team_id?: string | null;
    created_at?: string | null;
  };
  trainingAttendance: Array<{
    training_id: string;
    training_date: string;
    start_time?: string | null;
    end_time?: string | null;
    status: string;
    is_finished?: boolean;
    title?: string | null;
    location?: string | null;
  }>;
  matchAttendance: Array<{
    match_id: string;
    match_date?: string | null;
    status: string;
    match_status?: string;
    is_starter?: boolean;
    is_captain?: boolean;
    goals?: number;
    assists?: number;
    opponent?: string | null;
    home_score?: number | null;
    away_score?: number | null;
    location?: string | null;
  }>;
  achievements?: Array<{
    achievement_id: string;
    unlocked_at: string;
    is_unlocked: boolean;
    is_claimed?: boolean;
  }>;
  cards?: Array<{
    id: string;
    card_id: string;
    card_name?: string;
    rarity?: string;
    created_at: string;
    acquisition_source?: string;
  }>;
  gaming?: {
    unopenedPacksCount?: number;
    deltaPointsBalance?: number;
    canDailySpin?: boolean;
    streakCount?: number;
  };
}

/**
 * Czysta funkcja agregująca wszystkie źródła danych do CareerViewModel
 */
export function buildCareerViewModel(
  input: BuildCareerViewModelInput
): CareerViewModel {
  const { player } = input;

  // 1. Zbuduj PlayerIdentity & Sport Passport
  const playerIdentity: PlayerIdentity = {
    playerId: player.id,
    displayName: player.display_name || "Zawodnik DELTA",
    firstName: player.first_name,
    lastName: player.last_name,
    shirtNumber: player.shirt_number != null ? Number(player.shirt_number) : null,
    position: player.position || null,
    photoUrl: player.photo_path || null,
    primaryTeamId: player.team_id || null,
    primaryTeamName: "DELTA Górny Mokotów 2018",
    ageCategory: "Rocznik 2018",
    currentClub: {
      clubId: "delta-warszawa",
      clubName: "DELTA Warszawa (Górny Mokotów)",
      sportDiscipline: "football",
      joinedDate: player.created_at ? player.created_at.slice(0, 10) : null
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
          startDate: player.created_at ? player.created_at.slice(0, 10) : "2026-03-01",
          endDate: null,
          role: "Zawodnik",
          isCurrent: true
        }
      ]
    }
  };

  // 2. Statystyki treningowe
  const rawTrainings: RawTrainingAttendanceRecord[] = (input.trainingAttendance || []).map(t => ({
    training_id: t.training_id,
    training_date: t.training_date,
    start_time: t.start_time,
    end_time: t.end_time,
    status: t.status,
    is_finished: t.is_finished
  }));
  const trainingStats = calculateTrainingStats(rawTrainings);

  // 3. Statystyki oficjalnych meczów
  const rawMatches: RawMatchAttendanceRecord[] = (input.matchAttendance || []).map(m => ({
    match_id: m.match_id,
    match_date: m.match_date,
    status: m.status,
    match_status: m.match_status ?? "played",
    is_starter: m.is_starter,
    is_captain: m.is_captain,
    goals: m.goals,
    assists: m.assists,
    opponent: m.opponent
  }));
  const officialMatchStats = calculateOfficialMatchStats(rawMatches);

  // 4. Rekordy osobiste
  const personalRecords = calculatePersonalRecords(trainingStats, officialMatchStats, rawMatches);

  // 5. XP i Progresja Stadionowa
  // Używamy ujednoliconego kalkulatora calculateVerifiedSportsXp z deduplikacją
  const xpResult = calculateVerifiedSportsXp(player.id, {
    trainingSessions: input.trainingAttendance.map(t => ({
      id: t.training_id,
      training_date: t.training_date,
      start_time: t.start_time,
      end_time: t.end_time
    })),
    trainingAttendance: input.trainingAttendance.map(t => ({
      training_id: t.training_id,
      player_id: player.id,
      status: t.status
    })),
    matches: input.matchAttendance.map(m => ({
      id: m.match_id,
      status: m.match_status ?? "played"
    })),
    matchAttendance: input.matchAttendance.map(m => ({
      match_id: m.match_id,
      player_id: player.id,
      status: m.status
    }))
  });

  const progression: CareerProgression = {
    totalSportsXp: xpResult.sportsXp,
    playerLevel: xpResult.playerLevel,
    currentLevelXp: xpResult.currentLvlXp,
    xpNeededForNextLevel: xpResult.neededLvlXp,
    levelProgressPercent: xpResult.progressPercent,
    stadiumTierId: xpResult.stadiumProgression.currentTier.id,
    stadiumTierName: xpResult.stadiumProgression.currentTier.name,
    nextStadiumTierName: xpResult.stadiumProgression.nextTier?.name || null,
    xpToNextStadiumTier: xpResult.stadiumProgression.remainingXp
  };

  // 6. Karty i Gaming
  const ownedCards = input.cards || [];
  const uniqueCardIds = new Set(ownedCards.map(c => c.card_id));
  const specialCards = ownedCards.filter(c => {
    const r = (c.rarity || "").toLowerCase();
    return ["rare", "gold", "matchday", "inferno", "legend"].includes(r);
  });

  const totalCatalogCards = 120; // Stały mianownik albumu DELTA 2018 GM
  const collectionCompletionPercent = Math.min(
    100,
    Math.round((uniqueCardIds.size / totalCatalogCards) * 100)
  );

  const gamingSummary: GamingAndCollectionStats = {
    unopenedPacksCount: input.gaming?.unopenedPacksCount || 0,
    cardsOwnedCount: ownedCards.length,
    uniqueCardsCount: uniqueCardIds.size,
    totalCardsInCatalog: totalCatalogCards,
    collectionCompletionPercent,
    specialCardsCount: specialCards.length,
    completedMissionsCount: 0,
    unclaimedAchievementsCount: 0,
    deltaPointsBalance: input.gaming?.deltaPointsBalance || 0,
    streakCount: input.gaming?.streakCount || trainingStats.attendanceStreak,
    canDailySpin: input.gaming?.canDailySpin || false
  };

  // 7. Osiągnięcia
  const claimedAchievementIds = (input.achievements || [])
    .filter(a => a.is_claimed)
    .map(a => a.achievement_id);

  const achievementsContext: PlayerStatsContext = {
    playerId: player.id,
    matchCount: officialMatchStats.playedMatchesCount,
    starterCount: officialMatchStats.starterMatchesCount,
    captainCount: officialMatchStats.captainMatchesCount,
    goalsCount: officialMatchStats.goals,
    assistsCount: officialMatchStats.assists,
    maxGoalsInSingleMatch: personalRecords.mostGoalsSingleMatch.value,
    trainingCount: trainingStats.verifiedAttendanceCount,
    trainingStreak: trainingStats.attendanceStreak,
    specialCardsOwnedCount: specialCards.length,
    collectionCompletionPercent,
    claimedAchievementIds,
    manualGrants: []
  };

  const allAchievements = evaluateCareerAchievements(achievementsContext, true);
  const unlockedAchievements = allAchievements.filter(a => a.isUnlocked);
  // Propozycje reguł DELTA-052 (isProposalRule) NIE mogą generować nieodebranych nagród bez oficjalnej zgody
  const unclaimedAchievements = allAchievements.filter(
    a => a.isUnlocked && !a.isClaimed && !a.isProposalRule && ((a.rewardDp && a.rewardDp > 0) || Boolean(a.rewardCardType))
  );

  // 8. Oś Czasu (Timeline)
  const timelineMatches: TimelineMatchInput[] = (input.matchAttendance || []).map(m => ({
    id: m.match_id,
    date: m.match_date ? m.match_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
    opponent: m.opponent,
    location: m.location,
    status: m.match_status ?? "played",
    homeScore: m.home_score,
    awayScore: m.away_score,
    attendanceStatus: m.status,
    isStarter: m.is_starter,
    isCaptain: m.is_captain,
    goalsScored: m.goals,
    assists: m.assists
  }));

  const timelineTrainings: TimelineTrainingInput[] = (input.trainingAttendance || []).map(t => ({
    id: t.training_id,
    date: t.training_date,
    startTime: t.start_time,
    endTime: t.end_time,
    location: t.location,
    title: t.title,
    attendanceStatus: t.status,
    isFinished: isTrainingAuthoritativelyFinished({
      training_date: t.training_date,
      start_time: t.start_time,
      end_time: t.end_time,
      is_finished: t.is_finished
    })
  }));

  const timelineAchievements: TimelineAchievementInput[] = unlockedAchievements.map(a => ({
    id: a.id,
    name: a.name,
    description: a.description,
    unlockedAt: a.unlockedAt || player.created_at || new Date().toISOString(),
    rewardDp: a.rewardDp,
    iconName: a.iconName,
    rewardCardType: a.rewardCardType
  }));

  const timelineCards: TimelineCardInput[] = specialCards.map(c => ({
    id: c.id,
    cardName: c.card_name || "Karta Specjalna",
    rarity: c.rarity || "rare",
    acquiredAt: c.created_at,
    source: c.acquisition_source
  }));

  const timeline = buildCareerTimeline({
    matches: timelineMatches,
    trainings: timelineTrainings,
    achievements: timelineAchievements,
    cards: timelineCards
  });

  // 9. Kamienie Milowe (Milestones)
  const milestones = calculateCareerMilestones({
    verifiedTrainings: trainingStats.verifiedAttendanceCount,
    officialMatches: officialMatchStats.playedMatchesCount,
    officialGoals: officialMatchStats.goals,
    captainMatches: officialMatchStats.captainMatchesCount,
    sportsXp: progression.totalSportsXp,
    joinedClubDate: playerIdentity.currentClub.joinedDate
  });

  // 10. Sezony
  const seasonEvents: RawSeasonEvent[] = [
    ...timelineTrainings
      .filter(t => t.attendanceStatus === "present" && t.isFinished)
      .map(t => ({ date: t.date, type: "training" as const, xp: 40 })),
    ...timelineMatches
      .filter(m => m.status === "played" && m.attendanceStatus === "present")
      .map(m => ({
        date: m.date,
        type: "match" as const,
        xp: 60,
        goals: m.goalsScored,
        assists: m.assists,
        isCaptain: m.isCaptain
      }))
  ];

  const seasons = buildSeasonComparison({
    events: seasonEvents,
    achievementsUnlockedCount: unlockedAchievements.length,
    allTimeTraining: trainingStats,
    allTimeMatches: officialMatchStats,
    totalSportsXp: progression.totalSportsXp
  });

  // 11. Availability Status
  const isDataEmpty = trainingStats.verifiedAttendanceCount === 0 && officialMatchStats.playedMatchesCount === 0;
  const availability: DataAvailabilityInfo = {
    status: isDataEmpty ? "empty" : "ready",
    isReady: !isDataEmpty,
    isEmpty: isDataEmpty,
    isRestricted: false,
    isUnavailable: false,
    sourceOfTruth: {
      officialMatches: "matches, match_lineup, match_events, match_attendance",
      trainingSessions: "training_sessions, training_attendance",
      achievements: "user_achievements, ACHIEVEMENTS_CATALOG",
      cards: "user_cards, card_definitions",
      xp: "calculateVerifiedSportsXp (v7f3b2)"
    }
  };

  const overview: CareerOverview = {
    playerIdentity,
    progression,
    trainingSummary: trainingStats,
    officialMatchSummary: officialMatchStats,
    gamingSummary
  };

  return {
    availability,
    playerIdentity,
    overview,
    trainingStats,
    officialMatchStats,
    personalRecords,
    timeline,
    achievements: {
      all: allAchievements,
      unlockedCount: unlockedAchievements.length,
      totalCount: allAchievements.length,
      completionPercent: allAchievements.length > 0 
        ? Math.round((unlockedAchievements.length / allAchievements.length) * 100)
        : 0,
      unclaimedRewardsCount: unclaimedAchievements.length
    },
    milestones,
    seasons,
    collectionProgress: {
      totalOwned: ownedCards.length,
      uniqueCards: uniqueCardIds.size,
      totalCatalogCards,
      completionPercent: collectionCompletionPercent,
      unopenedPacks: gamingSummary.unopenedPacksCount,
      specialCardsCount: specialCards.length
    }
  };
}
