"use client";

import { Suspense, use } from "react";
import { DeltaCinematicDashboard, DeltaEliteDashboard } from "@/components/dashboard";

const player = {
  id: "synthetic-player-alpha",
  display_name: "Zawodnik Alfa",
  shirt_number: "10",
  position: "Pomocnik",
  photo_path: null,
  active: true,
};

const opponent = {
  id: "synthetic-player-beta",
  display_name: "Zawodnik Beta",
  shirt_number: "8",
  position: "Napastnik",
  photo_path: null,
  active: true,
};

const match = {
  id: "synthetic-match-elite5",
  round_no: 12,
  match_date: "2026-11-29",
  match_time: "10:30",
  venue: "Boisko testowe DELTA",
  home_team: "K.S. Delta Warszawa GM",
  away_team: "RKS Ursus Warszawa",
  home_score: null,
  away_score: null,
  status: "scheduled",
};

const priority = {
  primaryAction: null,
  secondaryActions: [],
  reason: "synthetic_preview",
  hasPriority: false,
};

function PreviewContent({ searchParams }: { searchParams: Promise<{ state?: string; version?: string }> }) {
  const query = use(searchParams);
  const restricted = query.state === "restricted";
  const empty = query.state === "empty";
  const collectionError = query.state === "error";

  if (query.version === "before") {
    return (
      <main className="delta-elite-root" style={{ minHeight: "100vh", background: "var(--delta-gradient-stadium)" }}>
        <div style={{ maxWidth: 1480, margin: "0 auto", padding: "10px clamp(10px, 2vw, 28px)" }}>
          <div style={{ padding: "8px 12px", border: "1px solid rgba(216,183,108,.35)", borderRadius: 10, color: "#e7cd91", background: "rgba(216,183,108,.08)", fontSize: 11, fontWeight: 800 }}>
            BASELINE P1 · TEN SAM SYNTETYCZNY SCENARIUSZ · BRAK POŁĄCZENIA Z BAZĄ
          </div>
          <DeltaCinematicDashboard
            profile={{ id: "synthetic-parent", role: "parent", display_name: "Opiekun Testowy" }}
            gameProfile={{ currentXP: 2450, seasonXP: 1120, levelInfo: { level: 12, currentLevelXP: 350, nextLevelXP: 600, progressPercent: 58, title: "Zawodnik Elity" }, activityStreak: 7, unopenedPacks: 2 }}
            players={[player, opponent]}
            matches={[match]}
            nextMatch={match}
            nextMatchCountdown="1 dzień 14 godz."
            nextPresent={1}
            attendance={[{ match_id: match.id, player_id: player.id, status: "maybe" }]}
            parentPlayerIds={[player.id]}
            myChild={player}
            nextTraining={null}
            trainingSessions={[]}
            news={[]}
            unreadNewsCount={2}
            readNewsMap={{}}
            clubUpdates={[]}
            homePriorityData={priority}
            teamSummary={{ played: 8, wins: 5, draws: 2, losses: 1, goals: 21, assists: 14 }}
            teamGoalTarget={50}
            teamGoalProgress={42}
            currentWinStreak={2}
            currentUnbeatenStreak={4}
            recentMatches={[]}
            scorersRanking={[player]}
            assistsRanking={[player]}
            stats={{ [player.id]: { m: 8, starts: 6, captain: 1, g: 4, a: 5, mvp: 2 } }}
            onSelectTab={() => undefined}
            onOpenModalAction={() => undefined}
            onTriggerIntro={() => undefined}
            openMatch={() => undefined}
            openPlayerProfile={() => undefined}
            staff={false}
            canManageMatches={false}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="delta-elite-root" style={{ minHeight: "100vh", background: "var(--delta-gradient-stadium)" }}>
      <div style={{ maxWidth: 1480, margin: "0 auto", padding: "10px clamp(10px, 2vw, 28px)" }}>
        <div style={{ padding: "8px 12px", border: "1px solid rgba(84,181,245,.35)", borderRadius: 10, color: "#b8dff7", background: "rgba(84,181,245,.08)", fontSize: 11, fontWeight: 800 }}>
          PREVIEW QA · WYŁĄCZNIE DANE SYNTETYCZNE · BRAK POŁĄCZENIA Z BAZĄ
        </div>
        <DeltaEliteDashboard
          profile={{ id: "synthetic-parent", role: "parent", display_name: "Opiekun Testowy" }}
          gameProfile={restricted ? null : { currentXP: 2450, seasonXP: 1120, levelInfo: { level: 12, currentLevelXP: 350, nextLevelXP: 600, progressPercent: 58, title: "Zawodnik Elity" }, activityStreak: 7 }}
          players={[player, opponent]}
          nextMatch={empty ? null : match}
          nextMatchCountdown="1 dzień 14 godz."
          nextPresent={1}
          attendance={empty ? [] : [{ match_id: match.id, player_id: player.id, status: "maybe" }]}
          myChild={restricted ? null : player}
          nextTraining={null}
          trainingSessions={[{ id: "t1", training_date: "2026-11-20" }, { id: "t2", training_date: "2026-11-24" }, { id: "t3", training_date: "2026-11-26" }]}
          stats={{ [player.id]: { m: 8, starts: 6, captain: 1, g: 4, a: 5, mvp: 2 } }}
          trainingPlayerStats={{ [player.id]: { sessions: 3, goals: 5, assists: 4, ga: 9, attendanceStreak: 3, games: 6, wins: 4 } }}
          playerAchievements={[["Debiut", true, "8/1"], ["Pierwszy gol", true, "4/1"], ["Mistrz treningu", false, "3/5"]]}
          recentMatches={[]}
          unreadNewsCount={2}
          homePriorityData={priority}
          staff={false}
          onSelectTab={() => undefined}
          onOpenModalAction={() => undefined}
          openMatch={() => undefined}
          openPlayerProfile={() => undefined}
          onSetMatchAttendance={async () => undefined}
          collectionSnapshot={collectionError
            ? { status: "error", owned: 0, total: null, unopenedPacks: 0, featuredPlayerId: null, rarity: null }
            : restricted
              ? { status: "restricted", owned: 0, total: null, unopenedPacks: 0, featuredPlayerId: null, rarity: null }
              : empty
                ? { status: "empty", owned: 0, total: 24, unopenedPacks: 0, featuredPlayerId: null, rarity: null }
                : { status: "available", owned: 9, total: 24, unopenedPacks: 2, featuredPlayerId: player.id, rarity: "legendary" }}
        />
      </div>
    </main>
  );
}

export default function DeltaElite5PreviewPage({ searchParams }: { searchParams: Promise<{ state?: string; version?: string }> }) {
  return <Suspense fallback={<div>Ładowanie podglądu…</div>}><PreviewContent searchParams={searchParams} /></Suspense>;
}
