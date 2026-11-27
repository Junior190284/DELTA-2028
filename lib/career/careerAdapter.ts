/**
 * DELTA ELITE 5.0 — CENTRAL CAREER DATA ADAPTER (DELTA-052/P10.2)
 * 
 * Centralny most łączący autorytatywny silnik kariery zawodnika (lib/career/)
 * z komponentami ELITE 5.0 (DeltaEliteDashboard, DeltaElitePlayerExperience).
 * 
 * Zasady:
 * 1. Zero duplikacji kalkulatorów XP, poziomów, rekordów i osiągnięć.
 * 2. Obsługa 6 stanów: ready, loading, empty, restricted, unavailable, error.
 * 3. 100% ochrona reguł biznesowych: RSVP = 0 XP; obecność trenera = autorytatywne XP.
 */

import type {
  CareerViewModel,
  CareerDataStatus,
  CareerMilestoneItem,
  CareerAchievementItem,
  CareerPersonalRecords
} from "./careerTypes.ts";
import { createEmptyCareerViewModel } from "./careerViewModel.ts";

export interface DashboardCareerSummary {
  status: CareerDataStatus;
  isReady: boolean;
  isEmpty: boolean;
  isRestricted: boolean;
  isUnavailable: boolean;
  errorMessage?: string;
  restrictedReason?: string;
  
  // Identity
  playerId: string;
  displayName: string;
  shirtNumber: number | null;
  position: string | null;
  photoUrl: string | null;
  
  // Sports XP & Level (from authoritative Career Engine)
  sportsXp: number;
  currentLevel: number;
  levelTitle: string;
  nextLevelTarget: number;
  levelProgressPercent: number;
  
  // Activity metrics
  verifiedMatchesCount: number;
  verifiedTrainingsCount: number;
  attendanceRatePercent: number;
  attendanceStreak: number;
  
  // Next goal & Achievements
  nextMilestone: CareerMilestoneItem | null;
  recentAchievements: CareerAchievementItem[];
  unclaimedRewardsCount: number;
  
  // Personal Records
  personalRecords: CareerPersonalRecords;
}

/**
 * Przekształca surowy CareerViewModel w zoptymalizowane podsumowanie dla Dashboardu ELITE 5.0
 */
export function getDashboardCareerSummary(vm?: CareerViewModel | null): DashboardCareerSummary {
  if (!vm || !vm.availability) {
    const empty = createEmptyCareerViewModel("empty");
    return getDashboardCareerSummary(empty);
  }

  const { availability, playerIdentity, overview, trainingStats, officialMatchStats, milestones, achievements, personalRecords } = vm;
  const progression = overview?.progression;

  const nextMilestone = milestones?.find(m => !m.achieved) || null;
  const recentAchievements = achievements?.all?.filter(a => a.isUnlocked).slice(0, 3) || [];

  return {
    status: availability.status,
    isReady: availability.isReady,
    isEmpty: availability.isEmpty,
    isRestricted: availability.isRestricted,
    isUnavailable: availability.isUnavailable,
    errorMessage: availability.errorMessage,
    restrictedReason: availability.restrictedReason,

    playerId: playerIdentity?.playerId || "",
    displayName: playerIdentity?.displayName || "Zawodnik DELTA",
    shirtNumber: playerIdentity?.shirtNumber ?? null,
    position: playerIdentity?.position ?? null,
    photoUrl: playerIdentity?.photoUrl ?? null,

    sportsXp: progression?.totalSportsXp ?? 0,
    currentLevel: progression?.playerLevel ?? 1,
    levelTitle: progression?.stadiumTierName ?? "Street Pitch",
    nextLevelTarget: (progression?.currentLevelXp ?? 0) + (progression?.xpNeededForNextLevel ?? 100),
    levelProgressPercent: progression?.levelProgressPercent ?? 0,

    verifiedMatchesCount: officialMatchStats?.playedMatchesCount ?? 0,
    verifiedTrainingsCount: trainingStats?.verifiedAttendanceCount ?? 0,
    attendanceRatePercent: trainingStats?.attendanceRatePercent ?? 0,
    attendanceStreak: trainingStats?.attendanceStreak ?? 0,

    nextMilestone,
    recentAchievements,
    unclaimedRewardsCount: achievements?.unclaimedRewardsCount ?? 0,

    personalRecords
  };
}

/**
 * Bezpieczny klient pobierający CareerViewModel z endpointu /api/career
 */
export async function fetchCareerViewModel(playerId?: string): Promise<CareerViewModel> {
  try {
    const url = playerId ? `/api/career?playerId=${encodeURIComponent(playerId)}` : "/api/career";
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return createEmptyCareerViewModel("restricted", {
          playerId,
          restrictedReason: res.status === 401 ? "Wymagane logowanie." : "Brak uprawnień do tego profilu."
        });
      }
      if (res.status === 404) {
        return createEmptyCareerViewModel("unavailable", {
          playerId,
          errorMessage: "Nie znaleziono profilu zawodnika."
        });
      }
      return createEmptyCareerViewModel("error", {
        playerId,
        errorMessage: `Błąd serwera (${res.status}).`
      });
    }

    const json = await res.json();
    return json as CareerViewModel;
  } catch (err: any) {
    return createEmptyCareerViewModel("error", {
      playerId,
      errorMessage: err?.message || "Błąd połączenia z Career Engine."
    });
  }
}
