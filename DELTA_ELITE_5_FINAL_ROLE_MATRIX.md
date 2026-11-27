# DELTA ELITE 5.0 — FINAL ROLE MATRIX (REAL DEV LAB)

Zweryfikowano rzeczywistymi testami HTTP i RLS w [tests/p10_6_complete_security_and_roles.test.ts](file:///D:/DELTA/DELTA_ELITE5_INTEGRATION/tests/p10_6_complete_security_and_roles.test.ts) oraz [tests/p10_3_2_real_authenticated_e2e.test.ts](file:///D:/DELTA/DELTA_ELITE5_INTEGRATION/tests/p10_3_2_real_authenticated_e2e.test.ts) na porcie `3045` i lokalnym Supabase (`54321`).

| Rola | Dozwolone trasy | Zakazane trasy | Dozwolone API | Zakazane API / IDOR | Zapis & Izolacja |
|---|---|---|---|---|---|
| **Anonim** | `/`, `/login` | `/dashboard`, `/collection`, `/admin` (redirect -> `/login`) | Brak prywatnych API | `/api/career/*`, `/api/cards/*`, `/api/player-photo/*`, `/api/matches/attendance` -> `401` | Zero dostępu do danych dzieci i zapisu |
| **Nieważny / wygasły token Bearer** | `/` | Wszystkie chronione API | Brak | `/api/career/*`, `/api/cards/*`, `/api/player-photo/*` -> `401` | Fail-closed |
| **Parent A (2 dzieci: A1, A2)** | `/`, `/dashboard`, `/collection` | `/admin` | `Career` (A1, A2 -> `200`), `Collection` (`200`), `Buy/Open Pack` (`200`), `Photo` (A1, A2 -> `200`) | `Career` (B1 -> `403`), `Photo` (B1 -> `403`), `Attendance` (`present` -> `403`, RSVP B1 -> `403`) | Przełączanie A1 ↔ A2 (`200`), RLS `parent_players` = 2 rekordy |
| **Parent B (1 dziecko: B1)** | `/`, `/dashboard`, `/collection` | `/admin` | `Career` (B1 -> `200`), `Collection` (`200`), `Photo` (B1 -> `200`) | `Career` (A1 -> `403`), `Photo` (A1 -> `403`), `open-pack` na paczkę A -> `403/404`, `buy-pack` przy `0 DP` -> `4xx` | Pełna izolacja od rodziny A |
| **Unassigned (`player_qa`, 0 dzieci)** | `/`, `/dashboard` (stan empty) | `/admin` | `Collection` (`200` własne) | `Career` (A1 -> `403`), `Photo` (A1 -> `403`) | Brak dostępu do jakiegokolwiek dziecka |
| **Coach A / Coach B** | `/`, `/dashboard`, `/collection` | `/admin` (chyba że uprawniony) | `Career` (`200`), `Training/Match Attendance` (zgodnie z `user_permissions`) | `Photo` niepowiązanego dziecka -> `403` (wymaga `parent_players` lub roli `admin`) | Fail-closed przy braku `user_permissions` (SEC-03) |
| **Admin (`admin_qa`)** | `/`, `/dashboard`, `/collection`, `/admin` | Brak | Pełny dostęp klubowy `Career` (`200`), `Photo` (`200`), `/api/admin/*` | Brak | Audytowany dostęp administracyjny |
