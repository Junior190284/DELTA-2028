"use client";

import React, { useState } from "react";
import { DeltaElitePlayerExperience } from "@/components/player/DeltaElitePlayerExperience";
import type { CareerViewModel } from "@/types/careerViewModel";

const SYNTHETIC_CAREER_READY: CareerViewModel = {
  availability: {
    status: "ready",
    isReady: true,
    isEmpty: false,
    isRestricted: false,
    isUnavailable: false,
    sourceOfTruth: {
      officialMatches: "delta_matches (verified by referee/coach)",
      trainingSessions: "delta_trainings (verified present by coach)",
      achievements: "delta_achievements (deterministic registry)",
      cards: "delta_cards",
      xp: "delta_sports_xp"
    }
  },
  playerIdentity: {
    playerId: "pl-demo-2018-01",
    displayName: "Kacper Wiśniewski",
    firstName: "Kacper",
    lastName: "Wiśniewski",
    shirtNumber: 9,
    position: "Środkowy Napastnik (U-8)",
    photoUrl: null,
    ageCategory: "Rocznik 2018 (Skrzaty)",
    currentClub: {
      clubId: "club-delta-warszawa",
      clubName: "DELTA WARSZAWA",
      sportDiscipline: "football",
      joinedDate: "2024-09-01"
    },
    sportPassport: {
      isMultiClubReady: true,
      registeredClubsCount: 1,
      totalRegisteredSeasons: 2,
      clubAffiliations: [
        {
          clubId: "club-delta-warszawa",
          clubName: "DELTA WARSZAWA",
          discipline: "football",
          startDate: "2024-09-01",
          endDate: null,
          role: "Zawodnik U-8",
          isCurrent: true
        }
      ]
    }
  },
  overview: {
    playerIdentity: {} as any,
    progression: {
      totalSportsXp: 940,
      playerLevel: 4,
      currentLevelXp: 140,
      xpNeededForNextLevel: 260,
      levelProgressPercent: 35,
      stadiumTierId: "stadium-tier-2",
      stadiumTierName: "Stadion Debiutancki",
      nextStadiumTierName: "Arena Młodego Mistrza",
      xpToNextStadiumTier: 460
    },
    trainingSummary: {} as any,
    officialMatchSummary: {} as any,
    gamingSummary: {
      unopenedPacksCount: 1,
      cardsOwnedCount: 14,
      uniqueCardsCount: 12,
      totalCardsInCatalog: 50,
      collectionCompletionPercent: 24,
      specialCardsCount: 2,
      completedMissionsCount: 5,
      unclaimedAchievementsCount: 1,
      deltaPointsBalance: 250,
      streakCount: 3,
      canDailySpin: true
    }
  },
  trainingStats: {
    verifiedAttendanceCount: 18, // 18 * 40 XP
    rsvpYesCount: 20,            // 20 deklaracji (0 XP za RSVP)
    rsvpNoCount: 1,
    excusedCount: 1,
    totalScheduled: 20,
    attendanceRatePercent: 90,
    attendanceStreak: 6,
    longestAttendanceStreak: 8,
    firstTrainingDate: "2024-09-03",
    lastTrainingDate: "2026-11-25"
  },
  officialMatchStats: {
    playedMatchesCount: 3,       // 3 * 60 XP
    starterMatchesCount: 3,
    substituteMatchesCount: 0,
    captainMatchesCount: 1,
    goals: 4,
    assists: 2,
    hatTricksCount: 1,
    braceCount: 0,
    cleanSheetsGoalkeeper: 0,
    firstMatchDate: "2024-10-12",
    lastMatchDate: "2026-11-15"
  },
  personalRecords: {
    mostGoalsSingleMatch: {
      id: "rec-goals-1",
      key: "most_goals",
      title: "Najwięcej goli w meczu",
      value: 3,
      formattedValue: "3 gole (Hat-trick)",
      recordCategory: "official_match",
      opponentOrContext: "vs SEMP Warszawa",
      isAllTimeRecord: true
    },
    mostAssistsSingleMatch: {
      id: "rec-assists-1",
      key: "most_assists",
      title: "Najwięcej asyst w meczu",
      value: 2,
      formattedValue: "2 asysty",
      recordCategory: "official_match",
      opponentOrContext: "vs Ursus Warszawa",
      isAllTimeRecord: true
    },
    longestAttendanceStreak: {
      id: "rec-streak-1",
      key: "longest_streak",
      title: "Rekordowa seria treningowa",
      value: 8,
      formattedValue: "8 treningów z rzędu",
      recordCategory: "training",
      isAllTimeRecord: true
    },
    totalVerifiedTrainings: {
      id: "rec-trainings-1",
      key: "total_trainings",
      title: "Zaliczone treningi",
      value: 18,
      formattedValue: "18 jednostek",
      recordCategory: "training",
      isAllTimeRecord: true
    },
    totalOfficialMatches: {
      id: "rec-matches-1",
      key: "total_matches",
      title: "Rozegrane oficjalne mecze",
      value: 3,
      formattedValue: "3 spotkania",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    totalCaptainAppearances: {
      id: "rec-captain-1",
      key: "total_captain",
      title: "Występy z opaską",
      value: 1,
      formattedValue: "1 mecz",
      recordCategory: "official_match",
      isAllTimeRecord: true
    },
    totalCareerGoals: {
      id: "rec-total-goals-1",
      key: "total_goals",
      title: "Bramki w barwach DELTY",
      value: 4,
      formattedValue: "4 bramki",
      recordCategory: "career",
      isAllTimeRecord: true
    }
  },
  timeline: [
    {
      id: "evt-match-1",
      date: "2026-11-15",
      timestamp: 1763200000000,
      category: "official_match",
      title: "Oficjalny Mecz Ligowy MZPN",
      subtitle: "DELTA Warszawa 4 : 2 SEMP Warszawa (3 gole)",
      source: "official_match",
      sourceId: "match-01",
      xpEarned: 60,
      iconName: "Shield"
    },
    {
      id: "evt-tr-1",
      date: "2026-11-12",
      timestamp: 1762900000000,
      category: "training_session",
      title: "Trening Taktyczny & Gra Wewnętrzna",
      subtitle: "Obecność zweryfikowana przez trenera (+40 XP)",
      source: "training_attendance",
      sourceId: "tr-01",
      xpEarned: 40,
      iconName: "Activity"
    },
    {
      id: "evt-milestone-1",
      date: "2024-09-01",
      timestamp: 1725148800000,
      category: "career_milestone",
      title: "Początek Drogi w DELTA Warszawa",
      subtitle: "Rejestracja w akademii, rocznik 2018",
      source: "club_milestone",
      sourceId: "milestone-join",
      xpEarned: 50,
      iconName: "Trophy"
    }
  ],
  achievements: {
    all: [
      {
        id: "ach-first-goal",
        code: "FIRST_GOAL",
        name: "Pierwsza Siatka",
        description: "Zdobądź pierwszą bramkę w oficjalnym meczu DELTY",
        group: "goals",
        rarity: "gold",
        currentValue: 4,
        targetValue: 1,
        progressPercent: 100,
        status: "UNLOCKED",
        isUnlocked: true,
        unlockedAt: "2024-10-12",
        iconName: "Trophy",
        rewardDp: 50,
        isClaimed: true
      },
      {
        id: "ach-streak-5",
        code: "STREAK_5",
        name: "Żelazna Dyscyplina",
        description: "Ukończ 5 zweryfikowanych treningów z rzędu bez opuszczenia",
        group: "attendance",
        rarity: "rare",
        currentValue: 6,
        targetValue: 5,
        progressPercent: 100,
        status: "UNLOCKED",
        isUnlocked: true,
        unlockedAt: "2026-11-10",
        iconName: "Flame",
        rewardDp: 40,
        isClaimed: false
      },
      {
        id: "ach-captain-first",
        code: "CAPTAIN_DEBUT",
        name: "Lider Na Murawie",
        description: "Wyprowadź drużynę na boisko z opaską kapitana",
        group: "team",
        rarity: "matchday",
        currentValue: 1,
        targetValue: 1,
        progressPercent: 100,
        status: "UNLOCKED",
        isUnlocked: true,
        unlockedAt: "2026-11-15",
        iconName: "Shield",
        rewardDp: 60,
        isClaimed: true
      },
      {
        id: "ach-matches-10",
        code: "MATCHES_10",
        name: "Doświadczony Bojownik",
        description: "Rozegraj 10 oficjalnych meczów ligowych lub pucharowych",
        group: "matches",
        rarity: "rare",
        currentValue: 3,
        targetValue: 10,
        progressPercent: 30,
        status: "IN_PROGRESS",
        isUnlocked: false,
        unlockedAt: null,
        iconName: "Layers",
        rewardDp: 75,
        isClaimed: false
      }
    ],
    unlockedCount: 3,
    totalCount: 4,
    completionPercent: 75,
    unclaimedRewardsCount: 1
  },
  milestones: [
    {
      id: "ms-1",
      category: "tenure",
      title: "Pierwszy Krok",
      description: "Dołączenie do akademii DELTA",
      achieved: true,
      achievedDate: "2024-09-01",
      threshold: 1,
      currentValue: 1,
      iconName: "Trophy"
    }
  ],
  seasons: {
    currentSeason: null,
    allSeasons: [],
    allTimeAggregation: {
      totalSeasonsCount: 2,
      totalSportsXp: 940,
      totalMatches: 3,
      totalGoals: 4,
      totalAssists: 2,
      totalTrainings: 18
    }
  },
  collectionProgress: {
    totalOwned: 14,
    uniqueCards: 12,
    totalCatalogCards: 50,
    completionPercent: 24,
    unopenedPacks: 1,
    specialCardsCount: 2
  }
};

const SYNTHETIC_CAREER_RESTRICTED: CareerViewModel = {
  ...SYNTHETIC_CAREER_READY,
  availability: {
    ...SYNTHETIC_CAREER_READY.availability,
    status: "restricted",
    isReady: false,
    isRestricted: true,
    restrictedReason: "Wgląd do profilu sportowego dziecka przysługuje wyłącznie powiązanemu rodzicowi lub certyfikowanemu trenerowi."
  }
};

const SYNTHETIC_CAREER_EMPTY: CareerViewModel = {
  ...SYNTHETIC_CAREER_READY,
  availability: {
    ...SYNTHETIC_CAREER_READY.availability,
    status: "empty",
    isReady: false,
    isEmpty: true
  }
};

export default function PreviewPlayerExperiencePage() {
  const [selectedState, setSelectedState] = useState<"ready" | "restricted" | "empty">("ready");
  const [userRole, setUserRole] = useState<"parent" | "coach" | "player">("parent");

  const careerData = 
    selectedState === "restricted" 
      ? SYNTHETIC_CAREER_RESTRICTED 
      : selectedState === "empty" 
      ? SYNTHETIC_CAREER_EMPTY 
      : SYNTHETIC_CAREER_READY;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#070c18", color: "#ffffff", padding: "16px 0" }}>
      {/* Pasek kontrolny DEV / QA Preview */}
      <div 
        style={{
          maxWidth: "1320px",
          margin: "0 auto 16px",
          padding: "12px 16px",
          background: "#0f172a",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f59e0b" }}>DELTA ELITE 5.0 (P5 PREVIEW):</span>
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Stany symulowane:</span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setSelectedState("ready")}
            style={{
              padding: "10px 14px",
              minHeight: "44px",
              minWidth: "44px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: selectedState === "ready" ? "#f59e0b" : "#1e293b",
              color: selectedState === "ready" ? "#000000" : "#ffffff",
              border: "none",
              cursor: "pointer"
            }}
          >
            Pełny Profil (Ready)
          </button>
          <button
            type="button"
            onClick={() => setSelectedState("restricted")}
            style={{
              padding: "10px 14px",
              minHeight: "44px",
              minWidth: "44px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: selectedState === "restricted" ? "#ef4444" : "#1e293b",
              color: "#ffffff",
              border: "none",
              cursor: "pointer"
            }}
          >
            Brak Uprawnień (Restricted)
          </button>
          <button
            type="button"
            onClick={() => setSelectedState("empty")}
            style={{
              padding: "10px 14px",
              minHeight: "44px",
              minWidth: "44px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: selectedState === "empty" ? "#3b82f6" : "#1e293b",
              color: "#ffffff",
              border: "none",
              cursor: "pointer"
            }}
          >
            Nowy Profil (Empty)
          </button>
        </div>
      </div>

      <DeltaElitePlayerExperience
        career={careerData}
        userRole={userRole}
      />
    </div>
  );
}
