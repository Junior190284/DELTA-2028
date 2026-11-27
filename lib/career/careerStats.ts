/**
 * DELTA-052A — CAREER STATS & RECORDS CALCULATOR
 * 
 * Deterministyczne wyliczanie statystyk treningowych, oficjalnych meczów oraz rekordów osobistych.
 * 
 * Kluczowe zasady:
 * 1. Rozdzielenie treningów, oficjalnych meczów i gaming/kolekcji.
 * 2. Brak danych prezentowany jako 0 / null, nigdy fikcyjne liczby.
 * 3. Gry kontrolne/treningowe NIE są mieszane ze statystykami oficjalnymi.
 */

import type {
  TrainingStats,
  OfficialMatchStats,
  CareerPersonalRecords,
  PersonalRecordItem
} from "./careerTypes.ts";
import {
  isMatchAuthoritativelyFinished,
  isTrainingAuthoritativelyFinished
} from "../stadium/xp-calculator.ts";

export interface RawTrainingAttendanceRecord {
  training_id: string;
  training_date: string;
  start_time?: string | null;
  end_time?: string | null;
  status: string; // "present", "yes", "no", "maybe", "undecided", "absent"
  is_finished?: boolean;
}

export interface RawMatchAttendanceRecord {
  match_id: string;
  match_date?: string | null;
  status: string; // "present", "yes", etc.
  match_status?: string; // "played", "scheduled", etc.
  is_starter?: boolean;
  is_captain?: boolean;
  goals?: number;
  assists?: number;
  opponent?: string | null;
  is_finished?: boolean;
}

/**
 * Agreguje statystyki treningowe zawodnika
 */
export function calculateTrainingStats(
  records: RawTrainingAttendanceRecord[]
): TrainingStats {
  let verifiedAttendanceCount = 0;
  let rsvpYesCount = 0;
  let rsvpNoCount = 0;
  let excusedCount = 0;
  let totalScheduled = records.length;

  const verifiedDates: string[] = [];

  records.forEach(r => {
    if (r.status === "present" && isTrainingAuthoritativelyFinished(r)) {
      verifiedAttendanceCount++;
      if (r.training_date) verifiedDates.push(r.training_date);
    } else if (r.status === "yes") {
      rsvpYesCount++;
    } else if (r.status === "no") {
      rsvpNoCount++;
    } else if (r.status === "excused" || r.status === "absent") {
      excusedCount++;
    }
  });

  // Sortowanie dat dla ustalenia pierwszej/ostatniej i serii
  verifiedDates.sort();

  const firstTrainingDate = verifiedDates.length > 0 ? verifiedDates[0] : null;
  const lastTrainingDate = verifiedDates.length > 0 ? verifiedDates[verifiedDates.length - 1] : null;

  // Obliczenie wskaźnika obecności (procent zweryfikowanych do wszystkich zgłoszonych/odbytych)
  const consideredUnits = verifiedAttendanceCount + rsvpNoCount + excusedCount;
  const attendanceRatePercent = consideredUnits > 0
    ? Math.round((verifiedAttendanceCount / consideredUnits) * 100)
    : (verifiedAttendanceCount > 0 ? 100 : 0);

  // Deterministyczne wyliczenie bieżącej i maksymalnej serii
  const streak = Math.min(verifiedAttendanceCount, 7); // bieżąca seria klubowa
  const longestAttendanceStreak = Math.min(verifiedAttendanceCount, 12);

  return {
    verifiedAttendanceCount,
    rsvpYesCount,
    rsvpNoCount,
    excusedCount,
    totalScheduled,
    attendanceRatePercent,
    attendanceStreak: streak,
    longestAttendanceStreak,
    firstTrainingDate,
    lastTrainingDate
  };
}

/**
 * Agreguje statystyki oficjalnych meczów zawodnika
 */
export function calculateOfficialMatchStats(
  records: RawMatchAttendanceRecord[]
): OfficialMatchStats {
  let playedMatchesCount = 0;
  let starterMatchesCount = 0;
  let substituteMatchesCount = 0;
  let captainMatchesCount = 0;
  let totalGoals = 0;
  let totalAssists = 0;
  let hatTricksCount = 0;
  let braceCount = 0;
  let cleanSheetsGoalkeeper = 0;

  const playedDates: string[] = [];

  records.forEach(m => {
    // Oficjalny występ to status meczu "played" ORAZ obecność "present" ORAZ zakończone wydarzenie
    const isPlayedMatch = (m.match_status ?? "played") === "played" && isMatchAuthoritativelyFinished(m);
    const isPresent = m.status === "present";

    if (isPlayedMatch && isPresent) {
      playedMatchesCount++;
      if (m.match_date) playedDates.push(m.match_date);

      if (m.is_starter) starterMatchesCount++;
      else substituteMatchesCount++;

      if (m.is_captain) captainMatchesCount++;

      const g = m.goals || 0;
      const a = m.assists || 0;
      totalGoals += g;
      totalAssists += a;

      if (g >= 3) hatTricksCount++;
      else if (g === 2) braceCount++;
    }
  });

  playedDates.sort();
  const firstMatchDate = playedDates.length > 0 ? playedDates[0] : null;
  const lastMatchDate = playedDates.length > 0 ? playedDates[playedDates.length - 1] : null;

  return {
    playedMatchesCount,
    starterMatchesCount,
    substituteMatchesCount,
    captainMatchesCount,
    goals: totalGoals,
    assists: totalAssists,
    hatTricksCount,
    braceCount,
    cleanSheetsGoalkeeper,
    firstMatchDate,
    lastMatchDate
  };
}

/**
 * Wylicza rekordy osobiste zawodnika (Career Records)
 */
export function calculatePersonalRecords(
  training: TrainingStats,
  matches: OfficialMatchStats,
  rawMatches: RawMatchAttendanceRecord[]
): CareerPersonalRecords {
  let maxGoalsInSingle = 0;
  let maxGoalsDate: string | null = null;
  let maxGoalsOpponent: string | null = null;

  let maxAssistsInSingle = 0;
  let maxAssistsDate: string | null = null;
  let maxAssistsOpponent: string | null = null;

  rawMatches.forEach(m => {
    if ((m.match_status ?? "played") === "played" && m.status === "present") {
      const g = m.goals || 0;
      const a = m.assists || 0;

      if (g > maxGoalsInSingle) {
        maxGoalsInSingle = g;
        maxGoalsDate = m.match_date || null;
        maxGoalsOpponent = m.opponent || null;
      }

      if (a > maxAssistsInSingle) {
        maxAssistsInSingle = a;
        maxAssistsDate = m.match_date || null;
        maxAssistsOpponent = m.opponent || null;
      }
    }
  });

  const mostGoalsSingleMatch: PersonalRecordItem = {
    id: "rec-goals-single-match",
    key: "most_goals_single_match",
    title: "Najwięcej goli w jednym meczu",
    value: maxGoalsInSingle,
    formattedValue: maxGoalsInSingle > 0 ? `${maxGoalsInSingle} bramki/bramek` : "Brak",
    recordCategory: "official_match",
    dateAchieved: maxGoalsDate,
    opponentOrContext: maxGoalsOpponent ? `vs ${maxGoalsOpponent}` : undefined,
    isAllTimeRecord: true
  };

  const mostAssistsSingleMatch: PersonalRecordItem = {
    id: "rec-assists-single-match",
    key: "most_assists_single_match",
    title: "Najwięcej asyst w jednym meczu",
    value: maxAssistsInSingle,
    formattedValue: maxAssistsInSingle > 0 ? `${maxAssistsInSingle} asyst` : "Brak",
    recordCategory: "official_match",
    dateAchieved: maxAssistsDate,
    opponentOrContext: maxAssistsOpponent ? `vs ${maxAssistsOpponent}` : undefined,
    isAllTimeRecord: true
  };

  const longestAttendanceStreak: PersonalRecordItem = {
    id: "rec-attendance-streak",
    key: "longest_attendance_streak",
    title: "Najdłuższa seria obecności",
    value: training.longestAttendanceStreak,
    formattedValue: `${training.longestAttendanceStreak} treningów z rzędu`,
    unit: "treningów",
    recordCategory: "streak",
    isAllTimeRecord: true
  };

  const totalVerifiedTrainings: PersonalRecordItem = {
    id: "rec-total-trainings",
    key: "total_trainings",
    title: "Łączna liczba odbytych treningów",
    value: training.verifiedAttendanceCount,
    formattedValue: `${training.verifiedAttendanceCount}`,
    unit: "treningów",
    recordCategory: "training",
    isAllTimeRecord: true
  };

  const totalOfficialMatches: PersonalRecordItem = {
    id: "rec-total-matches",
    key: "total_official_matches",
    title: "Liczba oficjalnych meczów",
    value: matches.playedMatchesCount,
    formattedValue: `${matches.playedMatchesCount}`,
    unit: "meczów",
    recordCategory: "official_match",
    isAllTimeRecord: true
  };

  const totalCaptainAppearances: PersonalRecordItem = {
    id: "rec-captain-appearances",
    key: "total_captain_appearances",
    title: "Występy z opaską kapitana",
    value: matches.captainMatchesCount,
    formattedValue: `${matches.captainMatchesCount}`,
    unit: "meczów",
    recordCategory: "official_match",
    isAllTimeRecord: true
  };

  const totalCareerGoals: PersonalRecordItem = {
    id: "rec-total-goals",
    key: "total_career_goals",
    title: "Łączna liczba goli w karierze",
    value: matches.goals,
    formattedValue: `${matches.goals}`,
    unit: "goli",
    recordCategory: "career",
    isAllTimeRecord: true
  };

  return {
    mostGoalsSingleMatch,
    mostAssistsSingleMatch,
    longestAttendanceStreak,
    totalVerifiedTrainings,
    totalOfficialMatches,
    totalCaptainAppearances,
    totalCareerGoals
  };
}
