"use client";

import React, { useState } from "react";
import { DeltaEliteFantasyExperience, type FantasySquadPlayer, type FantasyLeagueTeam } from "@/components/fantasy/DeltaEliteFantasyExperience";

const DEMO_STARTING_PLAYERS: FantasySquadPlayer[] = [
  { id: "fp-1", name: "Kacper Wiśniewski", club: "DELTA", rating: 89, formPoints: 9.2, gameweekPoints: 12, isCaptain: true, isViceCaptain: false },
  { id: "fp-2", name: "Ryszard Rybacki", club: "DELTA", rating: 92, formPoints: 9.5, gameweekPoints: 8, isCaptain: false, isViceCaptain: true },
  { id: "fp-3", name: "Adam Kowalski", club: "DELTA", rating: 84, formPoints: 7.8, gameweekPoints: 6, isCaptain: false, isViceCaptain: false },
  { id: "fp-4", name: "Michał Nowak", club: "DELTA", rating: 82, formPoints: 7.5, gameweekPoints: 5, isCaptain: false, isViceCaptain: false },
  { id: "fp-5", name: "Piotr Zieliński", club: "DELTA", rating: 81, formPoints: 8.0, gameweekPoints: 7, isCaptain: false, isViceCaptain: false },
  { id: "fp-6", name: "Jan Wiśniewski", club: "DELTA", rating: 80, formPoints: 6.9, gameweekPoints: 4, isCaptain: false, isViceCaptain: false }
];

const DEMO_BENCH_PLAYERS: FantasySquadPlayer[] = [
  { id: "fp-7", name: "Tomasz Lewandowski", club: "DELTA", rating: 78, formPoints: 6.2, gameweekPoints: 5, isCaptain: false, isViceCaptain: false },
  { id: "fp-8", name: "Oskar Mazur", club: "DELTA", rating: 77, formPoints: 5.9, gameweekPoints: 3, isCaptain: false, isViceCaptain: false }
];

const DEMO_STANDINGS: FantasyLeagueTeam[] = [
  { rank: 1, managerName: "Trener Tomasz", teamName: "DELTA Młode Wilki 2018", gameweekPoints: 54, totalPoints: 396 },
  { rank: 2, managerName: "Rodzic Michał", teamName: "Orły Mokotów", gameweekPoints: 48, totalPoints: 382 },
  { rank: 3, managerName: "Kamil Pro", teamName: "DELTA Błyskawica", gameweekPoints: 52, totalPoints: 375 },
  { rank: 4, managerName: "Piotr Fan", teamName: "Czerwone Diabły 2018", gameweekPoints: 41, totalPoints: 350 }
];

export default function PreviewFantasyExperiencePage() {
  const [starting, setStarting] = useState<FantasySquadPlayer[]>(DEMO_STARTING_PLAYERS);
  const [bench, setBench] = useState<FantasySquadPlayer[]>(DEMO_BENCH_PLAYERS);
  const [isLocked, setIsLocked] = useState(false);

  const handleSetCaptain = (playerId: string) => {
    setStarting(prev => prev.map(p => ({
      ...p,
      isCaptain: p.id === playerId
    })));
  };

  const handleSwap = (startingId: string, benchId: string) => {
    const sIdx = starting.findIndex(p => p.id === startingId);
    const bIdx = bench.findIndex(p => p.id === benchId);

    if (sIdx !== -1 && bIdx !== -1) {
      const newStarting = [...starting];
      const newBench = [...bench];

      const temp = newStarting[sIdx];
      newStarting[sIdx] = { ...newBench[bIdx], isCaptain: temp.isCaptain, isViceCaptain: temp.isViceCaptain };
      newBench[bIdx] = { ...temp, isCaptain: false, isViceCaptain: false };

      setStarting(newStarting);
      setBench(newBench);
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#070c18", color: "#ffffff", padding: "16px 0" }}>
      {/* Dev Control Bar */}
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
          <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f59e0b" }}>DELTA ELITE 5.0 (P7 FANTASY PREVIEW):</span>
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Kadra 8 graczy (6 podstawa + 2 ławka)</span>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setIsLocked(prev => !prev)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              fontSize: "0.8rem",
              fontWeight: 600,
              background: isLocked ? "#ef4444" : "#1e293b",
              color: "#ffffff",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              cursor: "pointer"
            }}
          >
            {isLocked ? "Skład Zablokowany (Kliknij aby odblokować)" : "Skład Otwarty (Kliknij aby zablokować)"}
          </button>
        </div>
      </div>

      <DeltaEliteFantasyExperience
        startingPlayers={starting}
        benchPlayers={bench}
        leagueStandings={DEMO_STANDINGS}
        isLocked={isLocked}
        onSetCaptain={handleSetCaptain}
        onSwapPlayer={handleSwap}
      />
    </div>
  );
}
