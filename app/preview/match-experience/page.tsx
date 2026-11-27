"use client";

import React, { useState } from "react";
import { DeltaEliteMatchExperience } from "@/components/matches/DeltaEliteMatchExperience";
import type { Match, Player, Attendance, Lineup, Event } from "@/components/matches/DeltaEliteMatchExperience";

const DEMO_MATCHES: Match[] = [
  {
    id: "m-demo-1",
    round_no: 8,
    match_date: new Date().toISOString().slice(0, 10),
    match_time: "11:00",
    venue: "Stadion OSiR Mokotów, ul. Wawelska 5",
    home_team: "DELTA Warszawa GM 2018",
    away_team: "Legia Warszawa 2018",
    home_score: 4,
    away_score: 2,
    status: "played"
  },
  {
    id: "m-demo-2",
    round_no: 9,
    match_date: "2026-12-05",
    match_time: "10:30",
    venue: "Boisko Marymont, ul. Potocka 1",
    home_team: "Polonia Warszawa",
    away_team: "DELTA Warszawa GM 2018",
    home_score: null,
    away_score: null,
    status: "scheduled"
  }
];

const DEMO_PLAYERS: Player[] = [
  { id: "p-1", display_name: "Jan Kowalski", shirt_number: "10", position: "Napastnik", photo_path: null, active: true },
  { id: "p-2", display_name: "Michał Nowak", shirt_number: "7", position: "Pomocnik", photo_path: null, active: true },
  { id: "p-3", display_name: "Adam Wiśniewski", shirt_number: "1", position: "Bramkarz", photo_path: null, active: true },
  { id: "p-4", display_name: "Piotr Zieliński", shirt_number: "4", position: "Obrońca", photo_path: null, active: true }
];

const DEMO_ATTENDANCE: Attendance[] = [
  { match_id: "m-demo-1", player_id: "p-1", status: "present" },
  { match_id: "m-demo-2", player_id: "p-1", status: "yes" }
];

const DEMO_LINEUP: Lineup[] = [
  { match_id: "m-demo-1", player_id: "p-1", is_starter: true, is_captain: true },
  { match_id: "m-demo-1", player_id: "p-2", is_starter: true, is_captain: false },
  { match_id: "m-demo-1", player_id: "p-3", is_starter: true, is_captain: false },
  { match_id: "m-demo-1", player_id: "p-4", is_starter: true, is_captain: false }
];

const DEMO_EVENTS: Event[] = [
  { id: "ev-1", match_id: "m-demo-1", event_type: "goal", player_id: "p-1", assist_player_id: "p-2", minute: 14, created_at: "2026-11-27T10:14:00Z" },
  { id: "ev-2", match_id: "m-demo-1", event_type: "goal", player_id: "p-1", assist_player_id: null, minute: 32, created_at: "2026-11-27T10:32:00Z" }
];

export default function MatchPreviewPage() {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-2 sm:p-4 overflow-x-hidden">
      <div className="max-w-6xl mx-auto space-y-4 overflow-x-hidden">
        <header className="border-b border-slate-800 pb-3 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-amber-400 font-bold">
              DELTA ELITE 5.0 — PREVIEW
            </span>
            <h1 className="text-xl font-bold mt-0.5">Centrum Meczowe / Match Day Experience</h1>
          </div>
        </header>

        <DeltaEliteMatchExperience
          matches={DEMO_MATCHES}
          players={DEMO_PLAYERS}
          attendance={DEMO_ATTENDANCE}
          lineup={DEMO_LINEUP}
          events={DEMO_EVENTS}
          currentUserId="u-parent"
          currentUserRole="parent"
          parentPlayerIds={["p-1"]}
          onOpenMatch={(m) => setSelectedMatch(m)}
          onSetAttendance={(mId, pId, status) => {
            console.log("RSVP update:", { mId, pId, status });
          }}
        />

        {selectedMatch && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 mt-4">
            <h3 className="font-bold text-sm">Wybrany mecz do inspekcji modalnej:</h3>
            <p className="text-xs text-slate-400 mt-1">
              {selectedMatch.home_team} vs {selectedMatch.away_team} ({selectedMatch.match_date})
            </p>
            <button
              onClick={() => setSelectedMatch(null)}
              className="mt-2 px-3 py-1 text-xs rounded bg-slate-800 text-white"
            >
              Zamknij
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
