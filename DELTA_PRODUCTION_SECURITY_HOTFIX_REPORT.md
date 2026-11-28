# DELTA — Production Security Hotfix 001

- Data walidacji: 2026-11-28
- Gałąź: `hotfix/delta-production-security-p0`
- Lokalny commit poprawki: `50a3bec5ef7caf3c1cbd9278e7903de2f3d2f4f9`
- Baza hotfixu: `d897d80d9694909ef7e4f89d110bc36e4f4bdac6`

## Decyzja

**GO dla kontrolowanego Vercel Preview. NO-GO dla bezpośredniego wdrożenia produkcyjnego bez Preview, smoke testów i akceptacji właściciela.**

Poprawka usuwa wszystkie podatności zgłaszane przez `npm audit` i nie zawiera kodu ELITE 5.0 ani zmian biznesowych. Build webpack, TypeScript, krytyczne testy bezpieczeństwa, autoryzacji, nawigacji, dashboardu, kolekcji, paczek i optymalizacji obrazów przeszły. Natywny build Linux nie został wykonany, ponieważ Docker daemon nie działa; tę kontrolę musi zapewnić Vercel Preview.

## Zweryfikowany snapshot produkcyjny

- `git fetch origin main --prune` wykonano przed utworzeniem poprawki.
- `origin/main`: `d897d80d9694909ef7e4f89d110bc36e4f4bdac6` (`feat: add premium football dashboard theme`).
- Vercel project: `delta-2028`, `prj_tbp2aMgY1jclObviQiakAgVvHOg4`.
- Aktualny deployment produkcyjny: `dpl_4WxwFmfQkPUCAq3NXZoQEy16MBuw`, stan `READY`, target `production`.
- Git SHA deploymentu Vercel: `d897d80d9694909ef7e4f89d110bc36e4f4bdac6` — identyczny z `origin/main`.
- URL deploymentu: `delta-2028-mn0vul0la-tomaszrybacki-3187s-projects.vercel.app`.

Pracę wznowiono w istniejącym izolowanym, zarządzanym worktree:
`C:\Users\tomas\.codex\worktrees\delta-production-security-hotfix\DELTA_ELITE5_INTEGRATION`.
Nie utworzono drugiego worktree pod `D:\DELTA`, ponieważ poprawny izolowany worktree i wymagana gałąź już istniały. `D:\DELTA\DELTA_ELITE5_INTEGRATION` oraz worktree Antigravity nie były modyfikowane.

## Zakres poprawki

| Zależność | Przed | Po | Relacja |
|---|---:|---:|---|
| Next.js | 16.3.8 (`^16.3.8`) | **16.4.6** (exact) | bezpośrednia |
| sharp | 0.35.4 | **0.35.5** | opcjonalna, tranzytywna przez Next |
| sharp libvips packages | 1.3.3 | **1.3.4** | tranzytywna/native prebuilt |
| semver | 7.8.5 | **7.8.6** | tranzytywna |

Nie użyto `npm audit fix --force`, `overrides`, wyłączenia audytu ani usunięcia optymalizacji obrazów. Patch bezpieczeństwa `149d7287f875605a7a30546cb03892520f796c79` sprawdzono przed przeniesieniem; zawierał wyłącznie `package.json` i `package-lock.json`. Wersje odtworzono na produkcyjnym snapshocie zamiast wykonywać ślepy cherry-pick.

## Advisories i status

Baseline produkcji: 2 podatne pakiety runtime — 1 Critical (`next`) i 1 High (`sharp`); rekord Next agregował dziewięć advisory.

| Advisory | CVE | Istotność | Podatny zakres | Minimalny fix | Status |
|---|---|---|---|---|---|
| `GHSA-2464-fhr4-w9xw` | `CVE-2026-96889` | Critical | Next 16.0.0–16.4.0 | Next 16.4.1 + sharp 0.35.5 | FIXED |
| `GHSA-673q-mjm6-r5xr` | brak znanego CVE | Critical | Next 16.0.0–16.4.0 | Next 16.4.1 | FIXED |
| `GHSA-p3m5-59mp-jv5r` | `CVE-2026-94482` | High | Next 16.0.0–16.4.0 | Next 16.4.1 | FIXED |
| `GHSA-mfr8-8qww-v76h` | `CVE-2026-119790` | Moderate | Next 16.3.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-vc7v-qv4w-wrv8` | `CVE-2026-119351` | Moderate | Next 16.2.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-7qx7-33qx-rqx2` | `CVE-2026-119347` | Moderate | Next 16.0.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-f3mh-rxg3-f5g2` | `CVE-2026-119346` | Moderate | Next 16.0.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-pc58-hwjq-p385` | `CVE-2026-119348` | Moderate | Next 16.0.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-rhh4-g77r-r9qj` | `CVE-2026-119349` | Moderate | Next 16.0.0–16.4.4 | Next 16.4.5 | FIXED |
| `GHSA-wq5f-xc86-pv6w` | `CVE-2026-96889` | High | sharp <0.35.5 | sharp 0.35.5 / librsvg 2.63.2 | FIXED |

Oficjalne źródła sprawdzono ponownie 2026-11-28: GitHub Advisory Database oraz security advisories `vercel/next.js` i `lovell/sharp`, w tym:

- https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw
- https://github.com/advisories/GHSA-673q-mjm6-r5xr
- https://github.com/advisories/GHSA-p3m5-59mp-jv5r
- https://github.com/advisories/GHSA-wq5f-xc86-pv6w

## Audit przed i po

| Kontrola | Wynik |
|---|---|
| Baseline `npm audit --json` | 2 podatne pakiety: 1 Critical, 1 High |
| Po poprawce `npm audit --json` | 0 Critical/High/Moderate/Low; total 0 |
| Po poprawce `npm audit --omit=dev` | `found 0 vulnerabilities` |
| `npm ls next` | `next@16.4.6` |
| `npm ls sharp` / `npm explain sharp` | `sharp@0.35.5`, opcjonalny przez `next@16.4.6` |

## Zmienione pliki

- `package.json` — exact pin Next 16.4.6 i skrypt testu security harness.
- `package-lock.json` — Next/SWC 16.4.6, sharp 0.35.5, libvips packages 1.3.4 oraz wymagany semver 7.8.6.
- `tests/next-server-extension-loader.mjs` — adapter surowego Node ESM dla publicznych importów `next/*` i aliasu `@/`.
- `tests/register-next-test-loader.mjs` — rejestracja loadera przez stabilne `node:module.register()`.
- `DELTA_PRODUCTION_SECURITY_HOTFIX_REPORT.md` — niniejszy raport.

Nie zmieniono kodu runtime aplikacji, Supabase, schematu, RLS, ekonomii, Fantasy ani funkcji ELITE 5.0.

## Naprawa security harness

Przyczyną nieweryfikowalnego testu był surowy resolver Node ESM: poprawne dla Next.js importy `next/server`, `next/headers` oraz alias `@/` nie są rozwiązywane tak jak przez bundler Next. Kod aplikacji pozostał zgodny z dokumentacją Next. Loader testowy mapuje wyłącznie te importy; nie mockuje kontroli bezpieczeństwa i nie zmienia asercji.

`npm run test:game-profile-security`: **11/11 PASS**, w tym 401 bez sesji, ignorowanie obcego `userId`, blokada metod mutujących i brak zapisów/XP.

## Walidacja

| Kontrola | Wynik |
|---|---|
| `npm ci` | PASS; 86 packages, 0 vulnerabilities |
| TypeScript `tsc --noEmit` | PASS |
| `next build --webpack` | PASS; compile, TypeScript, 32/32 stron, manifest tras |
| Domyślny `npm run build` (Turbopack, Windows Node 24.18) | INCONCLUSIVE; proces zawiesił się po ostrzeżeniu Next o worker-thread bug i został przerwany po braku postępu |
| Design System / Navigation / OAuth | PASS: 27/27 |
| Dashboard V4/V4.2 | PASS: 13/13 |
| Card state / Economy / Gamification | PASS: 81/81 |
| Auth/security/IDOR/photo/V6E/mobile access | PASS: 40/40, w tym game-profile 11/11 |
| Match Hub / Training / Career / Sports XP / Landing | PASS: 45/45 |
| Kolekcja i paczki — bramka ukierunkowana | PASS: 49/49; osobny zastany test albumu 5/6 |
| Push / notifications / home priority | PASS: 69/69 |
| Preview HTTP security na lokalnym production server | PASS: 5/5; localhost 200, produkcyjne hosty 404 |
| sharp Windows | PASS: encode/decode PNG, JPEG, WebP, AVIF (AVIF raportowany jako kontener HEIF) |
| Next Image Optimizer | PASS: HTTP 200, `image/webp`, 8918 B |
| Smoke HTTP | PASS: `/` 200, `/login` 200, `/dashboard` 307 do login, `/api/game/profile` 401 |
| Logowanie serwera | PASS w zakresie smoke; brak sekretów/danych graczy w logu, tylko ostrzeżenie Node/Next |

Zbiorcza próba wszystkich lokalnych `*.test.ts` poza stagingiem uruchomiła **714 testów: 699 PASS, 15 FAIL**. Po uruchomieniu wymaganego serwera test HTTP przeszedł 5/5. Pozostałe 14 niepowodzeń:

- 12 to zastane ograniczenia uruchamiania testów przez surowy Node (`.tsx`, extensionless relative imports oraz import wartości typu bez `import type`); build Next i dedykowane skrypty tych obszarów przechodzą.
- `pack-opening-v2-album-integration` oczekuje nieobecnej etykiety `already_opened_reconciliation` (5/6 PASS). Test i komponent są niezmienione względem bazowego SHA.
- `pack-opening-v2-ui5-polish` zakłada brak `three`, choć `three` istnieje już w bazowym `package.json`; hotfix go nie dodaje.

Nie oznaczono tych testów jako PASS i nie poprawiano ich poza zakresem dependency-only hotfixu.

## Kontrole niewykonane

- Linux/Vercel-compatible local build: **NOT_VERIFIED**. Docker CLI 29.9.3 jest zainstalowany, ale Docker Desktop Linux daemon nie działa (`dockerDesktopLinuxEngine` pipe missing).
- Rzeczywiste logowanie OAuth, sesja użytkownika i testy na żywej bazie: **NOT_EXECUTED** — świadomie nie używano produkcyjnych danych ani sekretów.
- Staging E2E, live Supabase/RLS i testy wymagające zewnętrznych credentiali: **NOT_EXECUTED**.
- Deployment Vercel Preview: **NOT_EXECUTED** zgodnie z zakazem deploymentu.

## Ryzyka i obserwacje

1. Vercel Preview musi potwierdzić domyślny Linux/Turbopack build. Lokalny wspierany build webpack jest zielony, ale Windows/Node 24 ujawnił znane ostrzeżenie i zawieszenie Turbopack.
2. `/api/cards/collection` zwrócił 200 w syntetycznym smoke teście; obecna trasa polega na Supabase/RLS i udostępnia katalog kolekcji. To zachowanie bazowe, niezmienione przez hotfix, ale powinno pozostać w osobnym audycie autoryzacji/PII.
3. Zastany runner zbiorczy nie obsługuje wszystkich TSX/importów identycznie jak Next. Nie blokuje krytycznych dedykowanych testów, ale warto naprawić go w osobnym zadaniu test-infrastructure.
4. Rollback do aktualnego artefaktu produkcyjnego przywróci Next 16.3.8 i sharp 0.35.4, czyli ponownie otworzy Critical/High.

## Plan wydania

1. Wypchnąć wyłącznie commit `50a3bec` i commit raportu na gałąź hotfix po akceptacji właściciela.
2. Utworzyć kontrolowany Vercel Preview z izolowanymi/non-production danymi.
3. Potwierdzić Linux build, `npm audit`, login/logout, ochronę dashboardu i API, kolekcję/paczki oraz `/_next/image`.
4. Uzyskać akceptację właściciela na podstawie Preview i niniejszego raportu.
5. Zmergować minimalny hotfix do `main` bez ELITE 5.0 i wykonać deployment.
6. Po wdrożeniu sprawdzić SHA deploymentu, `/_next/image`, logowanie, dashboard, kolekcję/paczki i logi błędów.
7. W razie regresji preferować szybki forward-fix. Bezpieczny rollback kodowy to zweryfikowany Next 16.4.5 + sharp 0.35.5 z nowym lockfile i ponownym audytem; rollback do 16.3.8 jest tylko awaryjną, krótkotrwałą opcją z jawnym przywróceniem podatności.

## Granice wykonania

Nie wykonano push, merge do `main`, deploymentu, migracji ani zmian bazy produkcyjnej.
