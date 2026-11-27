# DELTA ELITE 5.0 — PLAN INTEGRACJI Z CAREER ENGINE (DELTA-052A)

## 1. STAN GAŁĘZI I AUDYT COMMITTÓW

### 1.1. Status gałęzi i środowisk
- **Środowisko bieżące (ELITE 5.0)**:
  - Worktree: `C:\Users\tomas\.codex\worktrees\delta-elite-5-visual-overhaul\DELTA`
  - Gałąź: `feature/delta-elite-5-visual-overhaul`
  - Baza rozgałęzienia: `2c209e6` (`feat(qa): setup DELTA DEV LAB fail-closed guard, synthetic dataset and diagnostics suite (DELTA-051T8)`)
  - Bieżący stan: zakończony fundament P1 (`1516a8b`, `dee0563`), w toku etap P2/P3 z gotowym prototypem `DeltaEliteDashboard.tsx` (`tests/dashboard-elite5.test.ts` 6/6 pass).
- **Środowisko Career Engine (DELTA-052A)**:
  - Worktree: `D:\DELTA\DELTA_CAREER_ENGINE`
  - Gałąź: `feature/delta-052-career-engine`
  - Baza: `df494848` (`feat(qa): activate DELTA DEV LAB, one-click launcher and real auth account selector (DELTA-051T8B)`)
  - Commit integracyjny Antigravity: `7f9f81da`

### 1.2. Analiza dostępności commitów, ancestry i merge-base
- **Dostępność w repozytorium nadrzędnym (`D:\DELTA\DELTA_2018_GM_ROBOCZY\.git` / `D:\DELTA\DELTA_CAREER_ENGINE`)**:
  - Commity `df494848` i `7f9f81da` są w pełni dostępne w głównym repozytorium DELTA.
- **Dostępność w worktree Codexa (`C:\Users\tomas\.codex\worktrees\delta-elite-5-visual-overhaul\DELTA`)**:
  - Worktree Codexa wskazuje na lokalne repozytorium robocze `C:/Users/tomas/OneDrive/Dokumenty/ChatGPT/DELTA/.git`, w którym najnowszym wspólnym przodkiem jest commit `2c209e6`. Commity `df494848` i `7f9f81da` nie zostały jeszcze tam zsynchronizowane (nie wykonano push/fetch).
- **Relacja Ancestry**:
  - Wspólny przodek (`merge-base`) obu linii rozwoju to dokładnie commit `2c209e6`.
  - Ścieżka commitów Antigravity: `2c209e6` -> `df494848` -> `7f9f81da`.
  - Ścieżka commitów Codexa: `2c209e6` -> `1516a8b` -> `dee0563`.
- **Wniosek o braku konfliktów**:
  - Antigravity pracowało wyłącznie w odizolowanym katalogu `lib/career/`, nowych endpointach `app/api/career/`, dokumentacji `docs/DELTA_052_*.md` oraz neutralnej trasie `app/qa/career-engine/`.
  - Codex modyfikuje warstwę prezentacyjną: `styles/delta-tokens.css`, `components/ui/`, `components/dashboard/DeltaEliteDashboard.tsx`.
  - Zbiory zmienionych plików są **rozłączne** (zero kolizji na plikach domenowych).

---

## 2. KOMPATYBILNOŚĆ KONTRAKTÓW DANYCH

### 2.1. Aktualny model wejściowy ELITE 5.0 vs CareerViewModel
Obecnie `DeltaEliteDashboardProps` przyjmuje fragmentaryczne, rozproszone parametry pochodzące ze starszych loaderów:
- `stats: Record<string, PlayerMatchStats>`
- `trainingPlayerStats: Record<string, PlayerTrainingStats>`
- `playerAchievements: AchievementTuple[]`
- `gameProfile: { levelInfo, activityStreak }`

Kontrakt **`CareerViewModel`** zdefiniowany w `lib/career/careerTypes.ts` konsoliduje wszystkie te źródła w jeden ustrukturyzowany, ściśle typowany obiekt:

```typescript
export interface CareerViewModel {
  availability: DataAvailabilityInfo;         // ready | loading | empty | restricted | unavailable | error
  playerIdentity: PlayerIdentity;             // tożsamość, klub, dyscyplina, Sport Passport
  overview: CareerOverview;                   // poziom, XP, progresja stadionu, sumaryczne liczniki
  trainingStats: TrainingStats;               // zweryfikowane treningi, frekwencja, streak
  officialMatchStats: OfficialMatchStats;     // rozegrane mecze, gole, asysty, kapitan
  personalRecords: CareerPersonalRecords;     // rekordy meczowe, treningowe, all-time
  timeline: CareerTimelineEvent[];            // posortowana oś czasu ze stabilnymi kluczami
  achievements: { all, unlockedCount, totalCount, completionPercent, unclaimedRewardsCount };
  milestones: CareerMilestoneItem[];          // kamienie milowe kariery
  seasons: SeasonComparison;                  // aktualny sezon i historia sezonów
  collectionProgress: { totalOwned, uniqueCards, completionPercent, specialCardsCount };
}
```

### 2.2. Obsługa 6 stanów CareerDataStatus w UI ELITE 5.0
Wizualne komponenty ELITE 5.0 wykorzystują `DeltaStatusPanel` oraz `DeltaSkeleton`. Nowy kontrakt mapuje się na nie w 100%:
1. **`ready`**: Pełna prezentacja paneli Player Passport, Road to Glory, statystyk sezonu i osi czasu.
2. **`loading`**: Wyświetlanie `DeltaSkeleton` na kafelkach statystyk, w pierścieniu progresji `DeltaProgressRing` oraz na liście osiągnięć.
3. **`empty`**: Wyświetlenie neutralnego komunikatu startowego ("Rozpocznij swoją Drogę do Chwały — weź udział w pierwszym treningu"). Brak fikcyjnych wartości zerowych prezentowanych jako błąd.
4. **`restricted`**: Bezpieczne użycie `DeltaStatusPanel status="restricted"` (ochrona PII i ról rodzic/dziecko przy braku przypisania).
5. **`unavailable`**: `DeltaStatusPanel status="offline"` informujący o braku aktywnego profilu sportowego.
6. **`error`**: Panel z akcją ponowienia zapytania (`Retry`).

---

## 3. MAPA KOMPONENTÓW WIZUALNYCH I ŹRÓDEŁ DANYCH

| Sekcja ELITE 5.0 | Komponent Prezentacyjny | Pole z `CareerViewModel` | Korzyść z integracji z Career Engine |
|---|---|---|---|
| **Player Passport** | `aside.e5-player-passport` w `DeltaEliteDashboard.tsx` | `vm.playerIdentity`, `vm.overview.progression`, `vm.achievements` | Autentyczne dane klubu, numer, rocznik 2018, gotowość do paszportu multiklubowego (`sportPassport.isMultiClubReady`). |
| **Road to Glory Panel** | `article.e5-road-panel` w `DeltaEliteDashboard.tsx` | `vm.overview.progression`, `vm.milestones`, `vm.trainingStats` | Prawdziwy stadionowy poziom zawodnika, zweryfikowane XP (40/60), wskaźnik do kolejnego poziomu bez mocków. |
| **Osiągnięcia i Odznaki** | `.e5-badge-row`, `AchievementsHub.tsx` | `vm.achievements.all`, `vm.achievements.unlockedCount` | Idempotentny rejestr, rozróżnienie zatwierdzonych reguł od propozycji, brak fałszywych DP. |
| **Oś Czasu (Timeline)** | `components/player/CareerTimeline.tsx` | `vm.timeline` (`CareerTimelineEvent[]`) | Stabilne identyfikatory `evt.id`, automatyczne uwzględnianie korekt protokołów meczowych, właściwe ikony i XP. |
| **Rekordy Osobiste** | `components/PlayerRecordsView.tsx` | `vm.personalRecords` | Wyliczone rekordy w jednym meczu (`mostGoalsSingleMatch`, `mostAssistsSingleMatch`, rywal w kontekście). |
| **Silnik Sezonów** | Nowy komponent w etapie P5 (`SeasonTracker`) | `vm.seasons` (`currentSeason`, `allSeasons`) | Podgląd postępów w sezonie Jesień 2026 i porównanie z Wiosną 2026 bez resetowania XP. |

---

## 4. IDENTYFIKACJA POTENCJALNYCH RYZYK I PUNKTY STYKU

1. **Format osiągnięć w starym kodzie**:
   - Stary kod w `DeltaEliteDashboard` operował na krotkach `AchievementTuple = readonly [string, boolean, string]`.
   - Nowy kontrakt dostarcza bogate obiekty `CareerAchievementItem` z polami `name`, `isUnlocked`, `currentValue`, `targetValue`, `rarity`.
   - *Rozwiązanie*: Przygotowanie adaptera `toAchievementTuple` w komponencie lub bezpośrednie przejście na pola obiektu.
2. **Rozdzielenie RSVP gotowości od obecności na boisku**:
   - W starych widokach istniało ryzyko traktowania RSVP `yes` jako odbytego treningu.
   - W nowym silniku `vm.trainingStats.verifiedAttendanceCount` uwzględnia wyłącznie zatwierdzone przez trenera obecności `present`. Deklaracje `yes` trafiają do `rsvpYesCount` i dają 0 XP. Warstwa UI musi to czytelnie komunikować rodzicowi.
3. **Pobieranie danych (RSC vs Client API)**:
   - Antigravity udostępniło `GET /api/career` oraz `buildCareerViewModel(...)`.
   - Dashboard ELITE 5.0 może działać w modelu hybrydowym: szybki render SSR lub fetch po stronie klienta z obsługą stanów pośrednich `loading`.

---

## 5. REKOMENDOWANA KOLEJNOŚĆ INTEGRACJI (PO ZAKOŃCZENIU P2)

```
Krok 1: Dokończenie Etapu P2 ELITE 5.0 (migracja powtarzalnych kart i statusów)
   │
Krok 2: Pobranie gałęzi feature/delta-052-career-engine (lub wspólnego commitu bazowego)
   │
Krok 3: Wprowadzenie CareerViewModelAdapter w warstwie prezentacyjnej:
        - Adaptacja DeltaEliteDashboardProps do przyjmowania career?: CareerViewModel
   │
Krok 4: Integracja sekcji Player Passport i Road to Glory z polami CareerViewModel
   │
Krok 5: Aktualizacja CareerTimeline.tsx do konsumpcji vm.timeline
   │
Krok 6: Weryfikacja testowa (node:test + Playwright) bez naruszania istniejącej ekonomii
```

---

## 7. TESTY WYMAGANE PRZED FINALNYM POŁĄCZENIEM

Przed połączeniem warstwy wizualnej ELITE 5.0 z silnikiem Career Engine należy zweryfikować:
1. `npm run test:design-system` — integralność tokenów wizualnych ELITE 5.0.
2. `node --test --experimental-strip-types tests/dashboard-elite5.test.ts` — testy renderowania dashboardu.
3. `node --test --experimental-strip-types tests/career-engine-delta052.test.ts` — testy poprawności silnika kariery.
4. `node --test --experimental-strip-types tests/v7f3b2-sports-xp.test.ts` — testy integralności punktów XP.
5. Weryfikację stanów skrajnych: brak powiązanego dziecka (stan `restricted`), nowy gracz (stan `empty`), awaria API (stan `error`).
6. `npm run lint` (`tsc --noEmit`) oraz `npm run build` na połączonym drzewie kodu.

---

## 8. WPŁYW CAREER ENGINE NA KOLEJNE ETAPY ELITE 5.0

- **Etap P3 (Dashboard Elite 5.0)**: Zyskuje stabilne, autentyczne dane do kafelków statystyk i pierścienia progresji.
- **Etap P4 (Match Day & Training Center)**: Skorzysta z wyczyszczonego rozróżnienia statusów obecności `present` vs `yes`.
- **Etap P5 (Player Passport & Road to Glory)**: Będzie bezpośrednią implementacją wizualną dla modeli `vm.playerIdentity.sportPassport`, `vm.timeline`, `vm.personalRecords` oraz `vm.seasons`.
- **Etap P6 (Collection & Inferno)**: Korzysta z `vm.collectionProgress` bez ryzyka mieszania kart z wynikami sportowymi.
