# DELTA ELITE 5.0 — Visual Audit

Data audytu: 2026-11-27  
Baza: `origin/feature/delta-046-premium-public-experience` (`2c209e6`)  
Zakres: rzeczywiste trasy, `TeamHub`, panel administracyjny, komponenty treningu, kalendarza, kolekcji, profilu, Match Hub i istniejące laboratoria DEV.

## Macierz priorytetów

| Priorytet | Obszar | Dowód w kodzie | Problem | Działanie |
|---|---|---|---|---|
| P0 | Fundament | `globals.css`, `delta-tokens.css`, liczne CSS modułów | Jednocześnie używane są czernie, slate, bursztyn, stare złoto i kilka czerwieni | Jeden semantyczny fundament ELITE 5.0 z aliasami zgodności |
| P0 | Mobile | `TeamHub`, kalendarz, admin, duże modale | Gęste ekrany oraz lokalne wymiary poniżej wygodnego targetu | 44 px minimum, poziome segmenty, safe areas, kontrola overflow |
| P0 | A11y | shell i interaktywne karty | Nierówny focus; część elementów działa jak przycisk bez spójnej informacji | Globalny `focus-visible`, skip-link, semantyczne statusy i progressbar |
| P1 | Shell | `DeltaAppShell`, sidebar, bottom nav | Dobra architektura, lecz wizualnie niezależna od kontekstu modułu | Motywy club/match/training/collection/inferno na wspólnym shellu |
| P1 | Dashboard | `TeamHub` home i dashboard UI4 | Wiele sekcji walczy o równą uwagę | Event-first, następne wydarzenie i Player Passport jako poziom 1 |
| P1 | Training/Calendar | `DeltaTrainingCenter20`, `SmartCalendarPro` | Bardzo funkcjonalne, lecz gęste; mała typografia i lokalne style | Spokojniejsze powierzchnie, segmenty, stany i mobile-first toolbar |
| P1 | Match Hub | `DeltaMatchHub20`, `MatchDayMode` | Kilka języków wizualnych tablicy wyników i statusów | Match Experience z jednym scoreboardem i osią czasu |
| P1 | Stany systemowe | moduły i modale | Empty/loading/error/restricted są niespójne | Wspólny `DeltaStatusPanel` i istniejący `DeltaSkeleton` |
| P2 | Collection/Pack | kolekcja, 3D, pack opening v2 | Wysoka jakość efektów, ale duży koszt zasobów i kilka silników prezentacji | Zachować lazy loading; zunifikować obudowę i fallback |
| P2 | Parent/Coach/Admin | `MyChildCenter`, `AdminPanel` | Gamingowe akcenty przenikają do zadań operacyjnych | Calm professional mode; gęste tabele tylko na desktopie |
| P2 | Typografia | globalny CSS | Rozmiary 6–10 px w starszych modułach | Minimum 11–12 px dla metadanych; 14–16 px dla treści |
| P3 | Assety | `public/assets`, `public/media` | Wiele ciężkich PNG i filmów, duplikaty stadionów i walkoutów | Budżety, formaty nowej generacji, manifest i selektywne preloady |

## Pokrycie ekranów

- Publicczny landing: objęte etapem P8; zaimplementowano `DeltaElitePublicLanding` z Cinematic Hero, 8-filarowym Product Showcase, Road to Glory Storytelling, 6 rangami kart kolekcjonerskich, Parent Center oraz stopką z zerowym ujawnieniem PII.
- Motion & Central Assets: objęte etapem P9; wdrożono centralny rejestr zasobów (`DELTA_ELITE_5_MASTER_ASSET_REGISTRY.md`), Central Asset System (`lib/assets/deltaAssets.ts`), Premium Motion System (`styles/delta-motion.css`) oraz Global Preview Cockpit na `/preview/elite5`.
- Logowanie: objęte etapem P1; spokojny parent/coach visual mode i 48 px controls.
- Dashboard i shell: objęte etapem P1-P2; kontekstowe experience themes, fundament mobile oraz DeltaEliteDashboard.
- Match Hub: objęte etapem P3; zaimplementowano `DeltaEliteMatchExperience` z cinematic faceoff hero, centrum przygotowania meczowego, panelem RSVP rodzica, elastyczną tablicą taktyczną, osią czasu i historią. Wprowadzono hotfix integralności XP i usunięto domyślny czas zbiórki.
- Training Center: objęte etapem P4; zaimplementowano `DeltaEliteTrainingExperience` z Cinematic Training Hero, Training Check-In (RSVP vs zweryfikowana obecność trenera +40 XP), Training Battle ze wsparciem dla dowolnych składów (brak blokady na 5v5), blokiem Performance & Attendance oraz Training History.
- Player Passport & Road to Glory: objęte etapem P5; zaimplementowano `DeltaElitePlayerExperience` z Cinematic Player Hero, Personal Locker Room, Sport Passport, Road to Glory, Career Timeline, Sport XP Progression, Achievement Vault oraz Personal Records, w 100% zintegrowane z kontraktem CareerViewModel.
- Collection & Inferno: objęte etapem P6; zaimplementowano `DeltaEliteCollectionExperience` z Cinematic INFERNO Hub, Premium Albumem Kart, Sklepem Paczek, statycznym fallbackiem animacji Walkout oraz postępem kolekcji DELTA DARK INFERNO.
- Fantasy League: objęte etapem P7 (FANTASY ONLY); zaimplementowano `DeltaEliteFantasyExperience` z kadrą 8 graczy (6 podstawa + 2 ławka), brakiem sztywnych pozycji, zamrażaniem składów przed kolejką, chipami Bench Boost i Training Boost, Tabelą Ligi i Inferno Cup.
- GAME INFERNO (Gra RPG 3D, Plac DELTY, eksploracja stadionu 3D, NPC): decyzją zarządczą odłożone na później (**DEFERRED**).
- Calendar, Parent/Coach/Admin: zinwentaryzowane; nie zmieniono ich logiki.
- Powiadomienia, ustawienia i menu Więcej: korzystają ze wspólnego shellu, ale wymagają dalszego ujednolicenia modal surfaces.

## Zasady implementacji

1. Nie zmieniać źródeł danych, ekonomii, autoryzacji, RLS ani reguł gry.
2. Najpierw tokeny i wspólne komponenty, następnie ekrany.
3. Animować wyłącznie prawdziwe zmiany stanu; respektować reduced motion.
4. Utrzymać istniejące dynamic imports i bezpieczne fallbacki materiałów filmowych.
5. Każdy etap kończyć lintem, testami właściwego obszaru i buildem.

