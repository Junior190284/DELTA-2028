"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface QaAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  badge: string;
  desc: string;
  team: string;
}

const QA_ACCOUNTS: QaAccount[] = [
  {
    id: "11111111-1111-4111-a111-000000000001",
    name: "Jan Testowy",
    email: "parent_a@deltalab.local",
    role: "Rodzic (Parent A)",
    badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    desc: "Rodzic zawodników Kacpra i Antoniego (Drużyna A). Izolacja danych rodzinnych.",
    team: "DELTA 2018 Czerwoni (A)",
  },
  {
    id: "22222222-2222-4222-a222-000000000002",
    name: "Anna Testowa",
    email: "parent_b@deltalab.local",
    role: "Rodzic (Parent B)",
    badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    desc: "Rodzic zawodnika Jakuba (Drużyna B). Brak dostępu do dzieci z Rodziny A.",
    team: "DELTA 2018 Biali (B)",
  },
  {
    id: "33333333-3333-4333-a333-000000000003",
    name: "Młody Zawodnik",
    email: "player_qa@deltalab.local",
    role: "Konto Gracza (Player QA)",
    badge: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    desc: "Konto zawodnika powiązane z modelem auth. Uwaga: w schemacie rola techniczna to 'parent' z uwagi na enum app_role (admin/coach/parent).",
    team: "Konto Indywidualne U-8",
  },
  {
    id: "44444444-4444-4444-a444-000000000004",
    name: "Trener Tomasz",
    email: "coach_a@deltalab.local",
    role: "Trener (Coach A)",
    badge: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    desc: "Trener odpowiedzialny za Drużynę A. Uprawnienia do obecności i meczów treningowych.",
    team: "DELTA 2018 Czerwoni (A)",
  },
  {
    id: "55555555-5555-4555-a555-000000000005",
    name: "Trener Michał",
    email: "coach_b@deltalab.local",
    role: "Trener (Coach B)",
    badge: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    desc: "Trener odpowiedzialny za Drużynę B. Izolacja drużynowa względem Drużyny A.",
    team: "DELTA 2018 Biali (B)",
  },
  {
    id: "66666666-6666-4666-a666-000000000006",
    name: "Administrator QA",
    email: "admin_qa@deltalab.local",
    role: "Administrator Systemu",
    badge: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    desc: "Pełny dostęp administracyjny i nadzór nad modułami DELTA INFERNO i kalendarzem.",
    team: "DELTA Sztab Główny",
  },
];

export default function QaAccountSelector() {
  const [currentEmail, setCurrentEmail] = useState<string | null>(null);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function checkAuth() {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user?.email) {
        setCurrentEmail(data.session.user.email);
      }
    }
    checkAuth();
  }, [supabase]);

  const handleSelectAccount = async (account: QaAccount) => {
    setLoadingEmail(account.email);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      // Wyloguj bieżącą sesję
      await supabase.auth.signOut();

      // Zaloguj na konto testowe przez rzeczywiste Auth API
      const { data, error } = await supabase.auth.signInWithPassword({
        email: account.email,
        password: "Password123!",
      });

      if (error) {
        throw error;
      }

      setCurrentEmail(account.email);
      setStatusMsg(`Pomyślnie zalogowano jako: ${account.name} (${account.role})`);
    } catch (err: any) {
      setErrorMsg(`Błąd logowania: ${err.message || String(err)}`);
    } finally {
      setLoadingEmail(null);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentEmail(null);
    setStatusMsg("Wylogowano z konta QA.");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-6">
        {/* Nagłówek bezpieczeństwa */}
        <div className="border border-amber-500/40 bg-amber-500/10 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <h1 className="font-bold text-lg text-amber-300">
                DELTA DEV LAB — QA ACCOUNT SELECTOR
              </h1>
              <p className="text-xs text-slate-300">
                Lokalny przełącznik kont syntetycznych. Dostępny wyłącznie w środowisku lokalnym.
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-900 border border-amber-500/30 text-amber-300 font-mono">
            DEV LAB 127.0.0.1:54321
          </span>
        </div>

        {/* Pasek bieżącego stanu */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider block">
              Aktualnie zalogowany:
            </span>
            <span className="text-sm font-semibold text-slate-200">
              {currentEmail ? (
                <span className="text-emerald-400 font-mono">{currentEmail}</span>
              ) : (
                <span className="text-slate-500 italic">Brak aktywnej sesji (Anon)</span>
              )}
            </span>
          </div>
          {currentEmail && (
            <button
              onClick={handleSignOut}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 transition-colors"
            >
              Wyloguj sesję
            </button>
          )}
        </div>

        {/* Powiadomienia */}
        {statusMsg && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-600/40 rounded-lg text-emerald-300 text-sm">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-rose-950/80 border border-rose-600/40 rounded-lg text-rose-300 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Siatka kont QA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QA_ACCOUNTS.map((acc) => {
            const isCurrent = currentEmail === acc.email;
            const isLoading = loadingEmail === acc.email;

            return (
              <div
                key={acc.id}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isCurrent
                    ? "bg-emerald-950/20 border-emerald-500/50 shadow-lg shadow-emerald-950/50"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${acc.badge}`}
                    >
                      {acc.role}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {acc.team}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-white">{acc.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {acc.desc}
                  </p>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono truncate max-w-[180px]">
                    {acc.email}
                  </span>
                  <button
                    disabled={isLoading || isCurrent}
                    onClick={() => handleSelectAccount(acc)}
                    className={`text-xs px-4 py-2 rounded-lg font-semibold transition-all ${
                      isCurrent
                        ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 cursor-default"
                        : "bg-blue-600 hover:bg-blue-500 text-white shadow-md active:scale-95"
                    } disabled:opacity-50`}
                  >
                    {isLoading
                      ? "Logowanie..."
                      : isCurrent
                      ? "Aktywny"
                      : "Zaloguj to konto"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Notatka architektoniczna dot. Player QA */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 space-y-2">
          <h4 className="font-semibold text-slate-300 flex items-center gap-2">
            ℹ️ Ograniczenie modelu ról (DELTA-051T8B Notice)
          </h4>
          <p>
            W produkcyjnym schemacie bazy danych typ wyliczeniowy ról to:{" "}
            <code className="text-amber-400 bg-slate-950 px-1 py-0.5 rounded">
              app_role ('admin', 'coach', 'parent')
            </code>
            . Konto <strong>Młody Zawodnik (Player QA)</strong> posiada w tabeli{" "}
            <code>profiles</code> przypisaną rolę techniczną <code>'parent'</code>. Dostęp do
            widoków zawodnika realizowany jest na podstawie relacji w tabeli <code>players</code>,
            bez modyfikacji definicji typu enum w bazie produkcyjnej.
          </p>
        </div>
      </div>
    </div>
  );
}
