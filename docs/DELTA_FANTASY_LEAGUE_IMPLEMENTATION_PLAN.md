# DELTA FANTASY LEAGUE — IMPLEMENTATION PLAN & ARCHITECTURE

**Status projektu:** DELTA ELITE 5.0 — Stage P7 (FANTASY ONLY)  
**Data sporządzenia:** 2026-11-27  
**Baza architektoniczna:** `2c209e6`  
**Decyzja zarządcza:** Gra RPG 3D (GAME INFERNO, Plac DELTY, eksploracja stadionu 3D, NPC) zostaje odłożona na później (**DEFERRED**). Całość etapu P7 zostaje dedykowana **DELTA FANTASY LEAGUE**.

---

## 1. AUDYT ISTNIEJĄCEJ LOGIKI I FUNKCJI

Przeprowadzono szczegółowy audyt istniejącego repozytorium pod kątem mechanizmów Fantasy i składów:

### 1.1. Funkcje działające (Production-Ready / Existing):
- **Mechanizm kart i kolekcji:** `UserCard`, rzadkości, ratingi OVR (`lib/cards/central-types.ts`).
- **Silnik oceniania składów:** Podstawowy `squad-engine.ts` z walidacją duplikatów i przypisywaniem ról.
- **System punktacji Delta Points (DP) i Sports XP:** Ścisłe rozdzielenie w Career Engine (`types/careerViewModel.ts`).
- **Mecze oficjalne i terminarz:** Rejestr spotkań z datami, statusem obecności i wynikami.

### 1.2. Funkcje częściowo działające:
- **Squad Builder:** Komponent `DeltaSquadBuilderModal.tsx` obsługuje zapisywanie składu 5v5/7v7 do tabeli `user_squads`, lecz wymaga dostosowania do zatwierdzonego formatu Fantasy (8 unikalnych zawodników: 6 podstawowych + 2 rezerwowych bez sztywnych pozycji).
- **Typer Meczowy:** `DeltaTyperModal.tsx` działa w oparciu o przewidywanie wyników, ale nie jest sprzężony z punktacją menedżera kolejki (Gameweek points).

### 1.3. Funkcje planowane (Wymagające implementacji domenowej w kolejnym sprincie):
- **Gameweek Engine:** Automatyczne zamrażanie składów przed pierwszym meczem kolejki (Lock deadline).
- **Points Calculator:** Przeliczanie rzeczywistych występów sportowych na punkty Fantasy:
  - Udział w meczu (`present`): +2 pkt
  - Gol zdobyty: +5 pkt (dla każdego zawodnika)
  - Asysta: +3 pkt
  - Czyste konto drużyny (min. 30 minut na boisku): +4 pkt
  - Kapitan zespołu: ×2 pkt
  - Zwycięstwo zespołu DELTY: +3 pkt
- **Chips & Boosts:** 
  - *Bench Boost:* Punkty rezerwowych wliczane do wyniku kolejki.
  - *Training Boost:* Dodatkowe punkty za 100% frekwencję treningową zawodników ze składu w danym mikrocyklu.
- **H2H & Tournament Fantasy (Inferno Cup):** Pojedynki bezpośrednie menedżerów w drabince pucharowej.

---

## 2. ZATWIERDZONE REGUŁY DELTA FANTASY LEAGUE

Zgodnie z Master Planem i wytycznymi właściciela projektu:
1. **Format kadry:** Dokładnie **8 unikalnych zawodników** w kadrze menedżera.
2. **Skład meczowy:** 
   - **Pierwsza szóstka (6 zawodników):** Punktuje w standardowym trybie.
   - **Dwóch rezerwowych (2 rezerwowych):** Punktuje tylko przy aktywacji *Bench Boost* lub automatycznej zmianie przy braku występu gracza z podstawy.
3. **Brak ograniczeń pozycyjnych:**
   - Brak sztywnych pozycji (obrońca/napastnik/pomocnik).
   - Brak wymogu wystawienia bramkarza.
   - Pełna swoboda taktyczna dostosowana do specyfiki futbolu młodzieżowego (rocznik 2018).
4. **Zamrażanie składów (Deadline Freeze):**
   - Skład zostaje automatycznie zablokowany na 15 minut przed rozpoczęciem pierwszego meczu danej kolejki ligowej.
5. **Integralność punktowa:**
   - **Fantasy Points (FP):** Punkty ligi menedżerskiej.
   - **Sports XP:** Oficjalne punkty fizycznego rozwoju dziecka (+60 mecz, +40 trening). Fantasy **nigdy nie przyznaje Sports XP**.
   - **Delta Points (DP):** Punkty lojalnościowe/klubowe przyznawane za wysokie lokaty w kolejce.

---

## 3. ARCHITEKTURA MODELU DANYCH FANTASY

```typescript
export interface FantasyGameweek {
  id: string;
  number: number;
  title: string;
  deadline: string; // ISO string
  isCurrent: boolean;
  isFinished: boolean;
  matchesCount: number;
}

export interface FantasyPlayer {
  id: string;
  name: string;
  team: string;
  rating: number;
  cost: number;
  photoUrl?: string | null;
  formPoints: number;
  totalPoints: number;
}

export interface FantasySquad {
  managerId: string;
  gameweekId: string;
  startingIds: string[]; // dokładnie 6 unikalnych id
  benchIds: string[];    // dokładnie 2 unikalne id
  captainId: string;     // jeden z startingIds (×2 punkty)
  viceCaptainId: string;
  activeChip: "NONE" | "BENCH_BOOST" | "TRAINING_BOOST" | null;
  isLocked: boolean;
  transfersUsed: number;
}

export interface FantasyLeagueStanding {
  rank: number;
  managerName: string;
  teamName: string;
  gameweekPoints: number;
  totalPoints: number;
}
```

---

## 4. PROPONOWANA KOLEJNOŚĆ WDROŻENIA

1. **Faza 1 (P7 UI - BIEŻĄCA):**
   - Wdrożenie `DeltaEliteFantasyExperience.tsx` oraz `delta-elite-fantasy.css`.
   - Moduły: *Fantasy Home*, *Manager Profile*, *Squad Builder 6+2*, *Gameweek Center*, *Transfer Center*, *League Standings*, *Inferno Cup*.
   - Trasa demonstracyjna `/preview/fantasy-experience`.
2. **Faza 2 (Backend & Supabase):**
   - Tabela `fantasy_squads` z constraintem `check (cardinality(starting_ids) = 6 and cardinality(bench_ids) = 2)`.
   - Tabela `fantasy_gameweeks` i triggery deadline lock.
3. **Faza 3 (Automatyczny silnik punktacji):**
   - Supabase Edge Function rozliczająca punkty po zatwierdzeniu protokołu pomeczowego.
