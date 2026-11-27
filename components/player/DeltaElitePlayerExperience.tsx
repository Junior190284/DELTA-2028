"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Shield,
  Award,
  Trophy,
  Zap,
  Calendar,
  Flame,
  Star,
  Activity,
  Layers,
  Lock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  User,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles
} from "lucide-react";
import type {
  CareerViewModel,
  CareerTimelineEvent,
  CareerAchievementItem,
  PersonalRecordItem
} from "@/types/careerViewModel";
import "./delta-elite-player.css";

export interface DeltaElitePlayerExperienceProps {
  career: CareerViewModel;
  userRole?: "parent" | "coach" | "player" | "admin";
  onTabChange?: (tab: string) => void;
}

export function DeltaElitePlayerExperience({
  career,
  userRole = "parent",
  onTabChange
}: DeltaElitePlayerExperienceProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "locker" | "passport" | "timeline" | "achievements" | "records">("overview");

  const { availability, playerIdentity, overview, trainingStats, officialMatchStats, personalRecords, timeline, achievements, milestones } = career;

  // 1. Obsługa stanów niedostępności, ograniczenia ról i błędów
  if (!availability.isReady) {
    if (availability.status === "restricted") {
      return (
        <div className="e5-player-container">
          <section className="e5-player-status-panel">
            <div className="e5-status-icon-box restricted">
              <Lock size={32} />
            </div>
            <h2 className="e5-status-title">Dostęp Ograniczony (Strefa Chroniona)</h2>
            <p className="e5-status-desc">
              {availability.restrictedReason || "Profil zawodnika wymaga autoryzacji rodzica lub trenera klubu DELTA. Dane wrażliwe są ukryte."}
            </p>
          </section>
        </div>
      );
    }

    if (availability.status === "empty") {
      return (
        <div className="e5-player-container">
          <section className="e5-player-status-panel">
            <div className="e5-status-icon-box empty">
              <Sparkles size={32} />
            </div>
            <h2 className="e5-status-title">Rozpocznij Swoją Drogę Do Chwały</h2>
            <p className="e5-status-desc">
              Profil zawodnika został utworzony. Pierwsze zweryfikowane mecze, treningi oraz osiągnięcia sportowe pojawią się po udziale w pierwszych zajęciach.
            </p>
          </section>
        </div>
      );
    }

    if (availability.status === "loading") {
      return (
        <div className="e5-player-container">
          <section className="e5-player-status-panel">
            <div className="e5-status-icon-box empty">
              <Activity size={32} />
            </div>
            <h2 className="e5-status-title">Ładowanie Paszportu Sportowego...</h2>
            <p className="e5-status-desc">Pobieranie zweryfikowanych danych kariery zawodnika.</p>
          </section>
        </div>
      );
    }

    if (availability.status === "unavailable") {
      return (
        <div className="e5-player-container">
          <section className="e5-player-status-panel">
            <div className="e5-status-icon-box empty">
              <HelpCircle size={32} />
            </div>
            <h2 className="e5-status-title">Profil Niedostępny</h2>
            <p className="e5-status-desc">
              {availability.errorMessage || "Nie odnaleziono danych kariery dla tego zawodnika w systemie DELTA."}
            </p>
          </section>
        </div>
      );
    }

    if (availability.status === "error") {
      return (
        <div className="e5-player-container">
          <section className="e5-player-status-panel">
            <div className="e5-status-icon-box restricted">
              <AlertCircle size={32} />
            </div>
            <h2 className="e5-status-title">Błąd Silnika Kariery</h2>
            <p className="e5-status-desc">
              {availability.errorMessage || "Wystąpił nieoczekiwany błąd podczas ładowania profilu zawodnika."}
            </p>
          </section>
        </div>
      );
    }
  }

  const { progression } = overview;

  return (
    <div className="e5-player-container" data-testid="delta-elite-player-experience">
      {/* P5.1 CINEMATIC PLAYER HERO */}
      <section className="e5-player-hero" aria-label="Profil Zawodnika">
        <div className="e5-player-hero-content">
          <div className="e5-player-identity-main">
            <div className="e5-player-avatar-stage" aria-label="Zdjęcie lub avatar zawodnika">
              {playerIdentity.photoUrl ? (
                <Image
                  src={playerIdentity.photoUrl}
                  alt={playerIdentity.displayName}
                  width={96}
                  height={96}
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div className="e5-player-avatar-text">
                  {playerIdentity.displayName ? playerIdentity.displayName[0] : "D"}
                </div>
              )}
            </div>

            <div className="e5-player-hero-details">
              <div className="e5-player-name-row">
                <h1 className="e5-player-name">{playerIdentity.displayName}</h1>
                {playerIdentity.shirtNumber !== null && (
                  <span className="e5-player-shirt-badge" title="Numer na koszulce">
                    #{playerIdentity.shirtNumber}
                  </span>
                )}
              </div>

              <div className="e5-player-meta-row">
                <div className="e5-player-club-tag">
                  <Shield size={16} color="#e11d48" />
                  <span>{playerIdentity.currentClub.clubName}</span>
                </div>
                <span>•</span>
                <span>{playerIdentity.ageCategory || "Rocznik 2018"}</span>
                {playerIdentity.position && (
                  <>
                    <span>•</span>
                    <span>{playerIdentity.position}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Szybkie przełączanie widoków P5 */}
          <div className="e5-player-hero-actions" role="tablist" aria-label="Sekcje profilu zawodnika">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "overview"}
              className={`e5-mode-toggle-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => { setActiveTab("overview"); onTabChange?.("overview"); }}
            >
              <TrendingUp size={16} /> Przegląd
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "locker"}
              className={`e5-mode-toggle-btn ${activeTab === "locker" ? "active" : ""}`}
              onClick={() => { setActiveTab("locker"); onTabChange?.("locker"); }}
            >
              <User size={16} /> Szatnia
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "passport"}
              className={`e5-mode-toggle-btn ${activeTab === "passport" ? "active" : ""}`}
              onClick={() => { setActiveTab("passport"); onTabChange?.("passport"); }}
            >
              <Award size={16} /> Paszport
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "timeline"}
              className={`e5-mode-toggle-btn ${activeTab === "timeline" ? "active" : ""}`}
              onClick={() => { setActiveTab("timeline"); onTabChange?.("timeline"); }}
            >
              <Calendar size={16} /> Oś Czasu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "achievements"}
              className={`e5-mode-toggle-btn ${activeTab === "achievements" ? "active" : ""}`}
              onClick={() => { setActiveTab("achievements"); onTabChange?.("achievements"); }}
            >
              <Trophy size={16} /> Odznaki
            </button>
          </div>
        </div>
      </section>

      {/* P5.4 ROAD TO GLORY & STADIUM PROGRESSION */}
      <section className="e5-road-card" aria-label="Postęp Drogi do Chwały">
        <div className="e5-road-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <span className="e5-level-badge-large">
              <Zap size={18} /> POZIOM {progression.playerLevel}
            </span>
            <div className="e5-stadium-tier-name">
              <Trophy size={18} color="#f59e0b" />
              <span>{progression.stadiumTierName}</span>
            </div>
          </div>
          <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>
            Łącznie: <strong>{progression.totalSportsXp} Sports XP</strong>
          </div>
        </div>

        <div className="e5-xp-progress-bar-wrap">
          <div className="e5-xp-bar-track" role="progressbar" aria-valuenow={progression.levelProgressPercent} aria-valuemin={0} aria-valuemax={100}>
            <div className="e5-xp-bar-fill" style={{ width: `${Math.min(100, Math.max(0, progression.levelProgressPercent))}%` }} />
          </div>
          <div className="e5-xp-bar-labels">
            <span>{progression.currentLevelXp} XP w obecnym poziomie</span>
            <span>Pozostało {progression.xpNeededForNextLevel} XP do kolejnego poziomu</span>
          </div>
        </div>
      </section>

      {/* P5.6 SPORT INTEGRITY STATS (ŚCIŚLE ROZDZIELONE MECZE I TRENINGI) */}
      <section className="e5-stats-grid" aria-label="Kluczowe Wskaźniki Sportowe">
        <div className="e5-stat-card highlight">
          <span className="e5-stat-card-label">Oficjalne Mecze</span>
          <span className="e5-stat-card-val">{officialMatchStats.playedMatchesCount}</span>
          <span className="e5-stat-card-sub">Zweryfikowane (+60 XP/mecz)</span>
        </div>

        <div className="e5-stat-card highlight">
          <span className="e5-stat-card-label">Zweryfikowane Treningi</span>
          <span className="e5-stat-card-val">{trainingStats.verifiedAttendanceCount}</span>
          <span className="e5-stat-card-sub">Obecność trenera (+40 XP)</span>
        </div>

        <div className="e5-stat-card">
          <span className="e5-stat-card-label">Frekwencja Treningowa</span>
          <span className="e5-stat-card-val">{trainingStats.attendanceRatePercent}%</span>
          <span className="e5-stat-card-sub">Seria: {trainingStats.attendanceStreak} z rzędu</span>
        </div>

        <div className="e5-stat-card">
          <span className="e5-stat-card-label">Oficjalne Gole</span>
          <span className="e5-stat-card-val">{officialMatchStats.goals}</span>
          <span className="e5-stat-card-sub">Asysty: {officialMatchStats.assists}</span>
        </div>
      </section>

      {/* P5.2 PERSONAL LOCKER ROOM (WIDOK SZATNI) */}
      {activeTab === "locker" && (
        <section className="e5-locker-room-grid" aria-label="Szatnia Zawodnika">
          <div className="e5-locker-stall">
            <div className="e5-locker-jersey-hanger">
              <span className="e5-jersey-number">{playerIdentity.shirtNumber ?? 10}</span>
              <span className="e5-jersey-name">{playerIdentity.displayName.split(" ")[0]}</span>
            </div>
            <div className="e5-locker-details">
              <div className="e5-locker-info-pill">
                <span>Klub</span>
                <strong>{playerIdentity.currentClub.clubName}</strong>
              </div>
              <div className="e5-locker-info-pill">
                <span>Rola w szatni</span>
                <strong>{officialMatchStats.captainMatchesCount > 0 ? "Kapitan Zespołu" : "Zawodnik Podstawowy"}</strong>
              </div>
              <div className="e5-locker-info-pill">
                <span>Status Gotowości</span>
                <strong style={{ color: "#10b981" }}>Aktywny / Zweryfikowany</strong>
              </div>
            </div>
          </div>

          <div className="e5-passport-card">
            <h2 className="e5-section-title">
              <Shield size={20} color="#e11d48" /> Wyposażenie i Przygotowanie Do Gry
            </h2>
            <div className="e5-passport-grid">
              <div className="e5-passport-item">
                <span className="e5-passport-label">Główny Strój Meczowy</span>
                <span className="e5-passport-value">Czerwono-Czarny DELTA</span>
              </div>
              <div className="e5-passport-item">
                <span className="e5-passport-label">Strój Treningowy</span>
                <span className="e5-passport-value">Granatowy Komplets</span>
              </div>
              <div className="e5-passport-item">
                <span className="e5-passport-label">Obuwie i Ochraniacze</span>
                <span className="e5-passport-value">Obowiązkowe Korki / Turfy</span>
              </div>
              <div className="e5-passport-item">
                <span className="e5-passport-label">Deklaracje RSVP</span>
                <span className="e5-passport-value">{trainingStats.rsvpYesCount} zgłoszonych (0 XP)</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* P5.3 PLAYER PASSPORT */}
      {activeTab === "passport" && (
        <section className="e5-passport-card" aria-label="Paszport Sportowy Zawodnika">
          <h2 className="e5-section-title">
            <Award size={20} color="#f59e0b" /> Paszport Sportowy Zawodnika (Sport Passport)
          </h2>
          <div className="e5-passport-grid">
            <div className="e5-passport-item">
              <span className="e5-passport-label">Identyfikator Licencji</span>
              <span className="e5-passport-value">{playerIdentity.playerId}</span>
            </div>
            <div className="e5-passport-item">
              <span className="e5-passport-label">Przynależność Klubowa</span>
              <span className="e5-passport-value">{playerIdentity.currentClub.clubName}</span>
            </div>
            <div className="e5-passport-item">
              <span className="e5-passport-label">Dyscyplina</span>
              <span className="e5-passport-value">Piłka Nożna (PZPN)</span>
            </div>
            <div className="e5-passport-item">
              <span className="e5-passport-label">Kategoria Wiekowa</span>
              <span className="e5-passport-value">{playerIdentity.ageCategory || "Rocznik 2018 (Skrzaty)"}</span>
            </div>
            <div className="e5-passport-item">
              <span className="e5-passport-label">Paszport Multiklubowy</span>
              <span className="e5-passport-value">
                {playerIdentity.sportPassport.isMultiClubReady ? "Gotowy do wymiany" : "Standardowy PZPN"}
              </span>
            </div>
            <div className="e5-passport-item">
              <span className="e5-passport-label">Zarejestrowane Sezony</span>
              <span className="e5-passport-value">{playerIdentity.sportPassport.totalRegisteredSeasons || 1}</span>
            </div>
          </div>
        </section>
      )}

      {/* P5.5 CAREER TIMELINE */}
      {activeTab === "timeline" && (
        <section className="e5-passport-card" aria-label="Chronologiczna Oś Czasu Kariery">
          <h2 className="e5-section-title">
            <Calendar size={20} color="#3b82f6" /> Oś Czasu Kariery (Sport Timeline)
          </h2>
          <div className="e5-timeline-list">
            {timeline.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Brak zarejestrowanych wydarzeń na osi czasu.</p>
            ) : (
              timeline.map((evt) => (
                <div
                  key={evt.id}
                  className={`e5-timeline-item ${
                    evt.category === "official_match"
                      ? "match"
                      : evt.category === "training_session"
                      ? "training"
                      : "milestone"
                  }`}
                >
                  <div className="e5-timeline-icon">
                    {evt.category === "official_match" ? (
                      <Shield size={18} color="#e11d48" />
                    ) : evt.category === "training_session" ? (
                      <Activity size={18} color="#3b82f6" />
                    ) : (
                      <Trophy size={18} color="#f59e0b" />
                    )}
                  </div>
                  <div className="e5-timeline-content">
                    <div className="e5-timeline-title-row">
                      <span className="e5-timeline-title">{evt.title}</span>
                      <span className="e5-timeline-date">{evt.date}</span>
                    </div>
                    <span className="e5-timeline-sub">{evt.subtitle}</span>
                    {evt.xpEarned > 0 && (
                      <div style={{ marginTop: "4px" }}>
                        <span className="e5-timeline-xp-badge">+{evt.xpEarned} Sports XP</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* P5.7 ACHIEVEMENT GALLERY */}
      {activeTab === "achievements" && (
        <section className="e5-achievements-vault" aria-label="Skarbiec Osiągnięć i Odznak">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <h2 className="e5-section-title">
              <Trophy size={20} color="#f59e0b" /> Skarbiec Osiągnięć Sportowych
            </h2>
            <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>
              Odblokowano: <strong>{achievements.unlockedCount} / {achievements.totalCount}</strong> ({achievements.completionPercent}%)
            </div>
          </div>

          <div className="e5-achievements-grid">
            {achievements.all.map((ach) => (
              <div
                key={ach.id}
                className={`e5-achievement-card ${ach.isUnlocked ? "unlocked" : "locked"}`}
              >
                <div className="e5-achievement-icon-box">
                  {ach.isUnlocked ? <Trophy size={20} /> : <Lock size={20} color="#64748b" />}
                </div>
                <div className="e5-achievement-info">
                  <div className="e5-achievement-name">{ach.name}</div>
                  <div className="e5-achievement-desc">{ach.description}</div>
                  <div className="e5-achievement-prog-bar">
                    <div
                      className="e5-achievement-prog-fill"
                      style={{ width: `${Math.min(100, Math.max(0, ach.progressPercent))}%` }}
                    />
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "2px" }}>
                    {ach.isUnlocked ? "Odblokowano!" : `Postęp: ${ach.currentValue} / ${ach.targetValue}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* P5.8 PERSONAL RECORDS (WIDOK DOMYŚLNY W PRZEGLĄDZIE) */}
      {(activeTab === "overview" || activeTab === "records") && (
        <section className="e5-passport-card" aria-label="Oficjalne Rekordy Osobiste">
          <h2 className="e5-section-title">
            <Star size={20} color="#f59e0b" /> Oficjalne Rekordy Osobiste Zawodnika
          </h2>
          <div className="e5-stats-grid">
            <div className="e5-stat-card">
              <span className="e5-stat-card-label">{personalRecords.mostGoalsSingleMatch.title}</span>
              <span className="e5-stat-card-val">{personalRecords.mostGoalsSingleMatch.formattedValue}</span>
              <span className="e5-stat-card-sub">{personalRecords.mostGoalsSingleMatch.opponentOrContext || "Oficjalny mecz"}</span>
            </div>

            <div className="e5-stat-card">
              <span className="e5-stat-card-label">{personalRecords.longestAttendanceStreak.title}</span>
              <span className="e5-stat-card-val">{personalRecords.longestAttendanceStreak.formattedValue}</span>
              <span className="e5-stat-card-sub">Zweryfikowane treningi</span>
            </div>

            <div className="e5-stat-card">
              <span className="e5-stat-card-label">{personalRecords.totalCaptainAppearances.title}</span>
              <span className="e5-stat-card-val">{personalRecords.totalCaptainAppearances.formattedValue}</span>
              <span className="e5-stat-card-sub">Z opaską kapitana</span>
            </div>

            <div className="e5-stat-card">
              <span className="e5-stat-card-label">{personalRecords.totalCareerGoals.title}</span>
              <span className="e5-stat-card-val">{personalRecords.totalCareerGoals.formattedValue}</span>
              <span className="e5-stat-card-sub">Bramki ligowe i pucharowe</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default DeltaElitePlayerExperience;
