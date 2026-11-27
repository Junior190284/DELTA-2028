# DELTA-052A — ROAD TO GLORY CAREER ENGINE ARCHITECTURE

## 1. WPROWADZENIE I CEL ARCHITEKTONICZNY

Celem modułu **DELTA-052A** jest dostarczenie niezależnej od stylistyki i wyglądu, deterministycznej warstwy logiki kariery zawodnika (**Career Engine Core**), spójnej z systemem Road to Glory, paszportem sportowym (Sport Passport), stadionową progresją XP oraz rygorystycznymi zasadami integralności danych DELTA Górny Mokotów 2018.

Silnik został zrealizowany w pełnej izolacji w osobnym worktree: `D:\DELTA\DELTA_CAREER_ENGINE` na gałęzi `feature/delta-052-career-engine`, bez ingerencji w równolegle prowadzone prace wizualne Codexa (DELTA ELITE 5.0) oraz bez modyfikacji gałęzi integracyjnej.

---

## 2. ŹRÓDŁA PRAWDY (SOURCES OF TRUTH)

Silnik agreguje wyłącznie rzeczywiste dane z autorytatywnych tabel i czystych kalkulatorów:

| Typ Danych | Tabela / Moduł Źródłowy | Reguła Integralności / Status Prawdy |
|---|---|---|
| **Tożsamość zawodnika** | `players`, `profiles`, `teams` | Unikalny `player_id`, weryfikacja RLS rodzic/sztab |
| **Treningi sportowe** | `training_attendance`, `training_sessions` | **Wyłącznie status `present` na zakończonej sesji (+40 XP)**. Deklaracje `yes` (RSVP rodzica), `no`, `maybe`, `absent` dają **0 XP**. |
| **Mecze oficjalne** | `matches`, `match_attendance`, `match_lineup` | **Wyłącznie mecze ze statusem `played` i obecnością `present` (+60 XP)**. |
| **Wydarzenia meczowe (gole/asysty)** | `match_events` | Zliczane wyłącznie gdy zawodnik ma potwierdzoną obecność w meczu. |
| **Punkty Doświadczenia (XP)** | `lib/stadium/xp-calculator.ts` | Deterministyczny kalkulator V7F.3B.2, deduplikacja Set ID, obsługa strefy Europe/Warsaw i DST. |
| **Osiągnięcia i odznaki** | `user_achievements`, `ACHIEVEMENTS_CATALOG` | Idempotentny rejestr, rozróżnienie reguł zatwierdzonych od propozycji. |
| **Karty kolekcjonerskie** | `user_cards`, `card_definitions` | Rzeczywisty stan posiadania kart, obliczanie unikalnych sztuk (baza 120 kart). |
| **Punkty Delta Points (DP)** | `user_delta_points` | Punkty ekonomiczne rodzica (nie są fikcyjnie modyfikowane ani dopisywane). |

---

## 3. STRUKTURA MODUŁU (`lib/career/`)

```
lib/career/
├── careerTypes.ts           # Kompletny model typów danych, statusów i kontraktu ViewModel
├── careerService.ts         # Główny agregator danych, wyliczanie stanu i tworzenie ViewModelu
├── careerStats.ts           # Wyliczanie statystyk treningowych, oficjalnych meczów i rekordów
├── careerTimeline.ts        # Deterministyczny generator osi czasu kariery ze stabilnymi ID
├── careerMilestones.ts      # Kamienie milowe oraz silnik podziału na sezony sportowe
├── achievementRegistry.ts   # Centralny rejestr osiągnięć (zatwierdzone + propozycje do akceptacji)
├── careerViewModel.ts       # Fabryka stanów kontraktu (ready, loading, empty, restricted, error)
└── index.ts                 # Główny barrel export modułu
```

---

## 4. GWARANCJE BEZPIECZEŃSTWA I INTEGRALNOŚCI

1. **Ścisłe rozdzielenie statystyk**: Gry kontrolne i sparingi treningowe nie wpływają na statystyki oficjalnych meczów ligowych.
2. **Brak fikcyjnych danych**: Jeśli zawodnik nie ma rozegranych meczów lub bramek, silnik prezentuje wartość `0` lub `Brak`, nigdy losowe lub sztuczne wartości.
3. **Idempotencja i stabilność ID**: Każde zdarzenie na osi czasu (`event-match-{id}`, `event-tr-{id}`) ma stabilny hash/identyfikator. Ponowne przeliczenie zwraca identyczny zbiór.
4. **Korekty historyczne**: Aktualizacja protokołu meczowego lub obecności przez trenera automatycznie aktualizuje statystyki sumaryczne i rekordy osobiste bez pozostawiania artefaktów.
5. **Ochrona IDOR i PII**: Endpoint `/api/career` i `/api/career/[playerId]` weryfikuje sesję użytkownika oraz powiązanie rodzica w tabeli `parent_players`. Próba odpytania obcego dziecka zwraca stan `restricted` (HTTP 403).

---

## 5. REZULTATY TESTÓW I WERYFIKACJI

- **Unit & Integration Suite (`tests/career-engine-delta052.test.ts`)**: 8/8 testów zaliczonych (100% pass).
- **Sports XP Integrity Suite (`tests/v7f3b2-sports-xp.test.ts`)**: 13/13 testów zaliczonych (100% pass).
- **TypeScript (`tsc --noEmit`)**: Zakończone kodem 0 (brak błędów typowania).
- **Production Build (`next build --webpack`)**: Zakończony pomyślnie (kod 0), wszystkie trasy dynamiczne i statyczne wygenerowane poprawnie, w tym `/api/career`, `/api/career/[playerId]` oraz neutralny ekran `/qa/career-engine`.
