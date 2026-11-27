# DELTA ELITE 5.0 — BRAMKI BEZPIECZEŃSTWA (SECURITY GATES P10.1)

Audyt bezpieczeństwa architektury wizualnej i integracyjnej DELTA ELITE 5.0.

---

## 1. Ochrona Danych Dzieci i Prywatności (Zero Public PII)

| Obszar | Wymóg bezpieczeństwa | Status audytu | Mechanizm ochronny w kodzie |
|---|---|---|---|
| **Strona Publiczna (`/`, `/preview/public-experience`)** | Całkowity zakaz publikowania nazwisk, numerów PESEL, dat urodzenia i wizerunku dzieci bez autoryzacji | **PASSED** | W `app/page.tsx` i `DeltaElitePublicLanding.tsx` serwowane są wyłącznie zanonimizowane nazwy drużyn i ogólne komunikaty. |
| **Zdjęcia Zawodników** | Brak bezpośrednich publicznych linków do bucketu S3/Supabase ze zdjęciami dzieci | **PASSED** | Pobieranie zdjęć następuje wyłącznie przez chroniony endpoint `/api/player-photo/[playerId]` wymagający aktywnej sesji autoryzacyjnej i uprawnienia rodzic/trener. |
| **Publiczne Trasy Preview (`/preview/*`)** | Wyłączne stosowanie danych syntetycznych (np. „Zawodnik Alfa”, „Mikołaj Warszawa”) | **PASSED** | Wszystkie podglądy posiadają wbudowane statyczne mocki. Żadne zapytanie sieciowe w preview nie odpytuje tabeli `players` z danymi rzeczywistymi. |

---

## 2. Izolacja Środowiska DEV LAB i Kontrolek Demonstracyjnych

| Kontrolka testowa / Trasa | Potencjalne zagrożenie | Status | Zastosowane zabezpieczenie |
|---|---|---|---|
| **DEV LAB (`/dev/*`, `/qa/*`)** | Przypadkowe udostępnienie na środowisku produkcyjnym | **PASSED (Fail-Closed)** | Chronione przez middleware `fail-closed` — automatycznie blokowane w środowisku produkcyjnym (`NODE_ENV === 'production'`) bez jawnej flagi deweloperskiej. |
| **Przycisk testowy `+100 DP`** | Nieautoryzowane powiększenie salda Delta Points użytkownika | **PASSED** | Zmiana stanu następuje wyłącznie w lokalnym stanie Reacta (`useState`) wewnątrz komponentu preview. Brak wywołania mutacji w bazie. |
| **Przycisk `Reset Spina`** | Obejście limitu 1 darmowego losowania dziennie w Kolekcji | **PASSED** | Działa wyłącznie w trybie dev; na produkcji reguła limitu czasu (`last_spin_at`) jest wymuszana przez trigger w bazie danych. |
| **Kontrolka `Lock Test Fantasy`** | Sztuczne zamrażanie i odmrażanie okna transferowego | **PASSED** | Przełącznik operuje wyłącznie na lokalnej fladze widoku `isLocked` w komponencie demonstracyjnym. |

---

## 3. Ochrona Przed Atakami IDOR i Separacja Ról (RLS)

- **Role autoryzacyjne:** `parent`, `coach`, `admin`, `player`.
- **Weryfikacja IDOR w relacji Rodzic – Dziecko:**
  - Zapytania o obecność, zgłoszenia RSVP oraz dane paszportowe weryfikują powiązanie w tabeli `parent_players`.
  - Rodzic A nie ma technicznej możliwości odczytu danych profilowych ani edycji RSVP dla dziecka powiązanego wyłącznie z Rodzicem B.
- **Weryfikacja Roli Trenera:**
  - Weryfikacja obecności fizycznej (`present` / `absent`) oraz przyznanie punktów Sports XP (+40 XP trening, +60 XP mecz) jest dozwolona wyłącznie dla użytkowników posiadających rolę `coach` lub `admin` przypisanych do rocznika 2018 Górny Mokotów.
- **Zabezpieczenie przed podwójnym kliknięciem:**
  - Formularze RSVP oraz otwarcie paczki posiadają flagi `isSubmitting` / `isOpeningPack`, blokujące wielokrotne wysłanie żądania w trakcie trwania transakcji sieciowej.
