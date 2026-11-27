"use client";

import React, { useState } from "react";
import { DeltaEliteTrainingExperience } from "@/components/training/DeltaEliteTrainingExperience";
import type {
  TrainingSession,
  TrainingAttendance,
  Player,
  TrainingGame,
  TrainingPlayerStat
} from "@/components/training/DeltaTrainingCenter20";
import type { TrainingGamePlayer } from "@/components/training/DeltaEliteTrainingExperience";

const DEMO_SESSIONS: TrainingSession[] = [
  {
    id: "tr-demo-1",
    training_date: new Date().toISOString().slice(0, 10),
    start_time: "17:30",
    end_time: "19:00",
    location: "Boisko OSiR Mokotów, ul. Jeziorna 2",
    title: "Trening Motoryczny i Gra Kontrolna",
    notes: "Prosimy o punktualność. Zabieramy ochraniacze i bidon.",
    created_at: "2026-11-27T10:00:00Z"
  },
  {
    id: "tr-demo-2",
    training_date: "2026-12-02",
    start_time: "17:00",
    end_time: "18:30",
    location: "Hala Sportowa Mokotów",
    title: "Technika Użytkowa i Koordynacja",
    notes: null,
    created_at: "2026-11-27T10:00:00Z"
  }
];

const DEMO_PLAYERS: Player[] = [
  { id: "p-1", display_name: "Jan Kowalski", shirt_number: "10", position: "Napastnik", photo_path: null, active: true },
  { id: "p-2", display_name: "Michał Nowak", shirt_number: "7", position: "Pomocnik", photo_path: null, active: true },
  { id: "p-3", display_name: "Adam Wiśniewski", shirt_number: "1", position: "Bramkarz", photo_path: null, active: true },
  { id: "p-4", display_name: "Piotr Zieliński", shirt_number: "4", position: "Obrońca", photo_path: null, active: true },
  { id: "p-5", display_name: "Kacper Lewandowski", shirt_number: "9", position: "Napastnik", photo_path: null, active: true },
  { id: "p-6", display_name: "Tymon Wójcik", shirt_number: "8", position: "Pomocnik", photo_path: null, active: true }
];

const DEMO_ATTENDANCE: TrainingAttendance[] = [
  { training_id: "tr-demo-1", player_id: "p-1", status: "present" },
  { training_id: "tr-demo-2", player_id: "p-1", status: "yes" }
];

const DEMO_GAMES: TrainingGame[] = [
  {
    id: "game-demo-1",
    training_id: "tr-demo-1",
    team_a_name: "Czerwoni DELTA",
    team_b_name: "Niebiescy DELTA",
    team_a_score: 5,
    team_b_score: 4
  }
];

const DEMO_GAME_PLAYERS: TrainingGamePlayer[] = [
  { game_id: "game-demo-1", player_id: "p-1", team: "A" },
  { game_id: "game-demo-1", player_id: "p-2", team: "A" },
  { game_id: "game-demo-1", player_id: "p-3", team: "A" },
  { game_id: "game-demo-1", player_id: "p-4", team: "B" },
  { game_id: "game-demo-1", player_id: "p-5", team: "B" },
  { game_id: "game-demo-1", player_id: "p-6", team: "B" }
];

const DEMO_STATS: Record<string, TrainingPlayerStat> = {
  "p-1": {
    sessions: 24,
    attendanceStreak: 6,
    games: 18,
    wins: 12,
    goals: 14,
    assists: 9,
    ga: 23
  }
};

export default function TrainingPreviewPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        <header className="border-b border-slate-800 pb-3 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
              DELTA ELITE 5.0 — PREVIEW
            </span>
            <h1 className="text-xl font-bold mt-0.5">Centrum Treningowe / Training Center Experience</h1>
          </div>
        </header>

        <DeltaEliteTrainingExperience
          trainingSessions={DEMO_SESSIONS}
          trainingAttendance={DEMO_ATTENDANCE}
          players={DEMO_PLAYERS}
          trainingGames={DEMO_GAMES}
          trainingGamePlayers={DEMO_GAME_PLAYERS}
          trainingStats={DEMO_STATS}
          currentUserId="u-parent"
          currentUserRole="parent"
          parentPlayerIds={["p-1"]}
          onSetAttendance={(sessionId, playerId, status) => {
            console.log("Training RSVP update:", { sessionId, playerId, status });
          }}
        />
      </div>
    </div>
  );
}
