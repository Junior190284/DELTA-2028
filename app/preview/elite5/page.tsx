"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Activity,
  Award,
  Layers,
  Flame,
  Trophy,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Compass,
  Monitor,
  Smartphone,
  ChevronRight,
  Info,
  HeartHandshake
} from "lucide-react";
import { ELITE_STADIUM_ASSETS, ELITE_PACK_ASSETS } from "@/lib/assets/deltaAssets";

interface ModuleCard {
  id: string;
  title: string;
  route: string;
  module: keyof typeof ELITE_STADIUM_ASSETS;
  category: string;
  status: "ACTIVE" | "DEMO" | "DEFERRED";
  statusText: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
}

const MODULES: ModuleCard[] = [
  {
    id: "dashboard",
    title: "1. Premium Dashboard",
    route: "/preview/delta-elite-5",
    module: "dashboard",
    category: "P2 CORE",
    status: "ACTIVE",
    statusText: "Zatwierdzony (P2 Final QA)",
    description: "Centrum dowodzenia gracza: Cinematic Event Hero, Player Passport, Quick Actions i podgląd kolekcji.",
    icon: <Monitor size={22} color="#fbbf24" />,
    accent: "#fbbf24"
  },
  {
    id: "match",
    title: "2. Match Day Center",
    route: "/preview/match-experience",
    module: "match",
    category: "P3 MATCHDAY",
    status: "ACTIVE",
    statusText: "Zatwierdzony (+60 XP integrity)",
    description: "Cinematic Match Hero, powołania, godzina zbiórki, mobilna tablica taktyczna i protokół pomeczowy.",
    icon: <Shield size={22} color="#ef4444" />,
    accent: "#ef4444"
  },
  {
    id: "training",
    title: "3. Training Center",
    route: "/preview/training-experience",
    module: "training",
    category: "P4 TRAINING",
    status: "ACTIVE",
    statusText: "Zatwierdzony (+40 XP integrity)",
    description: "Centrum treningowe, frekwencja RSVP, obecność zweryfikowana przez trenera i Training Battle.",
    icon: <Activity size={22} color="#3b82f6" />,
    accent: "#3b82f6"
  },
  {
    id: "player",
    title: "4. Player Passport & Career",
    route: "/preview/player-experience",
    module: "player",
    category: "P5 PLAYER",
    status: "ACTIVE",
    statusText: "Zatwierdzony (Career Engine Ready)",
    description: "Locker Room, Road to Glory, Sport XP Progression, Achievement Vault oraz Personal Records.",
    icon: <Award size={22} color="#f59e0b" />,
    accent: "#f59e0b"
  },
  {
    id: "collection",
    title: "5. Collection & Inferno Hub",
    route: "/preview/collection-experience",
    module: "collection",
    category: "P6 INFERNO",
    status: "ACTIVE",
    statusText: "Zatwierdzony (Static Fallback Ready)",
    description: "Album kart 2D/3D, 6 rang rzadkości, Sklep Paczek i Legendary Walkout z natychmiastowym pominięciem.",
    icon: <Flame size={22} color="#ef4444" />,
    accent: "#ef4444"
  },
  {
    id: "fantasy",
    title: "6. DELTA Fantasy League",
    route: "/preview/fantasy-experience",
    module: "fantasy",
    category: "P7 FANTASY",
    status: "ACTIVE",
    statusText: "Zatwierdzony (Kadra 6+2)",
    description: "Klubowa liga menedżerska: 8 zawodników, Deadline lock, chipy taktyczne, Tabela Ligi i Inferno Cup.",
    icon: <Trophy size={22} color="#fbbf24" />,
    accent: "#fbbf24"
  },
  {
    id: "public",
    title: "7. Premium Public Landing",
    route: "/preview/public-experience",
    module: "public",
    category: "P8 PUBLIC",
    status: "ACTIVE",
    statusText: "Zatwierdzony (Zero Public PII)",
    description: "Cinematic Public Hero, 8-modułowy showcase, Road to Glory storytelling oraz bezpieczny Parent Center.",
    icon: <Sparkles size={22} color="#10b981" />,
    accent: "#10b981"
  },
  {
    id: "gaming",
    title: "8. Game Inferno (3D RPG)",
    route: "/preview/game-experience",
    module: "fantasy",
    category: "DEFERRED",
    status: "DEFERRED",
    statusText: "Odłożone (Decyzja Właściciela)",
    description: "Eksploracja Placu DELTY i stadionowe mini-gry 3D zostały bezpiecznie zabezpieczone i odłożone na później.",
    icon: <Compass size={22} color="#94a3b8" />,
    accent: "#94a3b8"
  }
];

export default function Elite5GlobalPreviewCockpit() {
  const [selectedViewport, setSelectedViewport] = useState<"desktop" | "mobile">("desktop");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(900px 500px at 50% 0%, rgba(239, 68, 68, 0.12), transparent 70%), #06080d",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "24px 16px 80px",
        overflowX: "hidden",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        {/* TOP STATUS BAR */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            padding: "16px 24px",
            background: "rgba(13, 18, 27, 0.8)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "16px",
            marginBottom: "32px",
            backdropFilter: "blur(12px)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(245, 158, 11, 0.2))",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Shield size={24} color="#ef4444" />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h1 style={{ fontSize: "1.25rem", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                  DELTA ELITE 5.0
                </h1>
                <span
                  style={{
                    fontSize: "0.7rem",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    background: "rgba(245, 158, 11, 0.15)",
                    border: "1px solid rgba(245, 158, 11, 0.3)",
                    color: "#fbbf24",
                    fontWeight: 700,
                  }}
                >
                  GLOBAL PREVIEW COCKPIT (P9)
                </span>
              </div>
              <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "#94a3b8" }}>
                Zintegrowany panel podglądu architektury wizualnej • Port: 3044 • Środowisko lokalne
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={() => setSelectedViewport("desktop")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 14px",
                minHeight: "44px",
                minWidth: "44px",
                borderRadius: "8px",
                border: selectedViewport === "desktop" ? "1px solid #f59e0b" : "1px solid rgba(255, 255, 255, 0.1)",
                background: selectedViewport === "desktop" ? "rgba(245, 158, 11, 0.15)" : "#0b1018",
                color: selectedViewport === "desktop" ? "#fbbf24" : "#94a3b8",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Monitor size={16} /> Desktop (1440px)
            </button>
            <button
              onClick={() => setSelectedViewport("mobile")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 14px",
                minHeight: "44px",
                minWidth: "44px",
                borderRadius: "8px",
                border: selectedViewport === "mobile" ? "1px solid #f59e0b" : "1px solid rgba(255, 255, 255, 0.1)",
                background: selectedViewport === "mobile" ? "rgba(245, 158, 11, 0.15)" : "#0b1018",
                color: selectedViewport === "mobile" ? "#fbbf24" : "#94a3b8",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Smartphone size={16} /> Mobile (390px)
            </button>
          </div>
        </div>

        {/* ASSET SYSTEM HEALTH CHECK */}
        <section
          style={{
            background: "rgba(13, 18, 27, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "16px",
            padding: "20px 24px",
            marginBottom: "36px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 size={18} color="#10b981" />
              <h2 style={{ fontSize: "0.95rem", fontWeight: 700, margin: 0, textTransform: "uppercase", letterSpacing: "0.06em", color: "#e2e8f0" }}>
                Central Asset System (lib/assets/deltaAssets.ts)
              </h2>
            </div>
            <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: 600 }}>100% Zero-404 Fallback Ready</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "12px",
            }}
          >
            <div style={{ background: "#080c14", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Oficjalny Herb Klubu</span>
              <span style={{ fontSize: "0.85rem", color: "#f8fafc", fontWeight: 600 }}>/teamlogos/gm-crest.webp</span>
              <span style={{ fontSize: "0.7rem", color: "#10b981", display: "block", marginTop: "2px" }}>READY (43.3 KB)</span>
            </div>
            <div style={{ background: "#080c14", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Paczki Sklepu (Cutouts)</span>
              <span style={{ fontSize: "0.85rem", color: "#f8fafc", fontWeight: 600 }}>5 Rzadkości (WebP)</span>
              <span style={{ fontSize: "0.7rem", color: "#10b981", display: "block", marginTop: "2px" }}>READY (&lt;230 KB)</span>
            </div>
            <div style={{ background: "#080c14", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Tła Stadionów Hero</span>
              <span style={{ fontSize: "0.85rem", color: "#f8fafc", fontWeight: 600 }}>WebP Fallback Chain</span>
              <span style={{ fontSize: "0.7rem", color: "#10b981", display: "block", marginTop: "2px" }}>ACTIVE (Zero-404)</span>
            </div>
            <div style={{ background: "#080c14", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Walkout Cinematic</span>
              <span style={{ fontSize: "0.85rem", color: "#f8fafc", fontWeight: 600 }}>Natychmiastowy Fallback</span>
              <span style={{ fontSize: "0.7rem", color: "#10b981", display: "block", marginTop: "2px" }}>Skip & Offline Safe</span>
            </div>
          </div>
        </section>

        {/* 8 MODULES GRID */}
        <section>
          <div style={{ marginBottom: "20px" }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: "0 0 6px", color: "#ffffff" }}>
              Wszystkie Moduły ELITE 5.0
            </h2>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#94a3b8" }}>
              Wybierz moduł, aby otworzyć jego dedykowany podgląd w pełnym środowisku demonstracyjnym.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
              gap: "20px",
            }}
          >
            {MODULES.map((m) => {
              const stadium = ELITE_STADIUM_ASSETS[m.module];
              return (
                <div
                  key={m.id}
                  style={{
                    background: "linear-gradient(145deg, #0e1420, #090d15)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "16px",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "transform 0.2s ease, border-color 0.2s ease",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                      <div
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "10px",
                          background: `${m.accent}18`,
                          border: `1px solid ${m.accent}33`,
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {m.icon}
                      </div>
                      <span
                        style={{
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          padding: "3px 8px",
                          borderRadius: "6px",
                          background: m.status === "ACTIVE" ? "rgba(16, 185, 129, 0.15)" : "rgba(148, 163, 184, 0.15)",
                          color: m.status === "ACTIVE" ? "#34d399" : "#94a3b8",
                          border: m.status === "ACTIVE" ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(148, 163, 184, 0.3)",
                        }}
                      >
                        {m.category}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 6px", color: "#f8fafc" }}>
                      {m.title}
                    </h3>
                    <p style={{ fontSize: "0.82rem", color: "#94a3b8", lineHeight: 1.5, margin: "0 0 16px" }}>
                      {m.description}
                    </p>

                    <div
                      style={{
                        padding: "8px 10px",
                        background: "#080c14",
                        borderRadius: "8px",
                        border: "1px solid rgba(255, 255, 255, 0.04)",
                        marginBottom: "16px",
                      }}
                    >
                      <span style={{ fontSize: "0.7rem", color: "#64748b", display: "block" }}>Status weryfikacji:</span>
                      <span style={{ fontSize: "0.78rem", color: m.accent, fontWeight: 600 }}>{m.statusText}</span>
                    </div>
                  </div>

                  <Link
                    href={m.route}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "10px 16px",
                      borderRadius: "10px",
                      background: m.status === "DEFERRED" ? "#1e293b" : "linear-gradient(135deg, #1e293b, #0f172a)",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      color: "#f8fafc",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      textDecoration: "none",
                      minHeight: "44px",
                    }}
                  >
                    Otwórz Podgląd <ExternalLink size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer
          style={{
            marginTop: "60px",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            fontSize: "0.8rem",
            color: "#64748b",
          }}
        >
          <span>© 2026 K.S. Delta Warszawa GM 2018 • ELITE 5.0 Cockpit</span>
          <span>Bezpieczne środowisko deweloperskie (Brak zewnętrznych tuneli • Port 3044)</span>
        </footer>
      </div>
    </div>
  );
}
