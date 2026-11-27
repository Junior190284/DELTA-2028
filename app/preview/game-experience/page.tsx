"use client";

import React, { useState } from "react";
import { 
  DeltaEliteGameExperience,
  type TyperMatch,
  type BattleFighter,
  type SmartMission,
  type LeaderboardEntry
} from "@/components/game/DeltaEliteGameExperience";

const DEMO_TYPER_MATCHES: TyperMatch[] = [
  {
    id: "match-typer-01",
    homeTeam: "DELTA Warszawa 2018",
    awayTeam: "Legia Warszawa 2018",
    matchDate: "2026-11-29 11:00",
    userHomeScore: 3,
    userAwayScore: 1,
    isLocked: false
  },
  {
    id: "match-typer-02",
    homeTeam: "Polonia Warszawa",
    awayTeam: "DELTA Warszawa 2018",
    matchDate: "2026-12-06 10:30",
    userHomeScore: null,
    userAwayScore: null,
    isLocked: false
  }
];

const DEMO_FIGHTER: BattleFighter = {
  id: "fighter-01",
  name: "Kacper Wiśniewski",
  rating: 89,
  position: "ŚN",
  pace: 88,
  shooting: 90,
  passing: 84,
  dribbling: 87,
  defending: 50,
  physical: 82
};

const DEMO_MISSIONS: SmartMission[] = [
  {
    id: "mis-1",
    title: "Aktywny Typujący",
    description: "Wytypuj dokładny wynik najbliższego meczu ligowego",
    rewardDp: 50,
    progress: 1,
    target: 1,
    isCompleted: true
  },
  {
    id: "mis-2",
    title: "Mistrz Areny 1v1",
    description: "Wygraj 3 pojedynki kart w Arenie Bitewnej",
    rewardDp: 75,
    progress: 2,
    target: 3,
    isCompleted: false
  },
  {
    id: "mis-3",
    title: "Codzienny Fan",
    description: "Utrzymaj 5-dniowy streak w aplikacji",
    rewardDp: 100,
    progress: 4,
    target: 5,
    isCompleted: false
  }
];

const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, displayName: "Tomek_DELTA", points: 1450, badge: "Arcymistrz Typera" },
  { rank: 2, displayName: "Kacper_W", points: 1220, badge: "Snajper Areny" },
  { rank: 3, displayName: "Michal_Coach", points: 980, badge: "Taktyk Klubu" },
  { rank: 4, displayName: "Adam_Parent", points: 840, badge: "Lojalny Kibic" }
];

export default function PreviewGameExperiencePage() {
  const [dp, setDp] = useState(320);
  const [streak, setStreak] = useState(4);
  const [canSpin, setCanSpin] = useState(true);

  const handlePredict = (matchId: string, home: number, away: number) => {
    console.log("Prediction saved:", { matchId, home, away });
  };

  const handleSpin = async () => {
    await new Promise(r => setTimeout(r, 1500));
    setDp(prev => prev + 50);
    setCanSpin(false);
    return { prizeName: "+50 DELTA POINTS", prizeDp: 50 };
  };

  const handleBattle = async (mode: "1v1" | "3v3") => {
    await new Promise(r => setTimeout(r, 1200));
    setDp(prev => prev + 25);
    return { won: true, xpEarned: 25 };
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#070c18", color: "#ffffff", padding: "16px 0" }}>
      {/* Dev Bar */}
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
          <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f87171" }}>DELTA ELITE 5.0 (P7 PREVIEW):</span>
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Fantasy & DELTA GAME INFERNO</span>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setCanSpin(true)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: "#1e293b",
              color: "#f59e0b",
              border: "1px solid rgba(245, 158, 11, 0.3)",
              cursor: "pointer"
            }}
          >
            Reset Spina (Test)
          </button>
        </div>
      </div>

      <DeltaEliteGameExperience
        userDeltaPoints={dp}
        dailyStreak={streak}
        canDailySpin={canSpin}
        typerMatches={DEMO_TYPER_MATCHES}
        playerFighter={DEMO_FIGHTER}
        missions={DEMO_MISSIONS}
        leaderboard={DEMO_LEADERBOARD}
        onPredictScore={handlePredict}
        onSpinWheel={handleSpin}
        onExecuteBattle={handleBattle}
      />
    </div>
  );
}
