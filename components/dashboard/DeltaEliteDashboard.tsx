"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Gamepad2,
  Gift,
  Layers3,
  MapPin,
  Medal,
  Shield,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import PlayerPhoto from "@/components/PlayerPhoto";
import PlayerCard from "@/components/PlayerCard";
import {
  DeltaBadge,
  DeltaButton,
  DeltaProgressRing,
  DeltaSkeleton,
  DeltaStatTile,
  DeltaStatusPanel,
} from "@/components/ui";
import DeltaHomePrioritySection from "@/components/DeltaHomePrioritySection";
import { formatTeamName, getTeamLogo } from "@/lib/teams";
import type { CareerViewModel } from "@/lib/career/careerTypes";
import { getDashboardCareerSummary } from "@/lib/career/careerAdapter";
import "./delta-elite-dashboard.css";

type Player = {
  id: string;
  display_name: string;
  shirt_number: string | null;
  position: string | null;
  photo_path: string | null;
  active: boolean;
};

type Match = {
  id: string;
  round_no: number | null;
  match_date: string;
  match_time: string | null;
  venue: string | null;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
};

type PlayerMatchStats = { m: number; starts: number; captain: number; g: number; a: number; mvp: number };
type PlayerTrainingStats = { sessions: number; goals: number; assists: number; ga: number; attendanceStreak: number; games: number; wins: number };
type AchievementTuple = readonly [string, boolean, string];

export interface DeltaEliteDashboardProps {
  profile: { id: string; role?: string | null; display_name?: string | null };
  gameProfile?: {
    currentXP?: number;
    seasonXP?: number;
    levelInfo?: { level: number; currentLevelXP: number; nextLevelXP: number; progressPercent: number; title: string };
    activityStreak?: number;
  } | null;
  players: Player[];
  nextMatch: Match | null;
  nextMatchCountdown: string;
  nextPresent: number;
  attendance: Array<{ match_id: string; player_id: string; status: string }>;
  myChild?: Player | null;
  nextTraining?: { session: any; start: Date; end: Date; isLive: boolean } | null;
  trainingSessions: any[];
  stats: Record<string, PlayerMatchStats>;
  trainingPlayerStats: Record<string, PlayerTrainingStats>;
  playerAchievements: AchievementTuple[];
  recentMatches: Match[];
  unreadNewsCount: number;
  homePriorityData: any;
  staff: boolean;
  onSelectTab: (tab: any) => void;
  onOpenModalAction: (actionId: string) => void;
  openMatch: (match: Match, initial?: "summary" | "attendance" | "lineup" | "events" | "mvp", placement?: "home" | "overlay") => void;
  openPlayerProfile: (player: Player) => void;
  onSetMatchAttendance: (matchId: string, playerId: string, status: "yes" | "no" | "maybe") => Promise<void>;
  collectionSnapshot?: CollectionState;
  careerViewModel?: CareerViewModel | null;
}

type CollectionState = {
  status: "loading" | "available" | "empty" | "error" | "restricted";
  owned: number;
  total: number | null;
  unopenedPacks: number;
  featuredPlayerId: string | null;
  rarity: string | null;
};

const EMPTY_COLLECTION: CollectionState = {
  status: "loading",
  owned: 0,
  total: null,
  unopenedPacks: 0,
  featuredPlayerId: null,
  rarity: null,
};

function dateLabel(value?: string | null) {
  if (!value) return "Termin do ustalenia";
  return new Date(`${value}T12:00:00`).toLocaleDateString("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function TeamCrest({ team }: { team: string }) {
  const src = getTeamLogo(team);
  if (src) return <img className="e5-team-crest" src={src} alt={`Herb ${formatTeamName(team)}`} loading="lazy" decoding="async" />;
  const initials = team.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <span className="e5-team-crest e5-team-crest-fallback" aria-label={formatTeamName(team)}>{initials || "KL"}</span>;
}

function statusLabel(status: string | null) {
  if (status === "yes" || status === "present") return "Obecność potwierdzona";
  if (status === "no" || status === "absent") return "Nieobecność zgłoszona";
  if (status === "maybe") return "Decyzja później";
  return "Wymaga deklaracji";
}

export default function DeltaEliteDashboard({
  profile,
  gameProfile,
  players,
  nextMatch,
  nextMatchCountdown,
  nextPresent,
  attendance,
  myChild,
  nextTraining,
  trainingSessions,
  stats,
  trainingPlayerStats,
  playerAchievements,
  recentMatches,
  unreadNewsCount,
  homePriorityData,
  staff,
  onSelectTab,
  onOpenModalAction,
  openMatch,
  openPlayerProfile,
  onSetMatchAttendance,
  collectionSnapshot,
  careerViewModel,
}: DeltaEliteDashboardProps) {
  const [collection, setCollection] = useState<CollectionState>(() => collectionSnapshot ?? EMPTY_COLLECTION);
  const [attendanceBusy, setAttendanceBusy] = useState(false);

  const careerSummary = useMemo(() => {
    return careerViewModel ? getDashboardCareerSummary(careerViewModel) : null;
  }, [careerViewModel]);

  useEffect(() => {
    let active = true;
    async function loadCollection() {
      if (collectionSnapshot) {
        setCollection(collectionSnapshot);
        return;
      }
      setCollection(EMPTY_COLLECTION);
      try {
        const response = await fetch("/api/cards/collection");
        if (!response.ok) {
          if (active) setCollection({ ...EMPTY_COLLECTION, status: response.status === 401 || response.status === 403 ? "restricted" : "error" });
          return;
        }
        const data = await response.json();
        const ownedCards = Array.isArray(data.userCards) ? data.userCards : [];
        const catalog = Array.isArray(data.allCards) ? data.allCards : [];
        const packs = Array.isArray(data.unopenedPacks) ? data.unopenedPacks : [];
        const featuredDefinition = ownedCards[0]?.card_definition || ownedCards[0]?.card || null;
        if (active) {
          setCollection({
            status: ownedCards.length ? "available" : "empty",
            owned: ownedCards.length,
            total: catalog.length || null,
            unopenedPacks: packs.length,
            featuredPlayerId: featuredDefinition?.player_id || featuredDefinition?.player?.id || null,
            rarity: featuredDefinition?.rarity || null,
          });
        }
      } catch {
        if (active) setCollection({ ...EMPTY_COLLECTION, status: "error" });
      }
    }
    void loadCollection();
    return () => { active = false; };
  }, [profile.id, collectionSnapshot]);

  const player = myChild || null;
  const matchStats = player ? stats[player.id] : null;
  const trainingStats = player ? trainingPlayerStats[player.id] : null;

  // Autorytatywne dane z Career Engine (jeśli dostępne) lub fallback na gameProfile (tylko w trybie legacy)
  const level = useMemo(() => {
    if (careerSummary) {
      if (careerSummary.isReady) {
        return {
          level: careerSummary.currentLevel,
          currentLevelXP: careerSummary.sportsXp,
          nextLevelXP: careerSummary.nextLevelTarget,
          progressPercent: careerSummary.levelProgressPercent,
          title: careerSummary.levelTitle,
        };
      }
      if (careerSummary.isEmpty) {
        return {
          level: 1,
          currentLevelXP: 0,
          nextLevelXP: 400,
          progressPercent: 0,
          title: "Nowicjusz",
        };
      }
      // W stanach restricted, unavailable, error, loading - BEZWZGLĘDNIE NIE używamy gameProfile,
      // aby nie wyciekły nieaktualne, fikcyjne lub cudze dane z innego profilu (IDOR / data leak protection)
      return null;
    }
    // Wyłącznie w trybie legacy (gdy Career Engine w ogóle nie jest podłączony do komponentu)
    return gameProfile?.levelInfo ?? null;
  }, [careerSummary, gameProfile]);

  const effectiveStreak = useMemo(() => {
    if (careerSummary) {
      if (careerSummary.isReady) return careerSummary.attendanceStreak;
      if (careerSummary.isEmpty) return 0;
      return null;
    }
    return typeof gameProfile?.activityStreak === "number" ? gameProfile.activityStreak : null;
  }, [careerSummary, gameProfile]);

  const unlockedAchievements = playerAchievements.filter(([, unlocked]) => unlocked);
  const nextAchievement = playerAchievements.find(([, unlocked]) => !unlocked) ?? null;
  const featuredCollectionPlayer = collection.featuredPlayerId
    ? players.find((item) => item.id === collection.featuredPlayerId) || null
    : null;

  const playerMatchAttendance = useMemo(() => {
    if (!player) return null;
    const rows = attendance.filter((item) => item.player_id === player.id && ["yes", "present", "no", "absent"].includes(item.status));
    if (!rows.length) return null;
    const present = rows.filter((item) => item.status === "yes" || item.status === "present").length;
    return Math.round((present / rows.length) * 100);
  }, [attendance, player]);

  const completedTrainings = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return trainingSessions.filter((session) => session.training_date <= today).length;
  }, [trainingSessions]);

  const trainingAttendancePercent = useMemo(() => {
    if (careerSummary && careerSummary.isReady) {
      return careerSummary.attendanceRatePercent;
    }
    return trainingStats && completedTrainings > 0
      ? Math.min(100, Math.round((trainingStats.sessions / completedTrainings) * 100))
      : null;
  }, [careerSummary, trainingStats, completedTrainings]);

  const childAttendanceStatus = player && nextMatch
    ? attendance.find((item) => item.match_id === nextMatch.id && item.player_id === player.id)?.status || null
    : null;

  const now = Date.now();
  const nextMatchAt = nextMatch
    ? new Date(`${nextMatch.match_date}T${(nextMatch.match_time || "12:00").slice(0, 5)}:00`).getTime()
    : null;
  const recentSameDay = !nextMatch
    ? recentMatches.find((item) => item.match_date === new Date().toISOString().slice(0, 10)) || null
    : null;
  const eventMatch = nextMatch || recentSameDay;
  const eventPhase = eventMatch?.status === "played"
    ? "after"
    : nextMatchAt !== null && now >= nextMatchAt - 15 * 60_000 && now <= nextMatchAt + 2 * 60 * 60_000
      ? "live"
      : "before";

  async function declareAttendance(status: "yes" | "no" | "maybe") {
    if (!nextMatch || !player || attendanceBusy) return;
    setAttendanceBusy(true);
    try {
      await onSetMatchAttendance(nextMatch.id, player.id, status);
    } finally {
      setAttendanceBusy(false);
    }
  }

  const quickActions = [
    { label: "Match Hub", description: "Mecze i wyniki", icon: Shield, tone: "match", action: () => onSelectTab("matches") },
    { label: "Centrum Treningowe", description: "Plan i obecność", icon: Dumbbell, tone: "training", action: () => onSelectTab("training") },
    { label: "Kolekcja", description: "Album i paczki", icon: Layers3, tone: "collection", action: () => onSelectTab("collection") },
    { label: "Road to Glory", description: "Profil i rozwój", icon: Trophy, tone: "club", action: () => player ? openPlayerProfile(player) : onSelectTab("mychild") },
    { label: "Fantasy", description: "Fantasy i typer", icon: Target, tone: "fantasy", action: () => onOpenModalAction("typer") },
    { label: "DELTA INFERNO", description: "Minigry i misje", icon: Flame, tone: "inferno", action: () => onOpenModalAction("game") },
  ] as const;

  return (
    <div className="e5-dashboard" data-testid="delta-elite-dashboard">
      <header className="e5-dashboard-intro">
        <div>
          <span className="e5-kicker">DELTA ELITE 5.0 · CENTRUM KARIERY</span>
          <h1>{player ? `Dzień dobry, ${player.display_name.split(" ")[0]}` : "Centrum drużyny DELTA"}</h1>
          <p>{player ? "Najważniejsze wydarzenie, rozwój i kolekcja w jednym miejscu." : "Najważniejsze informacje sportowe i organizacyjne zespołu."}</p>
        </div>
        <DeltaBadge variant="gold" size="sm">ROCZNIK 2018 · GM</DeltaBadge>
      </header>

      <DeltaHomePrioritySection
        priorityData={homePriorityData}
        unreadCount={unreadNewsCount}
        dailySpinAvailable={false}
        onNavigate={(targetTab) => targetTab === "notifications" ? onOpenModalAction("notifications") : onSelectTab(targetTab)}
      />

      <section className="e5-dashboard-primary" aria-label="Najważniejsze informacje">
        <article className={`e5-event-hero e5-event-${eventMatch ? "match" : nextTraining ? "training" : "empty"} e5-event-${eventPhase}`}>
          <div className="e5-event-backdrop" aria-hidden="true" />
          <div className="e5-event-content">
            {eventMatch ? (
              <>
                <div className="e5-event-topline">
                  <DeltaBadge variant={eventPhase === "live" ? "crimson" : eventPhase === "after" ? "muted" : "gold"} dot={eventPhase === "live"}>
                    {eventPhase === "live" ? "MECZ TRWA" : eventPhase === "after" ? "MECZ ZAKOŃCZONY" : "NAJBLIŻSZY MECZ"}
                  </DeltaBadge>
                  <span><Clock3 size={16} /> {eventPhase === "before" ? nextMatchCountdown : eventPhase === "live" ? "Na żywo" : "Podsumowanie dostępne"}</span>
                </div>

                <div className="e5-scoreboard">
                  <div className="e5-scoreboard-team"><TeamCrest team={eventMatch.home_team} /><strong>{formatTeamName(eventMatch.home_team)}</strong><small>Gospodarz</small></div>
                  <div className="e5-scoreboard-center">
                    {eventPhase === "after" ? <b>{eventMatch.home_score ?? "–"}:{eventMatch.away_score ?? "–"}</b> : <b>VS</b>}
                    <span>{eventMatch.round_no ? `Kolejka ${eventMatch.round_no}` : "Spotkanie DELTA"}</span>
                  </div>
                  <div className="e5-scoreboard-team"><TeamCrest team={eventMatch.away_team} /><strong>{formatTeamName(eventMatch.away_team)}</strong><small>Gość</small></div>
                </div>

                <div className="e5-event-meta">
                  <span><CalendarDays size={16} /> {dateLabel(eventMatch.match_date)} · {(eventMatch.match_time || "").slice(0, 5) || "godzina do ustalenia"}</span>
                  <span><MapPin size={16} /> {eventMatch.venue || "Miejsce do ustalenia"}</span>
                  {eventPhase === "before" && <span><Users size={16} /> Potwierdzonych: {nextPresent}/{players.length}</span>}
                </div>

                <div className="e5-event-actions">
                  {eventPhase === "before" && player ? (
                    <div className="e5-attendance-actions" aria-label="Deklaracja obecności">
                      <span className={`e5-attendance-status status-${childAttendanceStatus || "missing"}`}>{statusLabel(childAttendanceStatus)}</span>
                      <div>
                        <DeltaButton variant={childAttendanceStatus === "yes" || childAttendanceStatus === "present" ? "gold" : "secondary"} size="sm" touchTarget onClick={() => void declareAttendance("yes")} isLoading={attendanceBusy}><Check size={16} /> BĘDĘ</DeltaButton>
                        <DeltaButton variant={childAttendanceStatus === "no" || childAttendanceStatus === "absent" ? "danger" : "outline"} size="sm" touchTarget onClick={() => void declareAttendance("no")} disabled={attendanceBusy}><X size={16} /> NIE BĘDĘ</DeltaButton>
                      </div>
                    </div>
                  ) : <span className="e5-event-role-note"><UserCheck size={16} /> {staff ? "Zarządzanie kadrą dostępne w Match Hub" : "Informacje meczowe zespołu"}</span>}
                  <DeltaButton variant="primary" touchTarget onClick={() => openMatch(eventMatch, eventPhase === "before" ? "summary" : "events", "home")}>OTWÓRZ MATCH HUB <ChevronRight size={17} /></DeltaButton>
                </div>
              </>
            ) : nextTraining ? (
              <>
                <div className="e5-event-topline"><DeltaBadge variant="success" dot={nextTraining.isLive}>{nextTraining.isLive ? "TRENING TRWA" : "NAJBLIŻSZY TRENING"}</DeltaBadge><span><Clock3 size={16} /> {nextTraining.isLive ? "Na żywo" : dateLabel(nextTraining.session.training_date)}</span></div>
                <div className="e5-training-stage"><span><Dumbbell size={42} /></span><div><h2>{nextTraining.session.title || "Trening drużyny"}</h2><p>{(nextTraining.session.start_time || "").slice(0, 5) || "Godzina do ustalenia"}–{(nextTraining.session.end_time || "").slice(0, 5) || ""}</p></div></div>
                <div className="e5-event-meta"><span><MapPin size={16} /> {nextTraining.session.location || "Miejsce do ustalenia"}</span></div>
                <div className="e5-event-actions"><span className="e5-event-role-note"><UserCheck size={16} /> Deklaracja obecności w Centrum Treningowym</span><DeltaButton variant="gold" touchTarget onClick={() => onSelectTab("training")}>CENTRUM TRENINGOWE <ChevronRight size={17} /></DeltaButton></div>
              </>
            ) : (
              <DeltaStatusPanel title="Brak nadchodzących wydarzeń" description="Nowy mecz lub trening pojawi się tutaj po dodaniu do terminarza." icon={<CalendarDays size={34} />} action={<DeltaButton variant="outline" onClick={() => onSelectTab("calendar")}>OTWÓRZ KALENDARZ</DeltaButton>} />
            )}
          </div>
        </article>

        <aside className="e5-player-passport" aria-label="Player Passport">
          {player ? (
            careerSummary && careerSummary.isRestricted ? (
              <DeltaStatusPanel status="restricted" title="Paszport zastrzeżony" description={careerSummary.restrictedReason || "Brak uprawnień do tego profilu (ochrona danych dziecka)."} icon={<Shield size={34} />} />
            ) : careerSummary && careerSummary.isUnavailable ? (
              <DeltaStatusPanel status="unavailable" title="Paszport niedostępny" description={careerSummary.errorMessage || "Nie odnaleziono profilu zawodnika w Career Engine."} icon={<Shield size={34} />} />
            ) : careerSummary && careerSummary.status === "error" ? (
              <DeltaStatusPanel status="error" title="Błąd paszportu" description={careerSummary.errorMessage || "Wystąpił błąd podczas ładowania paszportu."} icon={<Shield size={34} />} />
            ) : (
              <>
                <div className="e5-player-photo"><PlayerPhoto playerId={player.id} /></div>
                <div className="e5-player-identity">
                  <span className="e5-kicker">PLAYER PASSPORT</span>
                  <h2>{player.display_name}</h2>
                  <div className="e5-player-meta"><span>#{player.shirt_number || "–"}</span><span>{player.position || "Zawodnik"}</span><span>Rocznik 2018</span></div>
                  {level ? (
                    <div className="e5-xp-row"><DeltaProgressRing value={level.progressPercent} label="Postęp do kolejnego poziomu" size={74}><strong>{level.level}</strong></DeltaProgressRing><div><small>{level.title}</small><b>{level.currentLevelXP}/{level.nextLevelXP} XP</b><span>{level.progressPercent}% do kolejnego poziomu</span></div></div>
                  ) : <div className="e5-unavailable-note">Postęp XP jest obecnie niedostępny.</div>}
                  <div className="e5-badge-row" aria-label="Ostatnie osiągnięcia">
                    {unlockedAchievements.slice(-3).map(([name]) => <span key={name}><Medal size={14} /> {name}</span>)}
                    {!unlockedAchievements.length && <span><Award size={14} /> Pierwsze osiągnięcie czeka</span>}
                  </div>
                  <DeltaButton variant="outline" size="sm" touchTarget onClick={() => openPlayerProfile(player)}>OTWÓRZ PROFIL <ChevronRight size={15} /></DeltaButton>
                </div>
              </>
            )
          ) : (
            <DeltaStatusPanel status="restricted" title="Player Passport niedostępny" description="To konto nie ma przypisanego zawodnika. Widok drużynowy pozostaje aktywny." icon={<Shield size={34} />} />
          )}
        </aside>
      </section>

      <section className="e5-kpi-grid" aria-label="Statystyki zawodnika">
        <DeltaStatTile label="Mecze" value={matchStats?.m ?? "—"} trend={matchStats ? `${matchStats.starts} w pierwszym składzie` : "Brak przypisanego zawodnika"} experience="match" icon={<Shield size={19} />} />
        <DeltaStatTile label="Treningi" value={trainingStats?.sessions ?? "—"} trend={trainingStats ? `Seria: ${trainingStats.attendanceStreak}` : "Brak danych"} experience="training" icon={<Dumbbell size={19} />} />
        <DeltaStatTile label="Frekwencja meczowa" value={playerMatchAttendance === null ? "—" : `${playerMatchAttendance}%`} trend={playerMatchAttendance === null ? "Brak zakończonych deklaracji" : "Na podstawie zapisanych obecności"} experience="club" icon={<UserCheck size={19} />} />
        <DeltaStatTile label="Frekwencja treningowa" value={trainingAttendancePercent === null ? "—" : `${trainingAttendancePercent}%`} trend={trainingAttendancePercent === null ? "Brak zakończonych treningów" : `${trainingStats?.sessions || 0}/${completedTrainings} treningów`} experience="training" icon={<Target size={19} />} />
      </section>

      <section className="e5-secondary-grid">
        <article className="e5-road-panel">
          <div className="e5-section-heading"><div><span className="e5-kicker">ROAD TO GLORY</span><h2>Rozwój zawodnika</h2></div><Trophy size={25} /></div>
          {player ? (
            careerSummary && careerSummary.isRestricted ? (
              <DeltaStatusPanel status="restricted" title="Dostęp Ograniczony (IDOR)" description={careerSummary.restrictedReason || "Profil zawodnika wymaga autoryzacji rodzica lub trenera klubu DELTA."} />
            ) : careerSummary && careerSummary.isUnavailable ? (
              <DeltaStatusPanel status="unavailable" title="Rozwój niedostępny" description={careerSummary.errorMessage || "Nie odnaleziono profilu zawodnika w silniku kariery."} />
            ) : careerSummary && careerSummary.status === "error" ? (
              <DeltaStatusPanel status="error" title="Błąd silnika kariery" description={careerSummary.errorMessage || "Nie udało się pobrać danych rozwoju."} />
            ) : (
              <>
                <div className="e5-road-level">
                  <div>
                    <small>AKTUALNY POZIOM</small>
                    <strong>{level ? `${level.level} · ${level.title}` : "Dane XP niedostępne"}</strong>
                    {careerSummary && careerSummary.isReady && (
                      <span style={{ display: "block", color: "#fbbf24", fontSize: "0.75rem", marginTop: "2px", fontWeight: 600 }}>
                        {careerSummary.sportsXp} Sports XP (Zweryfikowane)
                      </span>
                    )}
                  </div>
                  {typeof effectiveStreak === "number" && (
                    <DeltaBadge variant="crimson"><Flame size={13} /> {effectiveStreak} dni aktywności</DeltaBadge>
                  )}
                </div>
                <div className="e5-road-track"><span style={{ width: `${level?.progressPercent ?? 0}%` }} /></div>
                <div className="e5-road-milestones">
                  <div>
                    <Award size={18} /><span>Osiągnięcia</span>
                    <b>{careerSummary && careerSummary.isReady ? `${careerSummary.recentAchievements.length} odblokowane` : `${unlockedAchievements.length}/${playerAchievements.length}`}</b>
                  </div>
                  <div>
                    <Zap size={18} /><span>Następny cel</span>
                    <b>{careerSummary?.nextMilestone ? careerSummary.nextMilestone.title : nextAchievement ? `${nextAchievement[0]} · ${nextAchievement[2]}` : "Wszystkie cele zdobyte"}</b>
                  </div>
                  <div>
                    <UserCheck size={18} /><span>Aktywność</span>
                    <b>{careerSummary && careerSummary.isReady ? `${careerSummary.verifiedTrainingsCount} treningów` : trainingStats ? `${trainingStats.sessions} treningów` : "Brak danych"}</b>
                  </div>
                </div>
                <DeltaButton variant="gold" size="sm" touchTarget onClick={() => openPlayerProfile(player)}>ZOBACZ ROAD TO GLORY <ChevronRight size={15} /></DeltaButton>
              </>
            )
          ) : <DeltaStatusPanel status="restricted" title="Rozwój niedostępny" description="Road to Glory wymaga przypisanego profilu zawodnika." />}
        </article>

        <article className={`e5-collection-panel rarity-${collection.rarity || "base"}`}>
          <div className="e5-section-heading"><div><span className="e5-kicker">PREMIUM COLLECTION</span><h2>Twój cyfrowy album</h2></div><Sparkles size={25} /></div>
          {collection.status === "loading" ? (
            <div className="e5-collection-loading"><DeltaSkeleton variant="card" width="112px" height="154px" /><div><DeltaSkeleton variant="text" width="140px" /><DeltaSkeleton variant="text" width="100px" /></div></div>
          ) : collection.status === "error" || collection.status === "restricted" ? (
            <DeltaStatusPanel status={collection.status} title={collection.status === "restricted" ? "Kolekcja zastrzeżona" : "Nie udało się wczytać kolekcji"} description="Pozostałe moduły dashboardu działają normalnie. Spróbuj ponownie w Kolekcji." />
          ) : (
            <div className="e5-collection-content">
              <div className="e5-card-preview">
                {featuredCollectionPlayer ? <PlayerCard player={featuredCollectionPlayer} size="sm" interactive={false} showFlip={false} stats={stats[featuredCollectionPlayer.id]} /> : <div className="e5-card-placeholder"><Shield size={34} /><span>PIERWSZA KARTA CZEKA</span></div>}
              </div>
              <div className="e5-collection-summary">
                <div><small>KARTY W ALBUMIE</small><strong>{collection.owned}{collection.total ? ` / ${collection.total}` : ""}</strong></div>
                {collection.total ? <div className="e5-album-progress"><span style={{ width: `${Math.min(100, Math.round(collection.owned / collection.total * 100))}%` }} /></div> : null}
                <div className="e5-pack-count"><Gift size={18} /><span>Paczki do otwarcia</span><b>{collection.unopenedPacks}</b></div>
                <DeltaButton variant={collection.unopenedPacks ? "primary" : "outline"} touchTarget onClick={() => onSelectTab("collection")}>{collection.unopenedPacks ? "OTWÓRZ PACZKĘ" : "PRZEJDŹ DO KOLEKCJI"} <ChevronRight size={15} /></DeltaButton>
              </div>
            </div>
          )}
        </article>
      </section>

      <section className="e5-quick-section" aria-label="Szybkie akcje">
        <div className="e5-section-heading"><div><span className="e5-kicker">SZYBKI DOSTĘP</span><h2>Twoja piłkarska strefa</h2></div><Gamepad2 size={25} /></div>
        <div className="e5-quick-grid">
          {quickActions.map(({ label, description, icon: Icon, tone, action }) => (
            <button key={label} type="button" className={`e5-quick-action tone-${tone}`} onClick={action}>
              <span><Icon size={22} /></span><div><strong>{label}</strong><small>{description}</small></div><ChevronRight size={17} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
