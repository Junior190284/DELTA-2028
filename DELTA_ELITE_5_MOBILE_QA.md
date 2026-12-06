# DELTA ELITE 5.0 — Mobile QA

## Macierz ręczna

Do sprawdzenia w DELTA DEV LAB dla Parent A/B, Coach A/B, Admin QA i Player QA.

| Szerokość | Portret | Landscape | Krytyczne sprawdzenia |
|---|---|---|---|
| 320 | ☐ | ☐ | brak overflow, header i dolna nav, formularz logowania |
| 360 | ☐ | ☐ | Player Passport, segmenty, modale |
| 390 | ☐ | ☐ | dashboard hero, Training check-in, calendar list |
| 430 | ☐ | ☐ | Match Hub, kolekcja, menu Więcej |
| 768 | ☐ | ☐ | przejście mobile/desktop, tabele i kalendarz |
| 1024 | ☐ | n/d | sidebar, szerokie modale |
| 1440 | ☐ | n/d | maksymalna szerokość i hierarchia |
| 1920 | ☐ | n/d | brak nadmiernego rozciągania treści |

## Kryteria

- Każdy target dotykowy ma co najmniej 44 px.
- Dolna nawigacja uwzględnia `safe-area-inset-bottom`.
- Brak poziomego scrolla na `html`, `body`, shellu i modalach.
- Focus klawiatury jest widoczny; skip-link trafia do `#delta-main-content`.
- Tekst metadanych nie schodzi poniżej 11 px.
- Empty/loading/error/restricted są czytelne bez koloru jako jedynego sygnału.
- Reduced motion nie uruchamia dekoracyjnych animacji ani hover lift.
- Brak zdjęcia, brak wydarzeń i funkcja wymagająca migracji mają bezpieczny fallback.

## P2 — wykonana walidacja dashboardu (2026-11-27)

Automatyczny Edge Playwright sprawdził portretowo 320, 360, 390, 430, 768, 1024 i 1440 px. Wynik: 7/7 bez poziomego overflow, kolizji Quick Actions i kolekcji, targetów poniżej 44 px, `video` oraz `canvas`. Potwierdzono stany `empty`, `error` i `restricted`; loading jest pokryty testem komponentu. `prefers-reduced-motion` ma wyłączone dekoracyjne animacje i hover lift.

- Wyniki: `screenshots/delta-elite5-p2/qa-results.json`.
- Po: `after-390.png`, `after-1440.png`.
- Przed: `before-390.png`, `before-1440.png`.
- Ręczna sesja wszystkich ról DEV LAB pozostaje otwarta; preview używa wyłącznie jawnie oznaczonych danych syntetycznych.

## Status etapu P1-P4

- [x] Semantyczne tokeny i experience themes.
- [x] Globalny focus, skip-link, 44 px fundament, safe-area zachowane.
- [x] Spokojniejszy ekran logowania z 48 px polami.
- [x] P2: DeltaEliteDashboard z pełną obsługą 320–1440 px, zero overflow, min 44 px przyciski (`tests/dashboard-elite5.test.ts`).
- [x] P3: DeltaEliteMatchExperience z mobilną tablicą taktyczną (`touch-action: pan-y`), pionowym stosem RSVP na <480 px, zero overflow (`tests/matchday-elite5.test.ts`).
- [x] P3 Hotfix: Usunięcie fikcyjnego czasu zbiórki (-45 min), integralność XP (+60 XP wyłącznie za zweryfikowaną obecność `present`, RSVP = 0 XP).
- [x] P4: DeltaEliteTrainingExperience z elastyczną bitwą treningową (brak blokady na sztywne 5v5), RSVP vs zweryfikowana obecność trenera (+40 XP), tactile pitch board i responsywnością 320–1440 px (`tests/training-elite5.test.ts`).
- [x] P5: DeltaElitePlayerExperience z Cinematic Player Hero, Personal Locker Room, Sport Passport, Road to Glory, Career Timeline, Sport XP Progression, Achievement Vault i Personal Records na 320–1440 px (`tests/player-elite5.test.ts`).
- [x] P6: DeltaEliteCollectionExperience z Cinematic INFERNO Hub, Premium Albumem Kart, Sklepem Paczek, statycznym fallbackiem walkoutu (brak blokady przy braku wideo) i pełną responsywnością 320–1440 px (`tests/collection-elite5.test.ts`).
- [x] P7: DeltaEliteFantasyExperience z kadrą 8 unikalnych zawodników (6 w pierwszym składzie + 2 na ławce), brakiem sztywnych pozycji, zamrażaniem składów przed kolejką, chipami Bench Boost i Training Boost, Tabelą Ligi i turniejem Inferno Cup (`tests/fantasy-elite5.test.ts`).
- [x] P8: DeltaElitePublicLanding z Cinematic Hero ("TWOJA DRUŻYNA. TWOJA HISTORIA. TWOJA DROGA DO WIELKOŚCI."), Product Showcase dla 8 modułów ELITE 5.0, Road to Glory Storytelling, 6 rangami kart, Parent Center, Zero Public PII i pełną responsywnością 320–1440 px (`tests/landing-elite5.test.ts`).
- [x] P9: Central Asset System (`lib/assets/deltaAssets.ts`), Premium Motion System (`styles/delta-motion.css`), Global Preview Cockpit na `/preview/elite5`, pełny rejestr zasobów i raport wydajności (`tests/motion-assets-p9.test.ts`).
- [x] Pełna zautomatyzowana macierz wizualna Edge Playwright (320, 360, 390, 430, 768, 1024, 1440 px) dla 7 tras: `/preview/match-experience`, `/preview/training-experience`, `/preview/player-experience`, `/preview/collection-experience`, `/preview/fantasy-experience`, `/preview/public-experience`, `/preview/elite5` — 49/49 CLEAN (0 overflow).
- [ ] Pełna sesja z rolami DEV LAB i zapis zrzutów przed/po.

## Final RC mobile audit — 2026-12-06

| Szerokość | Wynik |
|---|---|
| 320, 360, 390, 430 px | PASS: brak poziomego overflow i kolizji; dolna nawigacja widoczna |
| 768, 1024 px | PASS: poprawne przejście mobile/desktop |
| 1440 px | PASS po korekcie siatki Quick Actions do 3 kolumn |

- Poprawiono cztery wykryte klasy zbyt małych targetów: Intro, dwa CTA ligi i „WSZYSTKIE”; minimum 44 px.
- `prefers-reduced-motion` oraz mobile-first reguły dashboardu są pokryte testami.
- Testy po zmianie: dashboard + Match + Training + Navigation, 27/27 PASS.
- Zrzuty: `audit-screenshots/rc-dashboard-parent-390.png`, `audit-screenshots/rc-dashboard-parent-1440.png` (wykonane przed ostatnią drobną korektą targetów i siatki).
- Pełna ponowna sesja wszystkich ról na czystym seedzie pozostaje otwarta; reset lokalnego DEV LAB nie został wykonany.

