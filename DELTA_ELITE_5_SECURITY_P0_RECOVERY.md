# DELTA ELITE 5.0 — Security P0 Recovery

Zadanie: `DELTA-ELITE5-SECURITY-001`

Data: 2026-11-27

Branch: `fix/delta-elite5-security-p0`

Zweryfikowana baza integracyjna: `8e702dfb7482ce3203339988531ae5aa70241a91`

Commit poprawki zależności: `149d7287f875605a7a30546cb03892520f796c79`

## Decyzja

P0 zależności jest zamknięte na tej gałęzi. `npm audit --json` oraz `npm audit --omit=dev` po czystym `npm ci` raportują 0 podatności. Poprawka jest ograniczona do `package.json` i `package-lock.json`; nie zmienia kodu, Supabase, ekonomii ani funkcji produktu.

Nie wykonano push, deploymentu ani integracji z `integration/delta-elite-5-release`/`main`.

## Izolacja i źródło

Worktree integracyjny `D:\DELTA\DELTA_ELITE5_INTEGRATION` wskazywał HEAD `8e702df`, lecz zawierał niezacommitowane zmiany Career Engine (prawdopodobny P10.3). Nie skopiowano ich ani nie zmodyfikowano. Worktree security utworzono z ostatniego weryfikowalnego commitu `8e702df`.

## Stan przed i po

| Pakiet | Relacja | Przed | Po | Powód wyboru |
|---|---|---:|---:|---|
| `next` | bezpośrednia | 16.3.8 | **16.4.6 (exact pin)** | Najnowszy stabilny patch 16.x dostępny w czasie audytu; obejmuje poprawki 16.4.1 i 16.4.5 |
| `sharp` | opcjonalna, tranzytywna przez Next | 0.35.4 | **0.35.5** | Minimalna wersja z poprawionym librsvg 2.63.2; wymuszona przez `next@16.4.6` |
| libvips bundle | natywny składnik sharp | 8.18.6 | **8.18.7** | Dostarczany przez prebuilt sharp 0.35.5 |
| librsvg bundle | natywny składnik sharp | 2.62.91 | **2.63.2** | Wersja naprawiająca CVE-2026-96889 |
| libheif bundle | natywny składnik sharp | 1.23.2 | **1.23.5** | Wersja z nowego prebuilt sharp; AVIF przetestowany |

Nie dodano `overrides`, nie użyto `npm audit fix --force` i nie wyłączono żadnej kategorii audytu.

## Podatności odtworzone

Baseline `npm audit`: 2 podatne pakiety runtime — 1 Critical (`next`) i 1 High (`sharp`). Rekord `next` agregował dziewięć advisory.

| GHSA / CVE | Istotność | Podatny zakres | Fix | Ocena DELTA | Status |
|---|---|---|---|---|---|
| `GHSA-2464-fhr4-w9xw`; brak osobnego CVE w GHSA, upstream `CVE-2026-96889` | Critical | Next 16.0.0–16.4.0; sharp <0.35.5 | Next ≥16.4.1 + sharp ≥0.35.5 | Image Optimizer jest aktywny, a `remotePatterns` dopuszcza Supabase; możliwy runtime Linux/glibc. Brak `dangerouslyAllowSVG` obniża ekspozycję, lecz nie usuwa ryzyka | **FIXED** |
| `GHSA-673q-mjm6-r5xr`; brak znanego CVE | Critical | Next 16.0.0–16.4.0 | Next ≥16.4.1 | App Router jest używany, ale w snapshotcie nie znaleziono `use cache`; brak obecnej ścieżki typed-array nie uzasadnia pozostawienia podatnego frameworka | **FIXED** |
| `GHSA-p3m5-59mp-jv5r`, `CVE-2026-94482` | High | Next 16.0.0–16.4.0 | Next ≥16.4.1 | App Router jest używany; nie znaleziono Server Actions (`use server`), więc bieżąca wykorzystywalność jest niska | **FIXED** |
| `GHSA-mfr8-8qww-v76h`, `CVE-2026-119790` | Moderate | Next 16.3.0–16.4.4 | Next ≥16.4.5 | Nie znaleziono `use cache`/`unstable_cache` w analizowanym zakresie | **FIXED** |
| `GHSA-vc7v-qv4w-wrv8`, `CVE-2026-119351` | Moderate | Next 16.2.0–16.4.4 | Next ≥16.4.5 | `cacheComponents` nie jest włączone; brak wykrytej ścieżki | **FIXED** |
| `GHSA-7qx7-33qx-rqx2`, `CVE-2026-119347` | Moderate | Next 16.0.0–16.4.4 | Next ≥16.4.5 | Image Optimizer jest publicznym runtime endpointem; istotne mimo braku jawnego SVG opt-in | **FIXED** |
| `GHSA-f3mh-rxg3-f5g2`, `CVE-2026-119346` | Moderate | Next 16.0.0–16.4.4 | Next ≥16.4.5 | Aplikacja ma Proxy/Middleware i auth cookies; potencjalnie istotne dla poufności sesji | **FIXED** |
| `GHSA-pc58-hwjq-p385`, `CVE-2026-119348` | Moderate | Next 16.0.0–16.4.4 | Next ≥16.4.5 | Główny target to Vercel, nie samodzielny serwer forwardujący odpowiedzi; ryzyko niższe, patch wymagany | **FIXED** |
| `GHSA-rhh4-g77r-r9qj`, `CVE-2026-119349` | Moderate | Next 16.0.0–16.4.4 | Next ≥16.4.5 | Brak `use cache` z binary args; brak wykrytej ścieżki | **FIXED** |
| `GHSA-wq5f-xc86-pv6w`, `CVE-2026-96889` | High | sharp <0.35.5 | sharp ≥0.35.5 / librsvg 2.63.2 | Next Image Optimization przetwarza obrazy w runtime; na Vercel Linux/glibc wpływ może obejmować RCE | **FIXED** |

Źródła weryfikacji: GitHub Advisory Database dla każdego GHSA, advisories `vercel/next.js` i `lovell/sharp`, release Next 16.4.5/16.4.6 oraz metadata npm. W GHSA dla dwóch krytycznych błędów GitHub nadal podaje „No known CVE”; raport nie przypisuje im sztucznego numeru CVE.

## Kompatybilność

- Node.js: Next 16.4.6 i sharp 0.35.5 wymagają `>=20.9.0`; testowano na Windows z Node 24.18.0. Next automatycznie przełączył eksperymentalny Turbopack plugin runtime z `workerThreads` na `childProcesses` z powodu znanego błędu Node 24 — build pozostał poprawny.
- React/React DOM: pozostawiono 19.3.0; zakres peer Next 16.4.6 dopuszcza React 19.
- TypeScript: pozostawiono 5.9.3; wymaganie Next 16 to co najmniej 5.1.
- Supabase: `@supabase/ssr@0.12.7` i `@supabase/supabase-js@2.116.0` bez zmian; build Proxy/App Router przeszedł. Nie łączono się z bazą.
- Vercel/Linux: lockfile zawiera właściwe paczki SWC i sharp 0.35.5 dla Linux glibc/musl oraz libvips 1.3.4. Natywny build Linux nie został wykonany: Docker daemon nie działał, a WSL zwrócił `E_ACCESSDENIED`. Wymaga potwierdzenia w CI przed wdrożeniem.

## Wyniki walidacji

| Kontrola | Wynik |
|---|---|
| `npm ci` po zmianie lockfile | PASS; 86 packages, 0 vulnerabilities |
| `npm audit --json` | PASS; 0 Critical/High/Moderate/Low |
| `npm audit --omit=dev` | PASS; 0 vulnerabilities |
| TypeScript `tsc --noEmit --incremental false` | PASS |
| Production build Next 16.4.6 | PASS; compile, TypeScript i 38/38 stron |
| Design System, Dashboard, Match, Training, Career, Sports XP, Navigation | PASS 86/86 |
| Collection, Pack Opening, Fantasy, Gaming, Landing, Motion & Assets | PASS 124/124 |
| Security/RLS/IDOR syntetyczne | 59/60; 59 PASS, `game-profile-security` NOT VERIFIED przez istniejący błąd resolvera ESM `next/server` przed asercjami |
| Edge Playwright | PASS: 320/360/390/430/768/1024/1440, stany empty/error/restricted, brak overflow/video/WebGL |
| sharp Windows PNG/JPEG/WebP/AVIF | PASS; dekodowanie i kodowanie wszystkich czterech formatów |
| Next Image Optimizer | PASS; HTTP 200, negocjacja `image/webp`, `Vary: Accept`, zmniejszenie testowego PNG do 8918 B |
| Runtime logging | PASS warunkowy; serwer startował i logował oczekiwany błąd DNS syntetycznego Supabase bez ujawnienia sekretów |
| Linux native build | NOT VERIFIED — brak działającego Docker daemon/WSL |

Pierwsza próba zwykłego `tsc` nie wykonała diagnostyki, ponieważ sandbox blokował zapis `tsconfig.tsbuildinfo`; poprawny przebieg z `--incremental false` przeszedł. Analogicznie pierwszy build nie mógł utworzyć `.next` w sandboxie; powtórzony z prawem zapisu przeszedł. Nie są to błędy aplikacji.

## Zmienione pliki

- `package.json` — exact pin `next@16.4.6`.
- `package-lock.json` — Next/SWC 16.4.6, sharp 0.35.5 i prebuilt libvips 1.3.4.
- `DELTA_ELITE_5_SECURITY_P0_RECOVERY.md` — niniejszy raport (osobny commit dokumentacyjny).

## Ryzyko aktualnej produkcji i minimalny hotfix

Lokalny ref `origin/main` (`d897d80d9694909ef7e4f89d110bc36e4f4bdac6`) ma ten sam `next@16.3.8` i `sharp@0.35.4`, więc mieści się w zakresach Critical/High. Nie wykonywano fetch ani modyfikacji `main`; ocena dotyczy lokalnie dostępnego refu.

Zalecany osobny hotfix produkcyjny:

1. Utworzyć branch hotfix z aktualnego, ponownie pobranego `origin/main`.
2. Przenieść wyłącznie zmianę `package.json`/`package-lock.json` odpowiadającą commitowi `149d728` — bez kodu ELITE/Career.
3. Wykonać `npm ci`, oba audyty, TypeScript, build Linux w CI, smoke auth/dashboard i test Image Optimizer.
4. Po zatwierdzeniu wdrożyć standardowym procesem awaryjnym; monitorować błędy `_next/image`, auth Proxy i 5xx.

## Integracja i rollback

Integracja z ELITE: po aktualizacji bazowego brancha integracyjnego zastosować commit `149d728`, rozwiązać lockfile przez ponowne `npm install --save-exact next@16.4.6` tylko jeśli branch zmienił zależności, a następnie powtórzyć pełne bramki. Nie kopiować niezacommitowanego P10.3 automatycznie.

Rollback nie może przywrócić podatnego 16.3.8. Jeśli 16.4.6 wywoła regresję, bezpieczny rollback kodowy to zweryfikowany `next@16.4.5` z `sharp@0.35.5`, nowy lockfile, ponowny audit i build. Rollback deploymentu do starego artefaktu jest dopuszczalny wyłącznie jako krótkotrwała reakcja operacyjna, ponieważ ponownie otwiera Critical/High.
