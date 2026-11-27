# DELTA ELITE 5.0 — MACIERZ TESTÓW FUNKCJONALNYCH I E2E (P10.1)

Kompleksowy plan testów integracyjnych i funkcjonalnych dla modułów P1–P9.

---

## Macierz Przypadków Testowych

| ID | Moduł | Typ testu | Rola | Warunki początkowe | Dane syntetyczne | Akcja użytkownika | Oczekiwany rezultat UI | Efekt w bazie / API | Zachowanie po odświeżeniu | Zachowanie przy błędzie sieci | Ochrona przed race condition |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **TC-01** | **Auth / Login** | Integracyjny | Anonim | Niezalogowany | `parent@delta.test` | Wprowadzenie poprawnych danych i kliknięcie „Zaloguj się” | Przejście do Dashboardu w motywie rodzica (`delta-experience-parent`) | Utworzenie sesji Supabase Auth w ciasteczku | Zachowanie sesji użytkownika | Komunikat o błędzie połączenia | Blokada formularza na czas logowania |
| **TC-02** | **Dashboard** | Wizualny / E2E | Parent | Zalogowany rodzic | Profil „Zawodnik Alfa” | Przełączenie aktywnego profilu dziecka | Aktualizacja danych w hero i pasku postępu Career Engine | Zmiana `active_player_id` w sesji profilu | Zapamiętany wybrany profil | Prezentacja stanu offline z cache | Blokada podwójnego kliknięcia |
| **TC-03** | **Match Day RSVP** | Funkcjonalny | Parent | Nadchodzący mecz | Mecz ID: `demo-next`, status `scheduled` | Zaznaczenie deklaracji „Będę na meczu” | Zmiana badge RSVP na zielony „Potwierdzona obecność” | Zapis do tabeli `attendance` (`rsvp_status: 'yes'`), 0 XP | Utrzymany status deklaracji | Wyświetlenie toastu błędu i powrót do poprzedniego stanu | Przycisk wyłączony (`disabled`) podczas wysyłania |
| **TC-04** | **Match Day Attendance** | Funkcjonalny | Coach | Mecz w toku / po meczu | Lista 12 zawodników | Zaznaczenie obecności fizycznej `present` dla zawodnika | Wyświetlenie protokołu XP (+60 XP) | Aktualizacja `attendance.status = 'present'`, naliczenie +60 Sports XP | Obecność oznaczona na stałe | Blokada zapisu z opcją ponowienia | Transakcja atomowa w bazie |
| **TC-05** | **Training RSVP vs Presence** | Integracyjny | Parent / Coach | Zaplanowany trening | Trening ID: `tr-2018-01` | 1. Rodzic klika RSVP (Tak); 2. Trener zatwierdza obecność | 1. RSVP: 0 XP; 2. Trener: komunikat +40 XP | 1. Zapis RSVP; 2. Zapis weryfikacji trenera i trigger +40 XP w Career Engine | Dane zsynchronizowane | Informacja o braku połączenia | Blokada podwójnego naliczenia XP (unikalny klucz `player_event_id`) |
| **TC-06** | **Training Battle** | Funkcjonalny | Coach | Sesja treningowa | 9 obecnych zawodników | Przeciągnięcie graczy do składów 4 vs 5 | Płynne rozmieszczenie na tablicy bez błędu 5v5 | Zapis składów do `training_drills` | Zachowany układ taktyczny | Lokalny fallback stanu | Brak kolizji drag-and-drop |
| **TC-07** | **Player Passport** | Funkcjonalny | Player / Parent | Profil gotowy (`ready`) | `CareerViewModel` Mikołaj Warszawa | Przegląd zakładek: Oś Czasu, Kamienie Milowe, Rekordy | Wyświetlenie zweryfikowanych statystyk bez presji na wyniki | Zapytanie `GET /api/career/[playerId]` | Komponent serwerowy / hydratacja | Prezentacja eleganckiego stanu `error` z przyciskiem odświeżenia | Obsługa równoległego odczytu z cache |
| **TC-08** | **Achievement Claim** | Funkcjonalny | Player | Spełniony warunek odznaki | Odznaka „Mistrz Frekwencji” | Kliknięcie „Odbierz nagrodę” | Animacja sprężysta (`e5-motion-pop`), odznaka zmienia stan na `claimed` | `POST /api/achievements/claim-reward`, przyznanie +50 DP | Odznaka oznaczona jako odebrana | Przywrócenie możliwości kliknięcia | Blokada podwójnego odbioru w API |
| **TC-09** | **Pack Opening Video** | Integracyjny / E2E | Player | Dostępne saldo 100 DP | Paczka Gold Master | Kliknięcie „Otwórz paczkę” | Odtworzenie wideo walkoutu z widocznym przyciskiem „Pomiń animację” | Odliczenie 100 DP, losowanie karty w bazie | Karta dodana do albumu | Karta przyznana atomowo w bazie przed startem wideo | Blokada wielokrotnego zakupu (`isOpeningPack`) |
| **TC-10** | **Pack Opening Offline** | Funkcjonalny | Player | Wyłączona sieć / brak pliku wideo | Paczka Inferno | Kliknięcie „Otwórz paczkę” przy błędzie wideo | Natychmiastowe odkrycie statycznej karty fallbackowej | Karta w albumie | Album zawiera wylosowaną kartę | Karta bezpiecznie zapisana w bazie | Zabezpieczone |
| **TC-11** | **Fantasy Squad Freeze** | Funkcjonalny | Parent / Coach | Przed godziną Deadline | Kadra 8 zawodników (6+2) | Próba zmiany kapitana po upływie terminu Deadline | Blokada edycji z komunikatem „Skład zamrożony na kolejkę” | Odrzucenie mutacji przez trigger bazodanowy | Widok tylko do odczytu | N/A | Blokada na poziomie bazy danych |
| **TC-12** | **Reduced Motion** | A11y | Każda | Włączone `prefers-reduced-motion` | Dowolny ekran | Nawigacja po zakładkach i otwieranie modali | Natychmiastowe przełączenie widoków bez animacji | Brak | Brak animacji | N/A | N/A |
| **TC-13** | **Responsive Viewports** | Wizualny | Każda | 320 px do 1440 px | Wszelkie widoki | Zmiana szerokości okna przeglądarki | Brak poziomego scrolla (scrollWidth = clientWidth), min 44 px targety | Brak | Układ responsywny | N/A | N/A |

## Aktualizacja P10.5 (2026-11-27)
- **Pełny przebieg `tests/*.test.ts` (119 plików):** `947` testów w `27` zestawach → **`927 PASS` / `20 legacy FAIL`** (`0 skipped`).
- **Collection 16/16 (`tests/p10_4_collection_devlab.test.ts`):** `12/12 PASS` (w tym `buy-pack` idempotency, równoległe `open-pack`, RLS, brak wpływu na Sports XP).
- **Mobile Functional QA (`320–1440 px`, `scripts/qa_p10_5_full_mobile_and_perf.mjs`):** PASS, screenshoty w `screenshots/p10_5_qa/`.

## Aktualizacja P10.6 (2026-11-27)
- **Pełny przegląd 120 plików `tests/*.test.ts`:** 934 PASS / 21 FAIL przy współbieżności (20 znanych legacy w `DELTA_ELITE_5_LEGACY_REGRESSION_TRIAGE.md` + 1 wyścig równoległych workerów `p10_4`/`p10_6`); sekwencyjnie `p10_4` + `p10_6` = **20/20 PASS**.
- **Zależności:** `next@16.4.6`, `sharp@0.35.5`, `npm audit` = 0 podatności, `tsc` = 0 błędów, `next build` = PASS.
