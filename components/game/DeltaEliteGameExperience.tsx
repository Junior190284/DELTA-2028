"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import {
  Flame,
  Swords,
  Trophy,
  Sparkles,
  RotateCw,
  Gift,
  Target,
  Shield,
  Star,
  Zap,
  CheckCircle2,
  Clock,
  ChevronRight,
  TrendingUp,
  Award,
  Users
} from "lucide-react";
import "./delta-elite-game.css";

export interface TyperMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  matchDate: string;
  userHomeScore: number | null;
  userAwayScore: number | null;
  isLocked: boolean;
  pointsEarned?: number;
}

export interface BattleFighter {
  id: string;
  name: string;
  rating: number;
  position: string;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface SmartMission {
  id: string;
  title: string;
  description: string;
  rewardDp: number;
  progress: number;
  target: number;
  isCompleted: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  points: number;
  badge: string;
}

export interface DeltaEliteGameExperienceProps {
  userDeltaPoints: number;
  dailyStreak: number;
  canDailySpin: boolean;
  typerMatches: TyperMatch[];
  playerFighter: BattleFighter;
  missions: SmartMission[];
  leaderboard: LeaderboardEntry[];
  onPredictScore?: (matchId: string, home: number, away: number) => void;
  onSpinWheel?: () => Promise<{ prizeName: string; prizeDp: number }>;
  onExecuteBattle?: (mode: "1v1" | "3v3") => Promise<{ won: boolean; xpEarned: number }>;
}

export function DeltaEliteGameExperience({
  userDeltaPoints = 250,
  dailyStreak = 3,
  canDailySpin = true,
  typerMatches = [],
  playerFighter,
  missions = [],
  leaderboard = [],
  onPredictScore,
  onSpinWheel,
  onExecuteBattle
}: DeltaEliteGameExperienceProps) {
  const [activeTab, setActiveTab] = useState<"typer" | "battle" | "spin" | "missions" | "leaderboard">("typer");

  // Typer state
  const [predictions, setPredictions] = useState<Record<string, { home: number; away: number }>>({});

  // Spin wheel state (zabezpieczenie przed podwójnym kręceniem)
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinPrize, setSpinPrize] = useState<{ prizeName: string; prizeDp: number } | null>(null);
  const [hasSpunToday, setHasSpunToday] = useState(!canDailySpin);

  // Battle arena state
  const [isBattling, setIsBattling] = useState(false);
  const [battleOutcome, setBattleOutcome] = useState<{ won: boolean; xpEarned: number } | null>(null);

  // Obsługa typowania meczu
  const handleScoreChange = (matchId: string, team: "home" | "away", delta: number) => {
    setPredictions((prev) => {
      const current = prev[matchId] || { home: 0, away: 0 };
      const nextVal = Math.max(0, (current[team] || 0) + delta);
      const updated = { ...current, [team]: nextVal };
      onPredictScore?.(matchId, updated.home, updated.away);
      return { ...prev, [matchId]: updated };
    });
  };

  // Obsługa bezpiecznego koła fortuny
  const handleDailySpin = useCallback(async () => {
    if (isSpinning || hasSpunToday) return;
    setIsSpinning(true);

    try {
      if (onSpinWheel) {
        const res = await onSpinWheel();
        setSpinPrize(res);
      } else {
        await new Promise((res) => setTimeout(res, 2000));
        setSpinPrize({ prizeName: "+50 DELTA POINTS", prizeDp: 50 });
      }
      setHasSpunToday(true);
    } catch (err) {
      console.error("Spin wheel error:", err);
    } finally {
      setIsSpinning(false);
    }
  }, [isSpinning, hasSpunToday, onSpinWheel]);

  // Obsługa bitwy kart
  const handleBattle = useCallback(async (mode: "1v1" | "3v3") => {
    if (isBattling) return;
    setIsBattling(true);
    setBattleOutcome(null);

    try {
      if (onExecuteBattle) {
        const res = await onExecuteBattle(mode);
        setBattleOutcome(res);
      } else {
        await new Promise((res) => setTimeout(res, 1500));
        setBattleOutcome({ won: true, xpEarned: 25 });
      }
    } catch (err) {
      console.error("Battle error:", err);
    } finally {
      setIsBattling(false);
    }
  }, [isBattling, onExecuteBattle]);

  return (
    <div className="e5-game-container" data-testid="delta-elite-game-experience">
      {/* P7.1 CINEMATIC GAME & FANTASY HERO */}
      <section className="e5-game-hero" aria-label="Centrum Gry i Rywalizacji">
        <div className="e5-game-hero-content">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span className="e5-game-badge-glow">
              <Flame size={14} /> DELTA GAME INFERNO 5.0
            </span>
            <h1 className="e5-game-title">Fantasy Liga & Arena Bitewna</h1>
            <p className="e5-game-subtitle">
              Typuj wyniki oficjalnych meczów ligowych, bierz udział w starciach kart 1v1 / 3v3 i zdobywaj nagrody w codziennym Kole Fortuny.
            </p>
          </div>

          <div className="e5-game-stats-pill-group">
            <div className="e5-game-stat-pill" aria-label="Delta Points">
              <Sparkles size={22} color="#f59e0b" />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase" }}>Delta Points</span>
                <span className="e5-stat-pill-val">{userDeltaPoints} DP</span>
              </div>
            </div>

            <div className="e5-game-stat-pill fire" aria-label="Seria Dni">
              <Flame size={22} color="#ef4444" />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase" }}>Dzienny Streak</span>
                <span className="e5-stat-pill-val">{dailyStreak} Dni</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TABS NAVIGATION */}
      <nav className="e5-game-nav-tabs" role="tablist" aria-label="Sekcje gry">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "typer"}
          className={`e5-game-tab-btn ${activeTab === "typer" ? "active" : ""}`}
          onClick={() => setActiveTab("typer")}
        >
          <Target size={16} /> Typer Meczowy ({typerMatches.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "battle"}
          className={`e5-game-tab-btn ${activeTab === "battle" ? "active" : ""}`}
          onClick={() => setActiveTab("battle")}
        >
          <Swords size={16} /> Arena Bitewna (1v1 / 3v3)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "spin"}
          className={`e5-game-tab-btn ${activeTab === "spin" ? "active" : ""}`}
          onClick={() => setActiveTab("spin")}
        >
          <Gift size={16} /> Koło Fortuny
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "missions"}
          className={`e5-game-tab-btn ${activeTab === "missions" ? "active" : ""}`}
          onClick={() => setActiveTab("missions")}
        >
          <Zap size={16} /> Misje Klubowe ({missions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "leaderboard"}
          className={`e5-game-tab-btn ${activeTab === "leaderboard" ? "active" : ""}`}
          onClick={() => setActiveTab("leaderboard")}
        >
          <Trophy size={16} /> Ranking Społeczności
        </button>
      </nav>

      {/* P7.2 FANTASY LEAGUE & TYPER ARENA */}
      {activeTab === "typer" && (
        <section className="e5-fantasy-grid" aria-label="Typer Wyników Meczowych">
          <div className="e5-typer-card">
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0, color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
              <Target size={20} color="#f59e0b" /> Typowanie Kolejki Ligowej
            </h2>

            {typerMatches.length === 0 ? (
              <p style={{ color: "#94a3b8" }}>Brak aktywnych spotkań do typowania.</p>
            ) : (
              typerMatches.map((m) => {
                const pred = predictions[m.id] || { home: m.userHomeScore ?? 0, away: m.userAwayScore ?? 0 };
                return (
                  <div key={m.id} className="e5-typer-match-row">
                    <div className="e5-typer-teams">
                      <Shield size={20} color="#ef4444" />
                      <span>{m.homeTeam} vs {m.awayTeam}</span>
                    </div>

                    <div className="e5-typer-inputs">
                      <button
                        type="button"
                        className="e5-typer-score-btn"
                        onClick={() => handleScoreChange(m.id, "home", -1)}
                        aria-label="Odejmij gol gospodarzy"
                        disabled={m.isLocked}
                      >
                        -
                      </button>
                      <span className="e5-typer-score-display">{pred.home}</span>
                      <button
                        type="button"
                        className="e5-typer-score-btn"
                        onClick={() => handleScoreChange(m.id, "home", 1)}
                        aria-label="Dodaj gol gospodarzy"
                        disabled={m.isLocked}
                      >
                        +
                      </button>

                      <span style={{ margin: "0 4px", fontWeight: 800 }}>:</span>

                      <button
                        type="button"
                        className="e5-typer-score-btn"
                        onClick={() => handleScoreChange(m.id, "away", -1)}
                        aria-label="Odejmij gol gości"
                        disabled={m.isLocked}
                      >
                        -
                      </button>
                      <span className="e5-typer-score-display">{pred.away}</span>
                      <button
                        type="button"
                        className="e5-typer-score-btn"
                        onClick={() => handleScoreChange(m.id, "away", 1)}
                        aria-label="Dodaj gol gości"
                        disabled={m.isLocked}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="e5-typer-card">
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>Zasady Punktacji</h3>
            <ul style={{ paddingLeft: "20px", fontSize: "0.85rem", color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>
              <li><strong>+50 DP:</strong> Dokładny wynik spotkania</li>
              <li><strong>+20 DP:</strong> Prawidłowy zwycięzca lub remis</li>
              <li><strong>0 XP:</strong> Gaming nie modyfikuje rzeczywistych statystyk sportowych zawodnika</li>
            </ul>
          </div>
        </section>
      )}

      {/* P7.3 CARD BATTLE ARENA (1v1 / 3v3) */}
      {activeTab === "battle" && (
        <section className="e5-battle-arena-card" aria-label="Arena Bitewna Kart">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0, color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
              <Swords size={20} color="#ef4444" /> Bitwa Kart DELTA INFERNO
            </h2>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="e5-action-btn-primary"
                onClick={() => handleBattle("1v1")}
                disabled={isBattling}
              >
                {isBattling ? "Pojedynek..." : "Starcie 1v1"}
              </button>
              <button
                type="button"
                className="e5-action-btn-primary"
                style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", color: "#000" }}
                onClick={() => handleBattle("3v3")}
                disabled={isBattling}
              >
                {isBattling ? "Starcie..." : "Bitwa Zespołowa 3v3"}
              </button>
            </div>
          </div>

          <div className="e5-battle-stage">
            <div className="e5-battle-card-slot player">
              <Shield size={48} color="#f59e0b" />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: "8px 0 2px", color: "#ffffff" }}>
                {playerFighter ? playerFighter.name : "Twój Zawodnik"}
              </h3>
              <span style={{ fontSize: "0.85rem", color: "#f59e0b", fontWeight: 700 }}>
                {playerFighter ? `${playerFighter.rating} OVR` : "84 OVR"}
              </span>
              <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "8px" }}>
                Tempo: {playerFighter?.pace || 82} • Strzał: {playerFighter?.shooting || 80}
              </div>
            </div>

            <div className="e5-battle-vs-badge">VS</div>

            <div className="e5-battle-card-slot opponent">
              <Shield size={48} color="#ef4444" />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: "8px 0 2px", color: "#ffffff" }}>
                Rywal Klubowy
              </h3>
              <span style={{ fontSize: "0.85rem", color: "#ef4444", fontWeight: 700 }}>83 OVR</span>
              <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "8px" }}>
                Tempo: 80 • Strzał: 79
              </div>
            </div>
          </div>

          {battleOutcome && (
            <div style={{ padding: "12px", borderRadius: "8px", background: battleOutcome.won ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)", textAlign: "center" }}>
              <span style={{ fontWeight: 800, color: battleOutcome.won ? "#10b981" : "#ef4444" }}>
                {battleOutcome.won ? `ZWYCIĘSTWO W POJEDYNKU! (+${battleOutcome.xpEarned} Gaming Points)` : "Porażka w starciu — spróbuj ponownie!"}
              </span>
            </div>
          )}
        </section>
      )}

      {/* P7.4 DAILY INFERNO SPIN */}
      {activeTab === "spin" && (
        <section className="e5-spin-container" aria-label="Codzienne Koło Fortuny">
          <div className="e5-streak-badge">
            <Flame size={16} /> Seria Aktywności: {dailyStreak} Dni z rzędu
          </div>

          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, color: "#ffffff" }}>
            Codzienny Spin Nagród INFERNO
          </h2>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0, maxWidth: "450px" }}>
            Zakręć raz na dobę, aby odebrać darmowe punkty DP lub paczki kart. Regularna obecność podnosi poziom nagród!
          </p>

          <div className="e5-wheel-placeholder" style={{ transform: isSpinning ? "rotate(1440deg)" : "rotate(0deg)" }}>
            <div className="e5-wheel-pointer" />
            <Gift size={64} color="#f59e0b" />
          </div>

          {spinPrize && (
            <div style={{ padding: "8px 16px", borderRadius: "8px", background: "rgba(245, 158, 11, 0.2)", color: "#f59e0b", fontWeight: 800 }}>
              Wygrana: {spinPrize.prizeName}!
            </div>
          )}

          <button
            type="button"
            className="e5-action-btn-primary"
            onClick={handleDailySpin}
            disabled={isSpinning || hasSpunToday}
          >
            {isSpinning ? (
              <>
                <RotateCw size={18} className="animate-spin" /> Losowanie...
              </>
            ) : hasSpunToday ? (
              <>
                <CheckCircle2 size={18} /> Dzisiejszy Spin Odebrany
              </>
            ) : (
              <>
                <Sparkles size={18} /> Zakręć Kołem (Darmowy)
              </>
            )}
          </button>
        </section>
      )}

      {/* P7.5 SMART MISSIONS */}
      {activeTab === "missions" && (
        <section className="e5-missions-grid" aria-label="Klubowe Misje i Wyzwania">
          {missions.map((m) => (
            <div key={m.id} className={`e5-mission-card ${m.isCompleted ? "completed" : ""}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#ffffff" }}>{m.title}</span>
                <span style={{ fontSize: "0.8rem", color: "#f59e0b", fontWeight: 800 }}>+{m.rewardDp} DP</span>
              </div>
              <p style={{ fontSize: "0.8rem", color: "#94a3b8", margin: 0 }}>{m.description}</p>
              <div style={{ fontSize: "0.75rem", color: m.isCompleted ? "#10b981" : "#cbd5e1", marginTop: "4px" }}>
                {m.isCompleted ? "Ukończono!" : `Postęp: ${m.progress} / ${m.target}`}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* P7.6 LEADERBOARD */}
      {activeTab === "leaderboard" && (
        <section className="e5-typer-card" aria-label="Ranking Społeczności">
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0, color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
            <Trophy size={20} color="#f59e0b" /> Tabela Liderów Społeczności DELTA
          </h2>
          <table className="e5-leaderboard-table">
            <thead>
              <tr>
                <th>Poz.</th>
                <th>Użytkownik</th>
                <th>Punkty</th>
                <th>Tytuł</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((item) => (
                <tr key={item.rank}>
                  <td className={`e5-leaderboard-rank ${item.rank <= 3 ? "top" : ""}`}>#{item.rank}</td>
                  <td style={{ fontWeight: 600 }}>{item.displayName}</td>
                  <td style={{ color: "#f59e0b", fontWeight: 700 }}>{item.points} DP</td>
                  <td style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{item.badge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

export default DeltaEliteGameExperience;
