"use client";

import React, { useState, useMemo } from "react";
import { formatTeamName, getTeamLogo } from "@/lib/teams";
import {
  CalendarDays,
  Clock,
  MapPin,
  Navigation,
  Trophy,
  Goal,
  Check,
  X,
  HelpCircle,
  ChevronRight,
  Shield,
  Users,
  Flame,
  Star,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Award,
  TrendingUp,
  Activity,
  Shirt,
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
import "./delta-elite-match.css";

export interface Match {
  id: string;
  round_no: number | null;
  match_date: string;
  match_time: string | null;
  venue: string | null;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: string; // "scheduled" | "played" | "cancelled"
  gathering_time?: string | null;
  required_kit?: string | null;
  coach_notes?: string | null;
}

export interface Player {
  id: string;
  display_name: string;
  shirt_number: string | null;
  position: string | null;
  photo_path: string | null;
  active: boolean;
}

export interface Attendance {
  match_id: string;
  player_id: string;
  status: string; // "yes" | "no" | "maybe" | "present" | "absent"
}

export interface Lineup {
  match_id: string;
  player_id: string;
  is_starter: boolean;
  is_captain: boolean;
}

export interface Event {
  id: string;
  match_id: string;
  event_type: string;
  player_id: string | null;
  assist_player_id: string | null;
  minute: number | null;
  created_at: string;
}

export interface LeagueBye {
  round: number;
  date: string;
  team: string;
}

export interface DeltaEliteMatchExperienceProps {
  matches: Match[];
  players: Player[];
  attendance: Attendance[];
  lineup: Lineup[];
  events: Event[];
  leagueByes?: LeagueBye[];
  currentUserId: string;
  currentUserRole: string;
  parentPlayerIds: string[];
  canManageMatches?: boolean;
  canEditMatchEvents?: boolean;
  onOpenMatch: (match: Match, initialTab?: "summary" | "attendance" | "lineup" | "events" | "mvp") => void;
  onSetAttendance?: (matchId: string, playerId: string, status: "yes" | "no" | "maybe") => Promise<void> | void;
  onSwitchToTraining?: () => void;
}

function isDeltaTeam(teamName: string | null | undefined): boolean {
  if (!teamName) return false;
  const lower = teamName.toLowerCase();
  return lower.includes("delta") || lower.includes("gm");
}

function datePL(dateStr: string): string {
  try {
    return new Date(`${dateStr}T12:00:00`).toLocaleDateString("pl-PL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  } catch {
    return dateStr;
  }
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

function parseMatchDateTime(dateStr: string, timeStr: string | null): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = ((timeStr || "12:00").slice(0, 5)).split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

function getMatchTimingStatus(dateStr: string, timeStr: string | null): {
  label: string;
  variant: "gold" | "crimson" | "default" | "live";
  isToday: boolean;
  isLive: boolean;
} {
  const now = new Date();
  const matchAt = parseMatchDateTime(dateStr, timeStr);
  const diffMs = matchAt.getTime() - now.getTime();

  if (diffMs <= 0 && diffMs >= -2.5 * 3600 * 1000) {
    return {
      label: "LIVE • W TRAKCIE",
      variant: "live",
      isToday: true,
      isLive: true
    };
  }

  const [y, m, d] = dateStr.split("-").map(Number);
  const isToday = now.getFullYear() === y && now.getMonth() === (m - 1) && now.getDate() === d;
  if (isToday) {
    return {
      label: "DZISIAJ • MATCHDAY",
      variant: "crimson",
      isToday: true,
      isLive: false
    };
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = tomorrow.getFullYear() === y && tomorrow.getMonth() === (m - 1) && tomorrow.getDate() === d;
  if (isTomorrow) {
    return {
      label: "JUTRO",
      variant: "gold",
      isToday: false,
      isLive: false
    };
  }

  if (diffMs < 0) {
    return {
      label: "ZAKOŃCZONY",
      variant: "default",
      isToday: false,
      isLive: false
    };
  }

  return {
    label: "ZAPLANOWANY",
    variant: "default",
    isToday: false,
    isLive: false
  };
}

function isLogoImageSource(value: string | null | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith("data:image/") ||
    /\.(webp|png|jpe?g|svg|avif)(\?.*)?$/i.test(trimmed)
  );
}

function getTeamFallbackLabel(team: string | null | undefined): string {
  const formatted = formatTeamName(team).trim();
  if (!formatted) return "⚽";
  const initials = formatted
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return initials || "⚽";
}

function MatchTeamCrest({ team }: { team: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const rawLogo = getTeamLogo(team);
  const displayName = formatTeamName(team) || team || "Drużyna";
  const showImage = isLogoImageSource(rawLogo) && failedSrc !== rawLogo;

  return (
    <div className="w-14 h-14 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center font-black text-amber-400 text-sm shadow-lg overflow-hidden shrink-0">
      {showImage ? (
        <img
          src={rawLogo}
          alt={`Herb ${displayName}`}
          width={40}
          height={40}
          className="w-10 h-10 object-contain select-none"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(rawLogo)}
        />
      ) : rawLogo && !isLogoImageSource(rawLogo) ? (
        <span aria-label={`Herb ${displayName}`}>{rawLogo}</span>
      ) : (
        <span aria-label={`Herb ${displayName}`}>{getTeamFallbackLabel(team)}</span>
      )}
    </div>
  );
}

export function DeltaEliteMatchExperience(props: DeltaEliteMatchExperienceProps) {
  const {
    matches,
    players,
    attendance,
    lineup,
    events,
    parentPlayerIds,
    onOpenMatch,
    onSetAttendance
  } = props;

  const [activeFilter, setActiveFilter] = useState<"all" | "upcoming" | "played">("all");
  const [submittingRsvp, setSubmittingRsvp] = useState<string | null>(null);

  // 1. Wyznaczenie najbliższego / kluczowego meczu (Hero Match)
  const sortedMatches = useMemo(() => {
    return [...matches].sort((a, b) => {
      const ta = parseMatchDateTime(a.match_date, a.match_time).getTime();
      const tb = parseMatchDateTime(b.match_date, b.match_time).getTime();
      return ta - tb;
    });
  }, [matches]);

  const nowMs = Date.now();
  const nextMatch = useMemo(() => {
    // Pierwszy nierozegrany mecz w przyszłości lub w trakcie
    const upcoming = sortedMatches.find(m => {
      if (m.status === "played") return false;
      const t = parseMatchDateTime(m.match_date, m.match_time).getTime();
      return t >= nowMs - 3 * 3600 * 1000;
    });
    if (upcoming) return upcoming;
    // Ostatecznie ostatni rozegrany mecz
    const played = [...sortedMatches].filter(m => m.status === "played").pop();
    return played || sortedMatches[0] || null;
  }, [sortedMatches, nowMs]);

  // 2. Dziecko zalogowanego rodzica do obsługi obecności RSVP
  const myChildPlayer = useMemo(() => {
    if (!parentPlayerIds || parentPlayerIds.length === 0) return null;
    return players.find(p => parentPlayerIds.includes(p.id)) || null;
  }, [players, parentPlayerIds]);

  const currentChildAttendance = useMemo(() => {
    if (!nextMatch || !myChildPlayer) return null;
    return attendance.find(a => a.match_id === nextMatch.id && a.player_id === myChildPlayer.id) || null;
  }, [nextMatch, myChildPlayer, attendance]);

  // Obsługa zapisu RSVP z zabezpieczeniem przed double-click
  const handleRsvp = async (status: "yes" | "no" | "maybe") => {
    if (!nextMatch || !myChildPlayer || !onSetAttendance || submittingRsvp) return;
    try {
      setSubmittingRsvp(status);
      await onSetAttendance(nextMatch.id, myChildPlayer.id, status);
    } finally {
      setSubmittingRsvp(null);
    }
  };

  // 3. Skład na wybrany mecz
  const matchLineup = useMemo(() => {
    if (!nextMatch) return [];
    const matchLineupItems = lineup.filter(l => l.match_id === nextMatch.id);
    return matchLineupItems.map(l => {
      const p = players.find(pl => pl.id === l.player_id);
      return {
        ...l,
        player: p || { id: l.player_id, display_name: "Zawodnik DELTA", shirt_number: null, position: null, photo_path: null, active: true }
      };
    });
  }, [nextMatch, lineup, players]);

  // 4. Oś czasu wydarzeń meczowych (B5)
  const matchTimelineEvents = useMemo(() => {
    if (!nextMatch) return [];
    return events
      .filter(e => e.match_id === nextMatch.id)
      .sort((a, b) => (a.minute || 0) - (b.minute || 0));
  }, [nextMatch, events]);

  // 5. Statystyki drużynowe z rozegranych meczów
  const playedMatches = useMemo(() => matches.filter(m => m.status === "played"), [matches]);
  const teamStats = useMemo(() => {
    let totalGoals = 0;
    let totalWins = 0;
    playedMatches.forEach(m => {
      const isHomeDelta = isDeltaTeam(m.home_team);
      const deltaScore = isHomeDelta ? m.home_score : m.away_score;
      const oppScore = isHomeDelta ? m.away_score : m.home_score;
      if (deltaScore != null) totalGoals += deltaScore;
      if (deltaScore != null && oppScore != null && deltaScore > oppScore) totalWins++;
    });
    return {
      played: playedMatches.length,
      goals: totalGoals,
      wins: totalWins
    };
  }, [playedMatches]);

  if (!matches || matches.length === 0) {
    return (
      <section className="e5-match-experience">
        <DeltaEmptyState
          title="Brak zaplanowanych spotkań"
          description="Sztab szkoleniowy nie opublikował jeszcze terminarza ligowego na najbliższy okres."
          icon={<Trophy size={48} className="text-amber-400" />}
        />
      </section>
    );
  }

  const timing = nextMatch ? getMatchTimingStatus(nextMatch.match_date, nextMatch.match_time) : null;
  const isMatchFinished = nextMatch?.status === "played";

  return (
    <section className="e5-match-experience" aria-label="Centrum Meczowe DELTA ELITE 5.0">
      
      {/* =========================================================
          B1. CINEMATIC MATCH HERO
          ========================================================= */}
      {nextMatch && (
        <article className="e5-match-hero">
          <div className="e5-match-hero-ambient" aria-hidden="true" />
          
          <div className="e5-match-hero-top">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
                KOLEJKA {nextMatch.round_no || "—"}
              </span>
              <span className="text-slate-400 text-xs">•</span>
              <span className="text-slate-300 text-xs font-semibold">Liga MZPN 2026/27</span>
            </div>

            {timing && (
              <DeltaBadge variant={timing.variant} dot={timing.isLive}>
                {timing.label}
              </DeltaBadge>
            )}
          </div>

          <div className="e5-match-grid-faceoff">
            {/* Gospodarz */}
            <div className="e5-team-slot home">
              <MatchTeamCrest team={nextMatch.home_team} />
              <div>
                <h2 className="text-lg font-black tracking-tight text-white m-0">
                  {formatTeamName(nextMatch.home_team)}
                </h2>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {isDeltaTeam(nextMatch.home_team) ? "GOSPODARZ • DELTA" : "GOSPODARZ"}
                </span>
              </div>
            </div>

            {/* Wynik lub Godzina rozpoczęcia */}
            <div className="e5-match-center-score">
              {isMatchFinished ? (
                <>
                  <div className="e5-match-score-digits">
                    {nextMatch.home_score ?? 0} : {nextMatch.away_score ?? 0}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest mt-1">
                    WYNIK KOŃCOWY
                  </span>
                </>
              ) : (
                <>
                  <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
                    {nextMatch.match_time ? nextMatch.match_time.slice(0, 5) : "10:00"}
                  </div>
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">
                    {formatFullDatePL(nextMatch.match_date)}
                  </span>
                </>
              )}
            </div>

            {/* Gość */}
            <div className="e5-team-slot away">
              <MatchTeamCrest team={nextMatch.away_team} />
              <div>
                <h2 className="text-lg font-black tracking-tight text-white m-0">
                  {formatTeamName(nextMatch.away_team)}
                </h2>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {isDeltaTeam(nextMatch.away_team) ? "GOŚĆ • DELTA" : "GOŚĆ"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-amber-400 shrink-0" />
              <span>
                <strong>Obiekt:</strong> {nextMatch.venue || "Do potwierdzenia przez organizatora"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {nextMatch.venue && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(nextMatch.venue)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium transition-colors"
                >
                  <Navigation size={13} className="text-amber-400" />
                  <span>Nawiguj do obiektu</span>
                </a>
              )}
              <DeltaButton
                variant="outline"
                size="sm"
                onClick={() => onOpenMatch(nextMatch, "summary")}
              >
                SZCZEGÓŁY SPOTKANIA <ChevronRight size={14} />
              </DeltaButton>
            </div>
          </div>
        </article>
      )}

      {/* =========================================================
          B2. MATCH PREPARATION CENTER & B3. ATTENDANCE EXPERIENCE
          ========================================================= */}
      {nextMatch && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* B2: Panel organizacyjny */}
          <article className="e5-prep-card">
            <DeltaSectionHeader
              kicker="ORGANIZACJA MATCHDAY"
              title="Centrum Przygotowania do Meczu"
              className="mb-3"
            />
            <div className="e5-prep-grid">
              <div className="e5-prep-item">
                <Clock size={18} />
                <div>
                  <strong className="block text-xs uppercase text-slate-400">Godzina zbiórki</strong>
                  <span className="text-sm font-bold text-white">
                    {nextMatch.gathering_time || "Zgodnie z informacją trenera na zbiórce"}
                  </span>
                </div>
              </div>

              <div className="e5-prep-item">
                <Shirt size={18} />
                <div>
                  <strong className="block text-xs uppercase text-slate-400">Wymagany strój</strong>
                  <span className="text-sm font-bold text-white">
                    {nextMatch.required_kit || "Oficjalny strój meczowy DELTA"}
                  </span>
                </div>
              </div>

              <div className="e5-prep-item">
                <Info size={18} />
                <div>
                  <strong className="block text-xs uppercase text-slate-400">Wytyczne wydarzenia</strong>
                  <span className="text-sm font-bold text-white">
                    {nextMatch.coach_notes || "Brak dodatkowych uwag sztabu"}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
              <span>* Stałe zalecenie klubowe: ochraniacze i bidon z wodą obowiązkowe na każdym meczu.</span>
            </div>
          </article>

          {/* B3: Doświadczenie obecności RSVP */}
          <article className="e5-attendance-panel">
            <DeltaSectionHeader
              kicker="STREFA RODZICA"
              title="Potwierdzenie Gotowości (RSVP)"
              className="mb-3"
            />
            {myChildPlayer ? (
              <div>
                <p className="text-xs text-slate-400 mb-3">
                  Zgłoś gotowość zawodnika <strong className="text-white">{myChildPlayer.display_name}</strong> do udziału w meczu.
                  <span className="block text-[11px] text-amber-400/80 mt-0.5">
                    * Zgłoszenie RSVP jest deklaracją logistyczną dla trenera i nie stanowi automatycznego naliczenia XP.
                  </span>
                </p>

                <div className="e5-attendance-actions">
                  <button
                    type="button"
                    disabled={Boolean(submittingRsvp)}
                    onClick={() => handleRsvp("yes")}
                    className={`e5-attendance-btn yes ${currentChildAttendance?.status === "yes" ? "active" : ""}`}
                  >
                    <Check size={16} /> BĘDZIE NA MECZU
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(submittingRsvp)}
                    onClick={() => handleRsvp("no")}
                    className={`e5-attendance-btn no ${currentChildAttendance?.status === "no" ? "active" : ""}`}
                  >
                    <X size={16} /> NIEOBECNY
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(submittingRsvp)}
                    onClick={() => handleRsvp("maybe")}
                    className={`e5-attendance-btn maybe ${currentChildAttendance?.status === "maybe" ? "active" : ""}`}
                  >
                    <HelpCircle size={16} /> NIEPEWNY
                  </button>
                </div>
              </div>
            ) : (
              <DeltaStatusPanel
                status="restricted"
                title="RSVP niedostępne"
                description="To konto nie posiada przypisanego zawodnika do składu meczowego."
              />
            )}
          </article>
        </div>
      )}

      {/* =========================================================
          B4. TACTICAL PITCH & SQUAD EXPERIENCE
          ========================================================= */}
      {nextMatch && (
        <article className="e5-prep-card">
          <div className="flex items-center justify-between mb-3">
            <DeltaSectionHeader
              kicker="TAKTYKA I KADRA"
              title="Skład Meczowy i Ustawienie"
            />
            <span className="text-xs text-slate-400 font-mono">
              Powołani: <strong>{matchLineup.length}</strong> zawodników
            </span>
          </div>

          {matchLineup.length > 0 ? (
            <div className="e5-tactical-pitch">
              <div className="e5-pitch-center-circle" />
              <div className="e5-pitch-half-line" />
              
              <div className="absolute inset-0 p-4 flex flex-wrap items-center justify-around gap-4 z-10">
                {matchLineup.map(item => (
                  <div key={item.player_id} className="e5-squad-token">
                    <div className="e5-squad-badge">
                      {item.player.shirt_number || "•"}
                    </div>
                    <span className="e5-squad-token-name">
                      {item.player.display_name.split(" ")[0]}
                    </span>
                    {item.is_captain && (
                      <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-black">
                        C
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <DeltaEmptyState
              title="Skład meczowy w przygotowaniu"
              description="Trener nie opublikował jeszcze oficjalnej kadry na to spotkanie."
              icon={<Shield size={36} className="text-slate-500" />}
            />
          )}
        </article>
      )}

      {/* =========================================================
          B5. MATCH TIMELINE & B6. MATCH REPORT
          ========================================================= */}
      {nextMatch && isMatchFinished && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* B5: Oś czasu */}
          <article className="e5-prep-card">
            <DeltaSectionHeader
              kicker="PRZEBIEG SPOTKANIA"
              title="Oś Czasu Wydarzeń Meczowych"
              className="mb-3"
            />
            {matchTimelineEvents.length > 0 ? (
              <div className="e5-match-timeline">
                {matchTimelineEvents.map(evt => {
                  const p = players.find(pl => pl.id === evt.player_id);
                  return (
                    <div key={evt.id} className="e5-timeline-node">
                      <span className="e5-timeline-minute">{evt.minute || "•"}'</span>
                      <Goal size={16} className="text-amber-400 shrink-0" />
                      <div>
                        <strong className="block text-sm text-white">
                          Gol: {p?.display_name || "Zawodnik DELTA"}
                        </strong>
                        <span className="text-xs text-slate-400">Oficjalna bramka ligowa</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <DeltaEmptyState
                title="Brak zarejestrowanych wydarzeń"
                description="Brak szczegółowych minut bramek w oficjalnym protokole tego meczu."
              />
            )}
          </article>

          {/* B6: Raport meczowy */}
          <article className="e5-prep-card">
            <DeltaSectionHeader
              kicker="PODSUMOWANIE"
              title="Raport i Statystyki Meczowe"
              className="mb-3"
            />
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-black/30 border border-white/5 flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase font-bold">Wynik końcowy</span>
                <strong className="text-base text-amber-400 font-mono">
                  {nextMatch.home_score} : {nextMatch.away_score}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-white/5 flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase font-bold">Weryfikacja sportowa</span>
                {myChildPlayer && currentChildAttendance?.status === "present" ? (
                  <DeltaBadge variant="gold">OBECNOŚĆ POTWIERDZONA (+60 XP)</DeltaBadge>
                ) : (
                  <span className="text-xs text-slate-400 font-semibold">
                    {myChildPlayer ? "Brak potwierdzenia udziału na boisku (0 XP)" : "Protokół meczowy zamknięty"}
                  </span>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* =========================================================
          B7. MATCH HISTORY & TERMINARZ
          ========================================================= */}
      <article className="e5-prep-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <DeltaSectionHeader
            kicker="HISTORIA I TERMINARZ"
            title="Wszystkie Spotkania Ligowe"
          />
          <div className="flex gap-2">
            {(["all", "upcoming", "played"] as const).map(tabKey => (
              <button
                key={tabKey}
                onClick={() => setActiveFilter(tabKey)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-bold rounded-lg uppercase transition-colors inline-flex items-center justify-center ${
                  activeFilter === tabKey
                    ? "bg-amber-500 text-black"
                    : "bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                {tabKey === "all" ? "Wszystkie" : tabKey === "upcoming" ? "Nadchodzące" : "Zakończone"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sortedMatches
            .filter(m => {
              if (activeFilter === "upcoming") return m.status !== "played";
              if (activeFilter === "played") return m.status === "played";
              return true;
            })
            .map(m => (
              <div
                key={m.id}
                onClick={() => onOpenMatch(m, "summary")}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-amber-500/40 cursor-pointer transition-all flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Kolejka {m.round_no || "—"} • {datePL(m.match_date)} {m.match_time ? `• ${m.match_time.slice(0, 5)}` : ""}
                  </div>
                  <div className="text-sm font-bold text-white mt-1">
                    {formatTeamName(m.home_team)} vs {formatTeamName(m.away_team)}
                  </div>
                </div>

                <div className="text-right">
                  {m.status === "played" ? (
                    <span className="text-sm font-black font-mono text-amber-400">
                      {m.home_score} : {m.away_score}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-800 text-slate-300">
                      Zaplanowany
                    </span>
                  )}
                </div>
              </div>
            ))}
        </div>
      </article>

    </section>
  );
}

export default DeltaEliteMatchExperience;
