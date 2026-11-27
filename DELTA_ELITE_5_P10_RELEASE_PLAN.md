# DELTA ELITE 5.0 — PLAN WYDANIA I KOLEJNOŚĆ INTEGRACJI (P10.1)

Niniejszy dokument definiuje bezpieczną, 10-fazową procedurę wdrażania zmian z gałęzi `feature/delta-elite-5-visual-overhaul` oraz `feature/delta-052-career-engine` do gałęzi integracyjnej `integration/delta-elite-5-release`.
Każda faza stanowi atomowy krok z jasnym warunkiem akceptacji, testami oraz procedurą natychmiastowego rollbacku (`git revert` lub odwrócenie adaptera).

---

## Kolejność Wdrażania (Fazy 1 – 10)

### FAZA 1: Career Engine Foundation (DELTA-052A)
- **Zależności:** Wspólna baza `2c209e6`.
- **Pliki do wdrożenia:**
  - `lib/career/*` (`careerTypes.ts`, `careerViewModel.ts`, `careerService.ts`, `careerStats.ts`, `careerTimeline.ts`, `careerMilestones.ts`, `achievementRegistry.ts`, `index.ts`)
  - `app/api/career/route.ts` & `app/api/career/[playerId]/route.ts`
  - `app/qa/career-engine/page.tsx`
  - `tests/career-engine-delta052.test.ts`
  - `docs/DELTA_052_*`
- **Testy:** `node --test --experimental-strip-types tests/career-engine-delta052.test.ts`
- **Ryzyka:** Błędy uprawnień RLS przy zapytaniach do tabel `matches`/`attendance`.
- **Warunek akceptacji:** 100% testów Career Engine przechodzi; endpoint `/api/career/[playerId]` zwraca poprawny JSON `CareerViewModel`.
- **Checkpoint:** Commit integracyjny `int-faza-1-career-engine`.
- **Plan wycofania (Rollback):** `git reset --hard HEAD~1` (brak wpływu na UI).

---

### FAZA 2: Premium Dashboard (ELITE 5.0 Core)
- **Zależności:** Faza 1 (kontrakt `CareerViewModel`).
- **Pliki do wdrożenia:**
  - `components/dashboard/DeltaEliteDashboard.tsx`
  - `components/dashboard/delta-elite-dashboard.css`
  - Połączenie z `components/TeamHub.tsx`
  - `tests/dashboard-elite5.test.ts`
- **Testy:** `node --test --experimental-strip-types tests/dashboard-elite5.test.ts` oraz testy Playwright 320–1440 px.
- **Ryzyka:** Kolizja kontrolek Quick Actions na urządzeniach mobilnych <360 px.
- **Warunek akceptacji:** Dashboard poprawnie wyświetla stan wydarzenia (mecz, trening, empty) oraz podsumowanie Career Engine.
- **Checkpoint:** Commit `int-faza-2-dashboard`.
- **Plan wycofania:** Przywrócenie pierwotnego renderowania w `TeamHub.tsx`.

---

### FAZA 3: Match Day Center
- **Zależności:** Faza 1, Faza 2.
- **Pliki do wdrożenia:**
  - `components/matches/DeltaEliteMatchExperience.tsx`
  - `components/matches/delta-elite-match.css`
  - Podpięcie pod trasę `/` (sekcja meczowa) oraz adapter `/api/matches/attendance`.
- **Testy:** `tests/matchday-elite5.test.ts`, Edge Visual QA `p3_match` (7/7 clean).
- **Ryzyka:** Złamanie integralności Sports XP (wymóg +60 XP wyłącznie za fizyczną obecność `present`, brak sztucznego -45 min zbiórki).
- **Warunek akceptacji:** Zapis RSVP i obecności trenera bez błędu podwójnego kliknięcia; zero wycieku danych dzieci.
- **Checkpoint:** Commit `int-faza-3-matchday`.
- **Plan wycofania:** Wyłączenie flagi widoku ELITE Match i powrót do widoku DELTA-046.

---

### FAZA 4: Premium Training Center
- **Zależności:** Faza 1, Faza 3.
- **Pliki do wdrożenia:**
  - `components/training/DeltaEliteTrainingExperience.tsx`
  - `components/training/delta-elite-training.css`
  - Podpięcie pod formularz obecności treningu `/api/training/attendance`.
- **Testy:** `tests/training-elite5.test.ts`, Edge QA `p4_training` (7/7 clean).
- **Ryzyka:** Zablokowanie gry kontrolnej do sztywnego 5v5 (wymóg: elastyczne składy 3v3, 4v4, 5v5, 7v7).
- **Warunek akceptacji:** Zaliczenie obecności przez trenera dodaje dokładnie +40 XP w Career Engine; deklaracja RSVP = 0 XP.
- **Checkpoint:** Commit `int-faza-4-training`.
- **Plan wycofania:** Przełączenie zakładki treningu do `DeltaTrainingCenter20`.

---

### FAZA 5: Player Passport & Road to Glory
- **Zależności:** Faza 1 (Career Engine API).
- **Pliki do wdrożenia:**
  - `components/player/DeltaElitePlayerExperience.tsx`
  - `components/player/delta-elite-player.css`
  - Podłączenie widoku profilu `/dashboard` do danych pobieranych z `/api/career/[playerId]`.
- **Testy:** `tests/player-elite5.test.ts`, Edge QA `p5_player` (7/7 clean).
- **Ryzyka:** Ujawnienie wrażliwych danych osobowych (PESEL, adresy) — surowy wymóg: tylko dane sportowe.
- **Warunek akceptacji:** Płynna prezentacja Locker Room, paska rozwoju XP, odznak i kamieni milowych w oparciu o prawdziwe dane z bazy.
- **Checkpoint:** Commit `int-faza-5-player-passport`.
- **Plan wycofania:** Powrót do standardowej karty profilu w shellu.

---

### FAZA 6: Collection & Pack Opening
- **Zależności:** Istniejące tabele `cards`, `user_cards`, endpointy `/api/cards/*`.
- **Pliki do wdrożenia:**
  - `components/collection/DeltaEliteCollectionExperience.tsx`
  - `components/collection/delta-elite-collection.css`
  - Trasa produkcyjna `/collection`.
- **Testy:** `tests/collection-elite5.test.ts`, Edge QA `p6_collection` (7/7 clean).
- **Ryzyka:** Blokowanie interfejsu przez ładowanie wideo walkoutu lub błąd transakcji zakupu paczki.
- **Warunek akceptacji:** Natychmiastowy przycisk „Pomiń animację”; stabilny statyczny fallback; przyznanie karty do bazy niezależne od stanu multimediów.
- **Checkpoint:** Commit `int-faza-6-collection`.
- **Plan wycofania:** Odwrócenie trasy `/collection` do wersji z bazy.

---

### FAZA 7: Gaming Zone (RPG 3D DEFERRED)
- **Zależności:** Brak.
- **Pliki do wdrożenia:**
  - Zabezpieczony komponent `DeltaEliteGameExperience.tsx` z jednoznacznym komunikatem: *Funkcja odłożona na kolejny etap rozwoju (DEFERRED)*.
- **Testy:** `tests/game-elite5.test.ts`.
- **Ryzyka:** Błędne promowanie nieukończonej gry 3D.
- **Warunek akceptacji:** Trasy RPG 3D nie obciążają aplikacji i nie wykonują nieautoryzowanych zapytań do bazy.
- **Checkpoint:** Commit `int-faza-7-gaming-deferred`.
- **Plan wycofania:** Ukrycie linku w nawigacji.

---

### FAZA 8: Premium Public Landing
- **Zależności:** Faza 2 – Faza 6.
- **Pliki do wdrożenia:**
  - `components/public/DeltaElitePublicLanding.tsx`
  - `components/public/delta-elite-landing.css`
  - Wdrożenie do `app/page.tsx` w oparciu o server-first zanonimizowane dane klubowe.
- **Testy:** `tests/landing-elite5.test.ts`, Edge QA `p8_landing` (7/7 clean).
- **Ryzyka:** Przypadkowe przekazanie wrażliwych danych dzieci do klienta; wyciek Supabase JS na stronę publiczną.
- **Warunek akceptacji:** Oficjalne hasło klubu, 8 filarów showcase, serwerowe generowanie bez biblioteki klienta auth.
- **Checkpoint:** Commit `int-faza-8-public-landing`.
- **Plan wycofania:** Przywrócenie `PublicTeamSite` w `app/page.tsx`.

---

### FAZA 9: Central Graphics & Motion Integration
- **Zależności:** Wszystkie moduły 1–8.
- **Pliki do wdrożenia:**
  - `lib/assets/deltaAssets.ts`
  - `styles/delta-motion.css`
  - `app/preview/elite5/page.tsx` (Global Preview Cockpit).
- **Testy:** `tests/motion-assets-p9.test.ts`, Edge QA `p9_cockpit` (7/7 clean, 49/49 sumarycznie).
- **Ryzyka:** Naruszenie wytycznych `prefers-reduced-motion` lub błędy 404 dla opcjonalnych grafik.
- **Warunek akceptacji:** 100% zero-404 verified; GPU animacje `transform`/`opacity` bez layout thrashingu.
- **Checkpoint:** Commit `int-faza-9-motion-assets`.
- **Plan wycofania:** Usunięcie importu `delta-motion.css` z `layout.tsx`.

---

### FAZA 10: DELTA Fantasy League (Tryb Bezpieczny)
- **Zależności:** Decyzja produktowa o dacie startu ligi i weryfikacja regulaminu.
- **Pliki do wdrożenia:**
  - `components/fantasy/DeltaEliteFantasyExperience.tsx`
  - Oznaczenie modułu jako **BETA / W PRZYGOTOWANIU** do czasu dostarczenia oficjalnego silnika punktowego.
- **Testy:** `tests/fantasy-elite5.test.ts`.
- **Ryzyka:** Wprowadzenie nieoficjalnych zasad punktacji lub naliczania punktów fantasy do oficjalnego profilu zawodnika.
- **Warunek akceptacji:** Fantasy działa w bezpiecznym, odizolowanym trybie ligowym bez wpływu na realne statystyki meczowe.
- **Checkpoint:** Commit `int-faza-10-fantasy-ready`.
- **Plan wycofania:** Ukrycie sekcji w menu do czasu zatwierdzenia silnika.
