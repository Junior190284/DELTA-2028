/**
 * DELTA-052A — CAREER TIMELINE GENERATOR
 * 
 * Deterministyczna konstrukcja chronologicznej osi czasu zawodnika.
 * 
 * Wymagania:
 * 1. Każde zdarzenie musi posiadać stabilny identyfikator (brak duplikatów po ponownym przeliczeniu).
 * 2. Źródło, data, kategoria i właściwy timestamp.
 * 3. Brak zmyślonych dat (jeśli data jest nieznana, nie tworzymy fałszywych wpisów).
 * 4. Obsługa korekt historycznych (przeliczenie z nowymi danymi nadpisuje/zastępuje stan).
 */

import type { CareerTimelineEvent, TimelineEventCategory } from "./careerTypes.ts";

export interface TimelineMatchInput {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string | null;
  opponent?: string | null;
  location?: string | null;
  status: string; // "played", "scheduled", etc.
  homeScore?: number | null;
  awayScore?: number | null;
  attendanceStatus: string; // "present", "yes", "no", "absent"
  isStarter?: boolean;
  isCaptain?: boolean;
  goalsScored?: number;
  assists?: number;
}

export interface TimelineTrainingInput {
  id: string;
  date: string; // YYYY-MM-DD
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  title?: string | null;
  attendanceStatus: string; // "present", "yes", "no", "absent"
  isFinished: boolean;
}

export interface TimelineAchievementInput {
  id: string;
  name: string;
  description: string;
  unlockedAt: string; // ISO string lub YYYY-MM-DD
  rewardDp?: number;
  iconName?: string;
  rewardCardType?: string;
}

export interface TimelineCardInput {
  id: string;
  cardName: string;
  rarity: string;
  acquiredAt: string; // ISO string
  source?: string;
}

/**
 * Bezpiecznie parsuje datę do timestamp ms (Warsaw / Local fallback)
 */
function parseTimestamp(dateStr: string, timeStr?: string | null): number {
  try {
    const combined = timeStr ? `${dateStr}T${timeStr}:00` : `${dateStr}T12:00:00`;
    const d = new Date(combined);
    if (!Number.isNaN(d.getTime())) {
      return d.getTime();
    }
    const dSimple = new Date(dateStr);
    return !Number.isNaN(dSimple.getTime()) ? dSimple.getTime() : 0;
  } catch {
    return 0;
  }
}

/**
 * Buduje kompletną oś czasu kariery z deduplikacją
 */
export function buildCareerTimeline(params: {
  matches?: TimelineMatchInput[];
  trainings?: TimelineTrainingInput[];
  achievements?: TimelineAchievementInput[];
  cards?: TimelineCardInput[];
}): CareerTimelineEvent[] {
  const eventsMap = new Map<string, CareerTimelineEvent>();

  // 1. MECZE OFICJALNE
  (params.matches || []).forEach(m => {
    if (m.status !== "played" || m.attendanceStatus !== "present") {
      return; // Tylko potwierdzone występy meczowe
    }

    const stableId = `event-match-${m.id}`;
    const timestamp = parseTimestamp(m.date, m.time);

    let scoreStr: string | undefined;
    let result: "W" | "D" | "L" | undefined;
    if (m.homeScore != null && m.awayScore != null) {
      scoreStr = `${m.homeScore}:${m.awayScore}`;
      if (m.homeScore > m.awayScore) result = "W";
      else if (m.homeScore === m.awayScore) result = "D";
      else result = "L";
    }

    const opponentText = m.opponent ? `vs ${m.opponent}` : "Mecz ligowy DELTA";
    const details = [
      m.isCaptain ? "Opaska kapitana" : null,
      m.isStarter ? "Pierwszy skład" : "Rezerwowy",
      m.goalsScored && m.goalsScored > 0 ? `Gole: ${m.goalsScored}` : null,
      m.assists && m.assists > 0 ? `Asysty: ${m.assists}` : null
    ].filter(Boolean).join(" • ");

    eventsMap.set(stableId, {
      id: stableId,
      date: m.date,
      dateTime: m.time ? `${m.date}T${m.time}` : undefined,
      timestamp,
      category: "official_match",
      title: opponentText,
      subtitle: details || "Oficjalny mecz ligowy DELTA",
      source: "official_match",
      sourceId: m.id,
      xpEarned: 60, // Regulaminowe +60 XP za obecność na rozegranym meczu
      badgeLabel: "MECZ LIGOWY (+60 XP)",
      iconName: "CalendarDays",
      metadata: {
        score: scoreStr,
        opponent: m.opponent || undefined,
        result,
        goals: m.goalsScored || 0,
        assists: m.assists || 0,
        isCaptain: m.isCaptain || false,
        isStarter: m.isStarter || false,
        location: m.location || undefined
      }
    });
  });

  // 2. TRENINGI
  (params.trainings || []).forEach(t => {
    const timestamp = parseTimestamp(t.date, t.startTime);

    if (t.attendanceStatus === "present" && t.isFinished) {
      const stableId = `event-tr-${t.id}`;
      eventsMap.set(stableId, {
        id: stableId,
        date: t.date,
        dateTime: t.startTime ? `${t.date}T${t.startTime}` : undefined,
        timestamp,
        category: "training_session",
        title: t.title || "Trening zespołu",
        subtitle: `${t.startTime?.slice(0, 5) || "17:00"} • Obecność zatwierdzona przez trenera DELTA`,
        source: "training_attendance",
        sourceId: t.id,
        xpEarned: 40, // Regulaminowe +40 XP za zakończony trening
        badgeLabel: "TRENING (+40 XP)",
        iconName: "Zap",
        metadata: {
          location: t.location || undefined
        }
      });
    }
  });

  // 3. OSIĄGNIĘCIA
  (params.achievements || []).forEach(a => {
    if (!a.unlockedAt) return;
    const dateOnly = a.unlockedAt.slice(0, 10);
    const stableId = `event-ach-${a.id}`;
    const timestamp = parseTimestamp(dateOnly);

    eventsMap.set(stableId, {
      id: stableId,
      date: dateOnly,
      timestamp,
      category: "achievement_unlocked",
      title: a.name,
      subtitle: a.description,
      source: "user_achievements",
      sourceId: a.id,
      xpEarned: 0,
      dpEarned: a.rewardDp || 0,
      badgeLabel: `ODZNAKA (+${a.rewardDp || 0} DP)`,
      iconName: a.iconName || "Trophy",
      metadata: {
        cardName: a.rewardCardType
      }
    });
  });

  // 4. WYJĄTKOWE KARTY (RARE, GOLD, INFERNO, LEGEND)
  (params.cards || []).forEach(c => {
    const rarity = c.rarity?.toLowerCase();
    const isSpecial = ["rare", "gold", "matchday", "inferno", "legend"].includes(rarity);
    if (!isSpecial || !c.acquiredAt) return;

    const dateOnly = c.acquiredAt.slice(0, 10);
    const stableId = `event-card-${c.id}`;
    const timestamp = parseTimestamp(dateOnly);

    eventsMap.set(stableId, {
      id: stableId,
      date: dateOnly,
      timestamp,
      category: "card_acquisition",
      title: `Zdobyto kartę: ${c.cardName}`,
      subtitle: `Rzadkość: ${c.rarity.toUpperCase()} • Źródło: ${c.source || "Album"}`,
      source: "user_cards",
      sourceId: c.id,
      xpEarned: 0,
      badgeLabel: `KARTA ${c.rarity.toUpperCase()}`,
      iconName: "Award",
      metadata: {
        rarity: c.rarity,
        cardName: c.cardName
      }
    });
  });

  // Sortowanie: najnowsze na początku (malejąco według timestamp)
  return Array.from(eventsMap.values()).sort((a, b) => b.timestamp - a.timestamp);
}
