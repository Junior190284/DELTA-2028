"use client";

import React, { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  Trophy,
  Shield,
  Star,
  Users,
  Flame,
  Clock,
  Sparkles,
  ArrowRightLeft,
  ChevronRight,
  Crown,
  CheckCircle2,
  Lock,
  Unlock,
  Layers,
  Award,
  Zap,
  HelpCircle,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import "./delta-elite-fantasy.css";

export interface FantasySquadPlayer {
  id: string;
  name: string;
  club: string;
  rating: number;
  formPoints: number;
  gameweekPoints: number;
  isCaptain: boolean;
  isViceCaptain: boolean;
}

export interface FantasyLeagueTeam {
  rank: number;
  managerName: string;
  teamName: string;
  gameweekPoints: number;
  totalPoints: number;
}

export interface DeltaEliteFantasyExperienceProps {
  managerName?: string;
  teamName?: string;
  totalPoints?: number;
  gameweekNumber?: number;
  deadlineString?: string;
  isLocked?: boolean;
  startingPlayers: FantasySquadPlayer[]; // Dokładnie 6 zawodników
  benchPlayers: FantasySquadPlayer[];    // Dokładnie 2 zawodników
  leagueStandings?: FantasyLeagueTeam[];
  onSetCaptain?: (playerId: string) => void;
  onSwapPlayer?: (startingId: string, benchId: string) => void;
  onActivateChip?: (chip: "BENCH_BOOST" | "TRAINING_BOOST") => void;
}

export function DeltaEliteFantasyExperience({
  managerName = "Trener Tomasz",
  teamName = "DELTA Młode Wilki 2018",
  totalPoints = 342,
  gameweekNumber = 9,
  deadlineString = "Sobota 10:45",
  isLocked = false,
  startingPlayers = [],
  benchPlayers = [],
  leagueStandings = [],
  onSetCaptain,
  onSwapPlayer,
  onActivateChip
}: DeltaEliteFantasyExperienceProps) {
  const [activeTab, setActiveTab] = useState<"squad" | "transfers" | "standings" | "cup">("squad");
  const [activeChip, setActiveChip] = useState<"NONE" | "BENCH_BOOST" | "TRAINING_BOOST">("NONE");
  const [selectedStartingId, setSelectedStartingId] = useState<string | null>(null);

  // Wyliczenie punktów kolejki (kapitan x2)
  const gameweekTotalPoints = useMemo(() => {
    let pts = startingPlayers.reduce((acc, p) => acc + (p.isCaptain ? p.gameweekPoints * 2 : p.gameweekPoints), 0);
    if (activeChip === "BENCH_BOOST") {
      pts += benchPlayers.reduce((acc, p) => acc + p.gameweekPoints, 0);
    }
    return pts;
  }, [startingPlayers, benchPlayers, activeChip]);

  const handleChipClick = (chip: "BENCH_BOOST" | "TRAINING_BOOST") => {
    if (isLocked) return;
    const nextChip = activeChip === chip ? "NONE" : chip;
    setActiveChip(nextChip);
    if (nextChip !== "NONE") {
      onActivateChip?.(nextChip);
    }
  };

  const handlePlayerClick = (p: FantasySquadPlayer, isBench: boolean) => {
    if (isLocked) return;

    if (!isBench) {
      if (selectedStartingId === p.id) {
        // Kliknięcie tego samego -> ustawienie jako kapitan
        onSetCaptain?.(p.id);
        setSelectedStartingId(null);
      } else {
        setSelectedStartingId(p.id);
      }
    } else {
      // Kliknięcie rezerwowego, gdy wybrany jest gracz z podstawy -> zamiana (swap)
      if (selectedStartingId) {
        onSwapPlayer?.(selectedStartingId, p.id);
        setSelectedStartingId(null);
      }
    }
  };

  return (
    <div className="e5-fantasy-container" data-testid="delta-elite-fantasy-experience">
      {/* P7.1 FANTASY HERO & MANAGER PROFILE */}
      <section className="e5-fantasy-hero" aria-label="Centrum Fantasy Menedżera">
        <div className="e5-fantasy-hero-content">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span className="e5-fantasy-badge-glow">
              <Trophy size={14} /> DELTA FANTASY LEAGUE 2026/2027
            </span>
            <h1 className="e5-fantasy-title">{teamName}</h1>
            <p className="e5-fantasy-subtitle">
              Menedżer: <strong>{managerName}</strong> • Kadra: 8 unikalnych zawodników (6 w pierwszym składzie + 2 na ławce). Brak sztywnych pozycji.
            </p>
          </div>

          <div className="e5-fantasy-stat-group">
            <div className="e5-fantasy-stat-box gold">
              <span style={{ fontSize: "0.75rem", color: "#f59e0b", textTransform: "uppercase", fontWeight: 700 }}>
                Punkty Łączne
              </span>
              <span className="e5-fantasy-stat-val">{totalPoints} FP</span>
            </div>

            <div className="e5-fantasy-stat-box">
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700 }}>
                Kolejka {gameweekNumber}
              </span>
              <span className="e5-fantasy-stat-val">{gameweekTotalPoints} FP</span>
            </div>
          </div>
        </div>
      </section>

      {/* GAMEWEEK DEADLINE & CHIPS BAR */}
      <section className="e5-gameweek-bar" aria-label="Pasek Kolejki i Bonusów">
        <div className="e5-deadline-timer">
          {isLocked ? <Lock size={18} color="#ef4444" /> : <Clock size={18} color="#f59e0b" />}
          <span>{isLocked ? "Składy zablokowane na tę kolejkę" : `Zamrożenie składów: ${deadlineString}`}</span>
        </div>

        <div className="e5-chip-btn-group">
          <span style={{ fontSize: "0.8rem", color: "#94a3b8", marginRight: "4px" }}>Dostępne Bonusy:</span>
          <button
            type="button"
            className={`e5-chip-btn ${activeChip === "BENCH_BOOST" ? "active" : ""}`}
            onClick={() => handleChipClick("BENCH_BOOST")}
            disabled={isLocked}
          >
            <Sparkles size={14} /> Bench Boost
          </button>
          <button
            type="button"
            className={`e5-chip-btn ${activeChip === "TRAINING_BOOST" ? "active" : ""}`}
            onClick={() => handleChipClick("TRAINING_BOOST")}
            disabled={isLocked}
          >
            <Flame size={14} /> Training Boost
          </button>
        </div>
      </section>

      {/* TABS NAVIGATION */}
      <nav className="e5-fantasy-nav-tabs" role="tablist" aria-label="Sekcje Fantasy">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "squad"}
          className={`e5-fantasy-tab-btn ${activeTab === "squad" ? "active" : ""}`}
          onClick={() => setActiveTab("squad")}
        >
          <Users size={16} /> Skład Meczowy (6+2)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "transfers"}
          className={`e5-fantasy-tab-btn ${activeTab === "transfers" ? "active" : ""}`}
          onClick={() => setActiveTab("transfers")}
        >
          <ArrowRightLeft size={16} /> Centrum Transferowe
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "standings"}
          className={`e5-fantasy-tab-btn ${activeTab === "standings" ? "active" : ""}`}
          onClick={() => setActiveTab("standings")}
        >
          <Trophy size={16} /> Tabela Ligi ({leagueStandings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "cup"}
          className={`e5-fantasy-tab-btn ${activeTab === "cup" ? "active" : ""}`}
          onClick={() => setActiveTab("cup")}
        >
          <Flame size={16} /> Puchar Inferno Cup (H2H)
        </button>
      </nav>

      {/* SQUAD BUILDER & TACTICAL PITCH */}
      {activeTab === "squad" && (
        <section className="e5-pitch-container" aria-label="Boisko Taktyczne Fantasy">
          <div className="e5-tactical-pitch">
            <div className="e5-pitch-lines" />
            <div className="e5-pitch-center-circle" />
            <div className="e5-pitch-center-line" />

            {/* PIERWSZA SZÓSTKA (6 ZAWODNIKÓW) */}
            <div className="e5-starting-six-grid">
              {startingPlayers.slice(0, 6).map((player) => (
                <div
                  key={player.id}
                  className="e5-player-pin"
                  onClick={() => handlePlayerClick(player, false)}
                >
                  <div className={`e5-player-pin-card ${player.isCaptain ? "captain" : ""}`}>
                    {player.isCaptain && <div className="e5-captain-badge">C</div>}
                    <Shield size={28} color={player.isCaptain ? "#f59e0b" : "#ffffff"} />
                    <span style={{ fontSize: "0.75rem", fontWeight: 800, marginTop: "4px", color: "#ffffff" }}>
                      {player.rating}
                    </span>
                  </div>
                  <span className="e5-player-pin-name">{player.name}</span>
                  <span className="e5-player-pin-points">
                    {player.isCaptain ? `${player.gameweekPoints * 2} FP (C)` : `${player.gameweekPoints} FP`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ŁAWKA REZERWOWYCH (DOKŁADNIE 2 ZAWODNIKÓW) */}
          <div className="e5-bench-card" aria-label="Ławka Rezerwowych">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#cbd5e1" }}>
                Ławka Rezerwowych (2 zawodników)
              </span>
              {activeChip === "BENCH_BOOST" && (
                <span style={{ fontSize: "0.75rem", color: "#f59e0b", fontWeight: 800 }}>
                  BENCH BOOST AKTYWNY — PUNKTY WLICZANE
                </span>
              )}
            </div>

            <div className="e5-bench-grid">
              {benchPlayers.slice(0, 2).map((player) => (
                <div
                  key={player.id}
                  className="e5-player-pin"
                  onClick={() => handlePlayerClick(player, true)}
                >
                  <div className="e5-player-pin-card" style={{ borderColor: "#64748b", background: "#0b101d" }}>
                    <Shield size={28} color="#94a3b8" />
                    <span style={{ fontSize: "0.75rem", fontWeight: 800, marginTop: "4px", color: "#94a3b8" }}>
                      {player.rating}
                    </span>
                  </div>
                  <span className="e5-player-pin-name">{player.name}</span>
                  <span className="e5-player-pin-points" style={{ color: activeChip === "BENCH_BOOST" ? "#f59e0b" : "#64748b" }}>
                    {player.gameweekPoints} FP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TRANSFERS CENTER */}
      {activeTab === "transfers" && (
        <section className="e5-bench-card" aria-label="Centrum Transferowe">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ArrowRightLeft size={20} color="#f59e0b" />
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>
              Rynek Transferowy Kolejki {gameweekNumber}
            </h2>
          </div>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0 }}>
            Wymieniaj zawodników w kadrze przed zamrożeniem kolejki. Każdy menedżer dysponuje 1 darmowym transferem na kolejkę.
          </p>

          <div style={{ padding: "16px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)", textAlign: "center" }}>
            <span style={{ fontSize: "0.9rem", color: "#cbd5e1" }}>
              Brak ograniczeń pozycyjnych — możesz dokonywać dowolnych rotacji w obrębie 8-osobowej kadry DELTA.
            </span>
          </div>
        </section>
      )}

      {/* LEAGUE STANDINGS */}
      {activeTab === "standings" && (
        <section className="e5-bench-card" aria-label="Tabela Ligi Fantasy">
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
            <Trophy size={20} color="#f59e0b" /> Oficjalna Tabela Ligi DELTA FANTASY
          </h2>
          <table className="e5-standings-table">
            <thead>
              <tr>
                <th>Poz.</th>
                <th>Drużyna / Menedżer</th>
                <th>Kolejka</th>
                <th>Punkty (FP)</th>
              </tr>
            </thead>
            <tbody>
              {leagueStandings.map((team) => (
                <tr key={team.rank}>
                  <td className={`e5-rank-number ${team.rank <= 3 ? "top" : ""}`}>#{team.rank}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: "#ffffff" }}>{team.teamName}</div>
                    <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{team.managerName}</div>
                  </td>
                  <td style={{ color: "#cbd5e1" }}>+{team.gameweekPoints}</td>
                  <td style={{ fontWeight: 800, color: "#f59e0b" }}>{team.totalPoints} FP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* INFERNO CUP (H2H) */}
      {activeTab === "cup" && (
        <section className="e5-bench-card" aria-label="Puchar Inferno Cup">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Flame size={20} color="#ef4444" />
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>
              Drabinka Turniejowa INFERNO CUP (H2H)
            </h2>
          </div>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0 }}>
            Pojedynki bezpośrednie (Head to Head) w ramach kolejki ligowej. Wyższy dorobek punktowy awansuje do kolejnej rundy pucharu.
          </p>

          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "24px 12px", background: "rgba(15, 23, 42, 0.6)", borderRadius: "8px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: "#ffffff" }}>{teamName}</div>
              <div style={{ fontSize: "1.25rem", color: "#f59e0b", fontWeight: 900 }}>{gameweekTotalPoints} FP</div>
            </div>
            <div style={{ fontWeight: 900, color: "#ef4444", fontSize: "1.2rem" }}>VS</div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: "#ffffff" }}>SEMP Menedżer Pro</div>
              <div style={{ fontSize: "1.25rem", color: "#94a3b8", fontWeight: 900 }}>42 FP</div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default DeltaEliteFantasyExperience;
