# DELTA ELITE 5.0 — P10.3.2 REAL DEV LAB & VALIDATION RECOVERY REPORT

**Data:** 2026-11-27  
**Środowisko:** `D:\DELTA\DELTA_ELITE5_INTEGRATION` (`integration/delta-elite-5-release`)  
**Baza startowa (checkpoint):** `5a63a05`  
**Decyzja wydaniowa:** **NO-GO** (wymagany audyt Codexa i optymalizacja 4 nieskompresowanych obrazów PNG przed wydaniem produkcyjnym)

---

## A. INFRASTRUKTURA DEV LAB

- **Docker Desktop & WSL2:** Aktywne (`6.18.58.1-microsoft-standard-WSL2`).
- **Kontenery lokalnego Supabase (`delta-local-dev-lab`):** Wszystkie zdrowe i uruchomione:
  - `supabase_db_delta-local-dev-lab` (PostgreSQL, port `54322`)
  - `supabase_kong_delta-local-dev-lab` (API Gateway, port `54321`)
  - `supabase_studio_delta-local-dev-lab` (Studio, port `54323`)
  - `supabase_auth_delta-local-dev-lab`, `supabase_rest_delta-local-dev-lab`
- **Izolacja produkcyjna:** Zweryfikowana przez `assertDevLabIsolation("http://127.0.0.1:54321")`. Zero połączeń z produkcją lub stagingiem.
- **Konta QA (hasło `Password123!`):** `parent_a@deltalab.local`, `parent_b@deltalab.local`, `player_qa@deltalab.local`, `coach_a@deltalab.local`, `coach_b@deltalab.local`, `admin_qa@deltalab.local`.

---

## B. SECURITY REVIEW & HARDENING

1. **`lib/supabase/client.ts` i `lib/supabase/server.ts`:**
   - Usunięto możliwość cichego fallbacku do `placeholder.supabase.co` w runtime. Placeholder ograniczono wyłącznie do fazy budowania (`NEXT_PHASE === "phase-production-build"` / `npm_lifecycle_event === "build"`).
   - Brak `NEXT_PUBLIC_SUPABASE_URL` lub klucza w runtime rzuca jawny błąd infrastrukturalny (HTTP 500 w trasach API) zamiast fałszywego HTTP 401.
   - Dodano obsługę przekazywania nagłówka `Authorization: Bearer <token>` do klienta serwerowego w `lib/supabase/server.ts`, co umożliwia realne testy API przez JWT oraz sesje cookie SSR.
2. **`app/api/career/[playerId]/route.ts` & `app/api/career/route.ts`:**
   - Naprawiono błąd zapytań SQL `42703` (tabela `players` nie posiada kolumn `first_name`, `last_name`, `team_id` — imię i nazwisko wyliczane są z `display_name`; tabela `matches` posiada kolumnę `venue` zamiast `location`).
   - Rozdzielono sygnaturę trasy statycznej `/api/career` i dynamicznej `/api/career/[playerId]` zgodnie z typowaniem Next.js 16.4.6 (`ParamCheck<RouteContext>`).
3. **`app/api/cards/collection/route.ts`, `app/api/player-photo/[playerId]/route.ts`:**
   - Wyraźne rozdzielenie błędów autoryzacji (`401 Unauthorized`) od błędów infrastruktury serwera (`500 Internal Server Error`).

---

## C. INTEGRITY: ŚCISŁE ROZLICZANIE SPORTS XP (`is_finished`)

- **Usunięta luka:** Wyeliminowano warunek `is_finished !== false`, który akceptował `undefined` oraz `null`.
- **Nowe strażniki domenowe w `lib/stadium/xp-calculator.ts`:**
  - `isMatchAuthoritativelyFinished(match, nowWarsaw)`
  - `isTrainingAuthoritativelyFinished(training, nowWarsaw)`
- **Zasady walidacji:**
  - `is_finished === false` → twarde odrzucenie (0 XP, 0 występów).
  - Statusy `cancelled`, `scheduled`, `in_progress`, `postponed` → twarde odrzucenie.
  - `is_finished === true` → akceptowane przy statusie `played`/`completed`.
  - Dane historyczne bez flagi `is_finished` (`undefined`/`null`) → weryfikowane przez adapter domenowy względem strefy czasowej `Europe/Warsaw` (przyszłe daty odrzucane; dzisiejsze mecze bez wyniku i czasu zakończenia odrzucane; historyczne mecze `played` z przeszłości zachowane).
- **Weryfikacja:** `tests/sports-data-integrity-codex.test.ts` — **16/16 PASS**.

---

## D. WYDAJNOŚĆ RZECZYWISTEGO UWIERZYTELNIONEGO DASHBOARDU

### 1. Wyjaśnienie anomalii „5 KB” z P10.3.1
Poprzedni skrypt `scripts/validate_p10_3_1.mjs` sumował wartość nagłówka HTTP `content-length`. W Next.js SSR odpowiedzi używają `Transfer-Encoding: chunked` bez nagłówka `content-length`, przez co `Number(headers['content-length'] || 0)` zwracało `0` dla większości zasobów HTML/JS lub mierzyło przekierowanie do `/login`.

### 2. Rzeczywisty pomiar (3 przebiegi cold-cache, Playwright + CDP `Network.loadingFinished`, port 3045)
Pomiar przeprowadzony po zalogowaniu jako `parent_a@deltalab.local` bezpośrednio na `http://127.0.0.1:3045/dashboard` (HTTP 200, brak przekierowania, wyczyszczony cache przeglądarki):

| Metryka (Wire Transfer — CDP `encodedDataLength`) | Przebieg 1 | Przebieg 2 | Przebieg 3 | Średnia |
|---|---:|---:|---:|---:|
| **HTML (SSR)** | 17.9 KB | 17.9 KB | 17.9 KB | **17.9 KB** |
| **JS bundles** | 699.6 KB | 699.6 KB | 699.6 KB | **699.6 KB** |
| **CSS** | 248.2 KB | 248.2 KB | 248.2 KB | **248.2 KB** |
| **API calls** | 11.0 KB | 11.0 KB | 11.0 KB | **11.0 KB** |
| **Obrazy (PNG)** | 7798.0 KB | 7798.0 KB | 7798.0 KB | **7798.0 KB** |
| **CAŁKOWITY WIRE TRANSFER** | **8774.7 KB** | **8774.7 KB** | **8774.7 KB** | **8774.68 KB** (σ = 0 KB) |
| *Rozmiar nieskompresowany (raw body)* | 11881.4 KB | 11881.4 KB | 11881.4 KB | **11881.4 KB** |

**Core Web Vitals (średnia z 3 przebiegów):**
- **LCP:** `2356 ms` (2248 / 2452 / 2368 ms)
- **CLS:** `0.0065`
- **FCP:** `2088 ms` (1996 / 2184 / 2084 ms)
- **DOMContentLoaded:** `547 ms`
- **Load:** `765 ms`

**Diagnoza celu `< 1.5 MB` (FAIL — bloker P1 do optymalizacji assetów):**
- Sam kod aplikacji + dane SSR (`HTML + JS + CSS + API`) waży **976.7 KB** po sieci — mieści się w limicie 1.5 MB.
- Limit jest przekroczony wyłącznie przez **4 nieskompresowane pliki PNG** ładowane na starcie dashboardu (łącznie **7.6 MB**):
  1. `/assets/hero-stadium-clean-desktop-v2.png` (2,430,967 B)
  2. `/assets/hero-stadium-clean-mobile-v2.png` (2,300,635 B — ładowane równolegle z wersją desktopową)
  3. `/teamlogos/gm.png` (1,650,584 B)
  4. `/assets/devils-crest.png` (1,650,584 B)
- **Artefakty:** `screenshots/p10_3_2_qa/dashboard_authenticated.har`, `screenshots/p10_3_2_qa/dashboard_authenticated_metrics.json`.

---

## E. RZECZYWISTE TESTY E2E, RLS & IDOR

Wszystkie testy wykonane przeciwko lokalnej instancji Supabase (`127.0.0.1:54321`) i serwerowi Next.js (`127.0.0.1:3045`):
- `tests/p10_3_2_real_authenticated_e2e.test.ts`: **11/11 PASS**
  - Tokeny JWT dla 6 ról syntetycznych
  - Career API: `Parent A` → `Kacper Fikcyjny` (`200 OK`, `isReady: true`)
  - Career API IDOR: `Parent A` → dziecko `Parenta B` (`403 Forbidden`, `isRestricted: true`)
  - Przełączenie zawodnika `Player A1 -> Player A2` (`Antoni Fikcyjny`, `200 OK`, `isRestricted: false`)
  - Użytkownik bez przypisanego zawodnika (`403 restricted`), Anonimowy (`401 Unauthorized`)
  - Collection API: `Parent A` (`200`), Anonimowy (`401`)
  - Attendance API: blokada zapisu `present` przez rodzica (`403`), blokada IDOR RSVP dla obcego dziecka (`403`)
  - Player Photo Privacy Gate: własne dziecko (`200`), obce dziecko (`403`), Admin (`200`)
  - Bezpośrednie RLS w Postgres (`parent_players`): Parent A widzi dokładnie 2 własnych dzieci.
- `tests/delta051t8a-real-rls-auth.test.ts`: **6/6 PASS**
- `tests/delta051t8b-extended-db-checks.test.ts`: **7/7 PASS**

---

## F. PODGLĄD MOBILNY I LAN (PORT 3045)

- Serwer nasłuchuje na `0.0.0.0:3045`.
- Zweryfikowany dostęp LAN Wi-Fi: `http://192.168.0.131:3045` (`HTTP 200`).
- Zrzuty ekranu (1440px i 390px) zapisane w `screenshots/p10_3_2_qa/`:
  - `dashboard_1440.png` / `dashboard_390.png`
  - `match_experience_1440.png` / `match_experience_390.png`
  - `training_experience_1440.png` / `training_experience_390.png`
  - `player_passport_1440.png` / `player_passport_390.png`
  - `road_to_glory_1440.png` / `road_to_glory_390.png`

---

## G. REGRESJA KOŃCOWA

- `npm audit --omit=dev`: **0 vulnerabilities**
- `npx tsc --noEmit`: **0 errors**
- `npx next build --webpack`: **PASS** (38/38 tras wygenerowanych poprawnie na Next.js 16.4.6)
- Pełny pakiet regresyjny (16 plików testowych, 12 zestawów): **113/113 PASS, 0 FAIL, 0 SKIPPED**
