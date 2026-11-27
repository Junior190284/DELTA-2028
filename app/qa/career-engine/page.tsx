"use client";

import React, { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import {
  Trophy,
  Calendar,
  Zap,
  Target,
  Award,
  Crown,
  Layers,
  ChevronRight,
  Shield,
  Activity
} from "lucide-react";
import type { CareerViewModel } from "@/lib/career/careerTypes";
import { createEmptyCareerViewModel } from "@/lib/career/careerViewModel";

/**
 * DELTA-052A — CAREER ENGINE QA ROUTE
 * 
 * Neutralny, czysty ekran demonstracyjny i weryfikacyjny dla QA i sztabu.
 * NIE konkuruje z warstwą wizualną DELTA ELITE 5.0 Codexa.
 * Służy wyłącznie do testowania i weryfikacji danych dostarczanych przez silnik kariery.
 */
export default function CareerEngineQaPage() {
  // Bezwzględna ochrona fail-closed: blokada na środowisku Vercel oraz w trybie produkcyjnym poza autoryzowanym DEV LAB
  const isVercel = !!process.env.VERCEL;
  const isProd = process.env.NODE_ENV === "production";
  const isDevLab = process.env.DELTA_ENVIRONMENT === "dev_lab" || process.env.NEXT_PUBLIC_DELTA_ENVIRONMENT === "dev_lab";

  if (isVercel || (isProd && !isDevLab)) {
    notFound();
  }

  const [data, setData] = useState<CareerViewModel>(createEmptyCareerViewModel("loading"));
  const [activeTab, setActiveTab] = useState<"overview" | "timeline" | "achievements" | "records" | "seasons" | "raw">("overview");

  useEffect(() => {
    fetch("/api/career")
      .then(res => res.json())
      .then(json => setData(json))
      .catch(err => {
        setData(createEmptyCareerViewModel("error", { errorMessage: String(err) }));
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header QA */}
        <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                DELTA-052A DEV LAB QA
              </span>
              <span className="text-xs text-slate-400">Neutral Data Verification Route</span>
            </div>
            <h1 className="text-2xl font-bold mt-1 text-white">
              Road to Glory Career Engine — Data Contract Inspector
            </h1>
            <p className="text-sm text-slate-400">
              Zawodnik: <strong className="text-slate-200">{data.playerIdentity.displayName}</strong> | Status:{" "}
              <span className="uppercase font-mono text-emerald-400">{data.availability.status}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Sports XP:</span>
            <div className="text-xl font-black text-amber-400 font-mono">
              {data.overview.progression.totalSportsXp} XP
            </div>
          </div>
        </div>

        {/* Status Alert if restricted or empty */}
        {data.availability.isRestricted && (
          <div className="p-4 rounded-lg bg-red-950/40 border border-red-800/60 text-red-300 text-sm">
            <strong>Dostęp ograniczony:</strong> {data.availability.restrictedReason || "Brak uprawnień."}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          {(["overview", "timeline", "achievements", "records", "seasons", "raw"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 text-sm rounded-md font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Panes */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Identity & Passport */}
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" /> Player Identity & Passport
              </h2>
              <div className="text-sm space-y-1">
                <div>Nazwisko: <strong>{data.playerIdentity.displayName}</strong></div>
                <div>Klub: {data.playerIdentity.currentClub.clubName}</div>
                <div>Dyscyplina: {data.playerIdentity.currentClub.sportDiscipline}</div>
                <div>Multi-Club Ready: {data.playerIdentity.sportPassport.isMultiClubReady ? "TAK (Aktywny)" : "NIE"}</div>
              </div>
            </div>

            {/* Training Stats */}
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" /> Training Stats
              </h2>
              <div className="text-sm space-y-1">
                <div>Zweryfikowane treningi: <strong>{data.trainingStats.verifiedAttendanceCount}</strong></div>
                <div>Deklaracje RSVP gotowości: {data.trainingStats.rsvpYesCount} (0 XP)</div>
                <div>Obecność (%): {data.trainingStats.attendanceRatePercent}%</div>
                <div>Bieżąca seria: {data.trainingStats.attendanceStreak}</div>
              </div>
            </div>

            {/* Official Match Stats */}
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-400" /> Official Match Stats
              </h2>
              <div className="text-sm space-y-1">
                <div>Rozegrane mecze: <strong>{data.officialMatchStats.playedMatchesCount}</strong></div>
                <div>Gole: {data.officialMatchStats.goals}</div>
                <div>Asysty: {data.officialMatchStats.assists}</div>
                <div>Występy z opaską kapitana: {data.officialMatchStats.captainMatchesCount}</div>
                <div>Hat-tricki: {data.officialMatchStats.hatTricksCount}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "timeline" && (
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-semibold">Oś czasu kariery ({data.timeline.length} zdarzeń)</h2>
            {data.timeline.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">Brak zdarzeń na osi czasu.</div>
            ) : (
              <div className="space-y-3">
                {data.timeline.map(evt => (
                  <div key={evt.id} className="p-3 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-500 font-mono">{evt.date} • {evt.category}</div>
                      <div className="text-sm font-semibold text-slate-200">{evt.title}</div>
                      <div className="text-xs text-slate-400">{evt.subtitle}</div>
                    </div>
                    {evt.xpEarned > 0 && (
                      <span className="px-2 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        +{evt.xpEarned} XP
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "achievements" && (
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Centralny Rejestr Osiągnięć ({data.achievements.all.length})</h2>
              <div className="text-sm text-slate-400">
                Odblokowane: <strong>{data.achievements.unlockedCount}</strong> / {data.achievements.totalCount} ({data.achievements.completionPercent}%)
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.achievements.all.map(a => (
                <div key={a.id} className={`p-3 rounded border ${a.isUnlocked ? "bg-slate-950 border-amber-500/40" : "bg-slate-950/40 border-slate-800 text-slate-500"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-200">{a.name}</span>
                    <span className="text-xs uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {a.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{a.description}</div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center justify-between">
                    <span>Postęp: {a.currentValue} / {a.targetValue} ({a.progressPercent}%)</span>
                    {a.isProposalRule && (
                      <span className="text-amber-400 font-mono text-[10px]">[PROPOZYCJA DELTA-052]</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "records" && (
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-semibold">Rekordy Osobiste (Career Records)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.values(data.personalRecords).map(rec => (
                <div key={rec.id} className="p-3 rounded bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">{rec.title}</div>
                  <div className="text-lg font-bold text-white mt-1">{rec.formattedValue}</div>
                  {rec.opponentOrContext && (
                    <div className="text-xs text-slate-500 mt-0.5">{rec.opponentOrContext}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "seasons" && (
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-semibold">Silnik Sezonów Sportowych</h2>
            <div className="space-y-3">
              {data.seasons.allSeasons.map(s => (
                <div key={s.seasonId} className="p-3 rounded bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{s.seasonName}</span>
                    {s.isCurrent && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        BIEŻĄCY SEZON
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Daty: {s.startDate} do {s.endDate}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-xs text-slate-300">
                    <div>Treningi: <strong>{s.trainingStats.attendedCount}</strong></div>
                    <div>Mecze: <strong>{s.matchStats.playedCount}</strong></div>
                    <div>Gole: <strong>{s.matchStats.goals}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "raw" && (
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
            <h2 className="text-sm font-semibold uppercase text-slate-400">Surowy JSON ViewModelu</h2>
            <pre className="text-xs font-mono p-4 rounded bg-slate-950 overflow-x-auto text-emerald-400 max-h-96">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}
