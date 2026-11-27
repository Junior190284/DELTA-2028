"use client";

import React, { useState, useMemo } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Navigation,
  Trophy,
  Check,
  X,
  HelpCircle,
  ChevronRight,
  Shield,
  Users,
  Flame,
  Star,
  Sparkles,
  Award,
  Zap,
  Activity,
  UserCheck,
  Info
} from "lucide-react";
import {
  DeltaBadge,
  DeltaButton,
  DeltaCard,
  DeltaEmptyState,
  DeltaSectionHeader,
  DeltaStatusPanel
} from "@/components/ui";
import type {
  TrainingSession,
  TrainingAttendance,
  Player,
  TrainingGame,
  TrainingEvent,
  TrainingPlayerStat,
  TrainingPair
} from "./DeltaTrainingCenter20";
import "./delta-elite-training.css";

export interface TrainingGamePlayer {
  game_id: string;
  player_id: string;
  team: string; // "A" | "B" | "C" | "D"
}

export interface DeltaEliteTrainingExperienceProps {
  trainingSessions: TrainingSession[];
  trainingAttendance: TrainingAttendance[];
  players: Player[];
  trainingGames?: TrainingGame[];
  trainingGamePlayers?: TrainingGamePlayer[];
  trainingEvents?: TrainingEvent[];
  trainingStats?: Record<string, TrainingPlayerStat>;
  trainingChemistry?: TrainingPair[];
  currentUserId: string;
  currentUserRole: string;
  parentPlayerIds: string[];
  canManageTraining?: boolean;
  onSetAttendance?: (sessionId: string, playerId: string, status: "yes" | "no" | "maybe" | "present" | "absent") => Promise<void> | void;
  onOpenPlayer?: (player: Player) => void;
  onSwitchToMatches?: () => void;
}

function parseTrainingDateTime(dateStr: string, timeStr: string | null): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = ((timeStr || "17:00").slice(0, 5)).split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

function formatFullDatePL(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T12:00:00`);
    return d.toLocaleDateString("pl-PL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  } catch {
    return dateStr;
  }
}

export function DeltaEliteTrainingExperience(props: DeltaEliteTrainingExperienceProps) {
  const {
    trainingSessions,
    trainingAttendance,
    players,
    trainingGames = [],
    trainingGamePlayers = [],
    trainingStats = {},
    trainingChemistry = [],
    currentUserRole,
    parentPlayerIds,
    canManageTraining,
    onSetAttendance,
    onOpenPlayer
  } = props;

  const isStaff = currentUserRole === "admin" || currentUserRole === "coach" || Boolean(canManageTraining);
  const [submittingRsvp, setSubmittingRsvp] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"schedule" | "battle" | "stats">("schedule");

  // 1. Wyznaczenie najbliższego treningu (Hero Session)
  const sortedSessions = useMemo(() => {
    return [...trainingSessions].sort((a, b) => {
      const ta = parseTrainingDateTime(a.training_date, a.start_time).getTime();
      const tb = parseTrainingDateTime(b.training_date, b.start_time).getTime();
      return ta - tb;
    });
  }, [trainingSessions]);

  const nowMs = Date.now();
  const nextSession = useMemo(() => {
    const upcoming = sortedSessions.find(s => {
      const t = parseTrainingDateTime(s.training_date, s.start_time).getTime();
      return t >= nowMs - 2 * 3600 * 1000;
    });
    return upcoming || sortedSessions[0] || null;
  }, [sortedSessions, nowMs]);

  // 2. Dziecko rodzica
  const myChildPlayer = useMemo(() => {
    if (!parentPlayerIds || parentPlayerIds.length === 0) return null;
    return players.find(p => parentPlayerIds.includes(p.id)) || null;
  }, [players, parentPlayerIds]);

  const currentChildAttendance = useMemo(() => {
    if (!nextSession || !myChildPlayer) return null;
    return trainingAttendance.find(
      a => a.training_id === nextSession.id && a.player_id === myChildPlayer.id
    ) || null;
  }, [nextSession, myChildPlayer, trainingAttendance]);

  // Obsługa zapisu obecności rodzica (RSVP)
  const handleRsvp = async (status: "yes" | "no" | "maybe") => {
    if (!nextSession || !myChildPlayer || !onSetAttendance || submittingRsvp) return;
    try {
      setSubmittingRsvp(status);
      await onSetAttendance(nextSession.id, myChildPlayer.id, status);
    } finally {
      setSubmittingRsvp(null);
    }
  };

  // 3. Obsługa gry kontrolnej (B3. Training Battle — dowolne liczebności: 3v3, 4v4, 5v5, 6v6...)
  const activeGame = useMemo(() => {
    if (!nextSession) return null;
    return trainingGames.find(g => g.training_id === nextSession.id) || trainingGames[0] || null;
  }, [nextSession, trainingGames]);

  const teamAPlayers = useMemo(() => {
    if (!activeGame) return [];
    return trainingGamePlayers
      .filter(tgp => tgp.game_id === activeGame.id && tgp.team === "A")
      .map(tgp => players.find(p => p.id === tgp.player_id))
      .filter(Boolean) as Player[];
  }, [activeGame, trainingGamePlayers, players]);

  const teamBPlayers = useMemo(() => {
    if (!activeGame) return [];
    return trainingGamePlayers
      .filter(tgp => tgp.game_id === activeGame.id && tgp.team === "B")
      .map(tgp => players.find(p => p.id === tgp.player_id))
      .filter(Boolean) as Player[];
  }, [activeGame, trainingGamePlayers, players]);

  // 4. Performance i Zweryfikowane XP (B4)
  const childStats = myChildPlayer ? trainingStats[myChildPlayer.id] : null;

  if (!trainingSessions || trainingSessions.length === 0) {
    return (
      <section className="e5-training-experience">
        <DeltaEmptyState
          title="Brak zaplanowanych jednostek treningowych"
          description="Sztab szkoleniowy nie opublikował jeszcze grafiku treningowego."
          icon={<Clock size={48} className="text-emerald-400" />}
        />
      </section>
    );
  }

  return (
    <section className="e5-training-experience" aria-label="Centrum Treningowe DELTA ELITE 5.0">
      
      {/* =========================================================
          B1. CINEMATIC TRAINING HERO
          ========================================================= */}
      {nextSession && (
        <article className="e5-training-hero">
          <div className="e5-training-hero-ambient" aria-hidden="true" />
          
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <DeltaBadge variant="default">
                <Flame size={12} className="text-emerald-400" /> TRENING ZESPOŁU
              </DeltaBadge>
              <span className="text-slate-400 text-xs">•</span>
              <span className="text-slate-300 text-xs font-semibold">{nextSession.title}</span>
            </div>

            <span className="text-xs font-mono text-emerald-400 font-bold">
              {formatFullDatePL(nextSession.training_date)}
            </span>
          </div>

          <div className="relative z-10 my-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                {nextSession.start_time ? nextSession.start_time.slice(0, 5) : "17:00"}
                {nextSession.end_time ? ` - ${nextSession.end_time.slice(0, 5)}` : ""}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 mt-1">
                <MapPin size={15} className="text-emerald-400 shrink-0" />
                <span>{nextSession.location || "Boisko klubowe DELTA"}</span>
              </div>
            </div>

            {nextSession.location && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(nextSession.location)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white font-medium self-start sm:self-center transition-colors"
              >
                <Navigation size={13} className="text-emerald-400" />
                <span>Nawiguj na boisko</span>
              </a>
            )}
          </div>

          {nextSession.notes && (
            <div className="relative z-10 p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs text-slate-300 flex items-start gap-2">
              <Info size={15} className="text-amber-400 shrink-0 mt-0.5" />
              <span><strong>Uwagi trenera:</strong> {nextSession.notes}</span>
            </div>
          )}
        </article>
      )}

      {/* =========================================================
          B2. TRAINING CHECK-IN & ATTENDANCE
          ========================================================= */}
      {nextSession && (
        <article className="e5-training-checkin-panel">
          <DeltaSectionHeader
            kicker="STREFA OBECNOŚCI"
            title="Zgłoszenie Gotowości na Trening (RSVP)"
            className="mb-3"
          />
          {myChildPlayer ? (
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Zadeklaruj obecność zawodnika <strong className="text-white">{myChildPlayer.display_name}</strong> na najbliższych zajęciach.
                <span className="block text-[11px] text-emerald-400/80 mt-0.5">
                  * Deklaracja RSVP ułatwia trenerowi planowanie ćwiczeń. Oficjalne +40 XP sportowego przyznawane jest wyłącznie po zatwierdzeniu obecności na boisku przez trenera.
                </span>
              </p>

              <div className="e5-checkin-actions">
                <button
                  type="button"
                  disabled={Boolean(submittingRsvp)}
                  onClick={() => handleRsvp("yes")}
                  className={`e5-checkin-btn yes ${currentChildAttendance?.status === "yes" ? "active" : ""}`}
                >
                  <Check size={16} /> BĘDZIE NA TRENINGU
                </button>

                <button
                  type="button"
                  disabled={Boolean(submittingRsvp)}
                  onClick={() => handleRsvp("no")}
                  className={`e5-checkin-btn no ${currentChildAttendance?.status === "no" ? "active" : ""}`}
                >
                  <X size={16} /> NIEOBECNY
                </button>

                {currentChildAttendance?.status === "present" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                    <UserCheck size={15} /> OBECNOŚĆ ZATWIERDZONA PRZEZ TRENERA (+40 XP)
                  </span>
                )}
              </div>
            </div>
          ) : (
            <DeltaStatusPanel
              status="restricted"
              title="Panel RSVP niedostępny"
              description="Zalogowane konto nie posiada przypisanego zawodnika do drużyny."
            />
          )}
        </article>
      )}

      {/* =========================================================
          B3. TRAINING BATTLE — DOWOLNE LICZEBNOŚCI (3v3, 4v4, 5v5, 6v6...)
          ========================================================= */}
      <article className="e5-training-checkin-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <DeltaSectionHeader
            kicker="GRA KONTROLNA"
            title="Training Battle — Składy i Mecz Wewnętrzny"
          />
          {activeGame && (
            <span className="text-xs font-mono text-slate-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 self-start sm:self-auto">
              Format: <strong>{teamAPlayers.length} vs {teamBPlayers.length}</strong> (Elastyczny skład)
            </span>
          )}
        </div>

        {activeGame ? (
          <div className="e5-battle-pitch">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs">
              <span className="font-extrabold text-red-400">{activeGame.team_a_name}</span>
              <span className="font-mono text-lg font-black text-amber-400">
                {activeGame.team_a_score} : {activeGame.team_b_score}
              </span>
              <span className="font-extrabold text-blue-400">{activeGame.team_b_name}</span>
            </div>

            <div className="e5-battle-teams-grid">
              {/* Drużyna A */}
              <div className="e5-battle-team-zone team-a">
                <span className="text-[11px] font-black uppercase text-red-400">
                  {activeGame.team_a_name} ({teamAPlayers.length} zawodników)
                </span>
                <div className="flex flex-wrap gap-2">
                  {teamAPlayers.map(p => (
                    <span key={p.id} className="e5-battle-player-chip">
                      #{p.shirt_number || "•"} {p.display_name}
                    </span>
                  ))}
                  {teamAPlayers.length === 0 && (
                    <span className="text-xs text-slate-500 italic">Brak przypisanych graczy</span>
                  )}
                </div>
              </div>

              {/* Drużyna B */}
              <div className="e5-battle-team-zone team-b">
                <span className="text-[11px] font-black uppercase text-blue-400">
                  {activeGame.team_b_name} ({teamBPlayers.length} zawodników)
                </span>
                <div className="flex flex-wrap gap-2">
                  {teamBPlayers.map(p => (
                    <span key={p.id} className="e5-battle-player-chip">
                      #{p.shirt_number || "•"} {p.display_name}
                    </span>
                  ))}
                  {teamBPlayers.length === 0 && (
                    <span className="text-xs text-slate-500 italic">Brak przypisanych graczy</span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 text-center pt-2 border-t border-white/10">
              Silnik gier kontrolnych wspiera dowolną konfigurację (3v3, 4v4, 5v5, 6v6 oraz składy asymetryczne).
            </div>
          </div>
        ) : (
          <DeltaEmptyState
            title="Brak aktywnej gry kontrolnej"
            description="Trener nie skonfigurował jeszcze składów do gry kontrolnej na ten trening."
            icon={<Shield size={36} className="text-slate-500" />}
          />
        )}
      </article>

      {/* =========================================================
          B4. PERFORMANCE & STATYSTYKI TRENINGOWE
          ========================================================= */}
      {myChildPlayer && childStats && (
        <article className="e5-training-checkin-panel">
          <DeltaSectionHeader
            kicker="POSTĘP SPORTOWY"
            title="Statystyki Treningowe Zawodnika"
            className="mb-3"
          />
          <div className="e5-perf-grid">
            <div className="e5-perf-tile">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Odbyte treningi</span>
              <div className="text-xl font-black text-white font-mono mt-0.5">{childStats.sessions}</div>
              <span className="text-[10px] text-emerald-400 font-semibold">+40 XP za każdy odbyte</span>
            </div>

            <div className="e5-perf-tile">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Seria obecności</span>
              <div className="text-xl font-black text-amber-400 font-mono mt-0.5">{childStats.attendanceStreak} z rzędu</div>
              <span className="text-[10px] text-slate-400">Bieżący rytm treningowy</span>
            </div>

            <div className="e5-perf-tile">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Gry kontrolne</span>
              <div className="text-xl font-black text-blue-400 font-mono mt-0.5">{childStats.games}</div>
              <span className="text-[10px] text-slate-400">Wygrane: {childStats.wins}</span>
            </div>

            <div className="e5-perf-tile">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Bramki w gierkach</span>
              <div className="text-xl font-black text-red-400 font-mono mt-0.5">{childStats.goals}</div>
              <span className="text-[10px] text-slate-400">Asysty: {childStats.assists}</span>
            </div>
          </div>
        </article>
      )}

      {/* =========================================================
          B5. TRAINING HISTORY
          ========================================================= */}
      <article className="e5-training-checkin-panel">
        <DeltaSectionHeader
          kicker="GRAFIK I HISTORIA"
          title="Jednostki Treningowe Zespołu"
          className="mb-3"
        />
        <div className="space-y-2">
          {sortedSessions.slice(0, 5).map(session => (
            <div
              key={session.id}
              className="p-3 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <strong className="block text-sm text-white">{session.title}</strong>
                <span className="text-slate-400">
                  {session.training_date} • {session.start_time?.slice(0, 5) || "17:00"} • {session.location || "Boisko"}
                </span>
              </div>
              <DeltaBadge variant="default">ZAPLANOWANY</DeltaBadge>
            </div>
          ))}
        </div>
      </article>

    </section>
  );
}

export default DeltaEliteTrainingExperience;
