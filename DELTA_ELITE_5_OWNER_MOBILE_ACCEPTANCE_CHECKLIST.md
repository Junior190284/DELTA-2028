# DELTA ELITE 5.0 — Checklista Akceptacji Mobilnej (Właściciel)

**Checkpoint:** P10.7  
**URL:** https://delta-elite5-staging.vercel.app  
**Data przygotowania:** 2026-11-29  
**Do wykonania przez:** Właściciela projektu (Tomasz Rybacki)

---

## Jak uzyskać dostęp

### Krok 1 — Autoryzacja Vercel SSO
1. Otwórz `https://delta-elite5-staging.vercel.app` w przeglądarce lub telefonie
2. Zostaniesz przekierowany do strony Vercel SSO (`vercel.com/sso-api?...`)
3. Zaloguj się kontem Vercel (tomaszrybacki-3187s)
4. Po autoryzacji zostaniesz przekierowany z powrotem do aplikacji

### Krok 2 — Logowanie do aplikacji DELTA
Po przejściu SSO zobaczysz stronę logowania DELTA.

**Konta syntetyczne (staging — bezpieczne):**

| Rola | Email |
|---|---|
| Rodzic A | `parenta.test@delta.staging` |
| Rodzic B | `parentb.test@delta.staging` |
| Trener | `coach.test@delta.staging` |
| Admin | `admin.test@delta.staging` |

> Hasło do wszystkich kont: patrz `.env.local` (zmienna `STAGING_TEST_PASSWORD`)  
> Wszystkie konta zawierają wyłącznie syntetyczne dane testowe — żadnych danych rzeczywistych dzieci.

---

## Środowisko testowe — viewport mobilny

Testuj na **telefonie fizycznym** lub ustaw viewport w DevTools na **390 × 844 px** (iPhone 14 Pro).

Zalecany zestaw:
- 390 px — iPhone 14 Pro ← **GŁÓWNY TEST**
- 360 px — Android Standard
- 430 px — iPhone 14 Pro Max

---

## Checklista — 20 ekranów

> Zaznacz każdy ekran po weryfikacji. Użyj ☑ = OK, ✗ = Problem.

---

### PUBLICZNE (bez logowania)

**1. Public Landing `/`**
- [ ] Strona ładuje się (HTTP 200)
- [ ] Hero section widoczna, brak białych bloków
- [ ] CTA "Dołącz" / "Zaloguj" widoczne
- [ ] Brak przewijania poziomego
- [ ] Brak błędów w konsoli przeglądarki
- **Status:** ☐ OK / ✗ Problem: _______________

**2. Login `/login`**
- [ ] Formularz logowania widoczny
- [ ] Pola email i hasło mieszczą się w viewport
- [ ] Przycisk "Zaloguj" widoczny
- [ ] Brak przewijania poziomego
- **Status:** ☐ OK / ✗ Problem: _______________

---

### DASHBOARD (zalogowany jako Rodzic A)

**3. Dashboard `/dashboard`**
- [ ] Dashboard ładuje się (nie redirect do /login)
- [ ] Dane zawodnika widoczne (imię, drużyna DELTA 2018 GM)
- [ ] Karty / moduły dashboardu widoczne
- [ ] Nawigacja dolna lub boczna dostępna
- [ ] Brak przewijania poziomego
- **Status:** ☐ OK / ✗ Problem: _______________

**4. Player Carousel / Profil Zawodnika**
- [ ] Lista lub karuzela zawodników widoczna
- [ ] Karty zawodników mieszczą się w viewport (bez obcięcia)
- [ ] Możliwy tap/klik w kartę zawodnika
- **Status:** ☐ OK / ✗ Problem: _______________

**5. Match Day — mecze**
- [ ] Sekcja meczów widoczna (mecz zakończony 4-2 vs KS Ursynów + planowany 06.12 vs SEMP Ursynów)
- [ ] Wynik / data czytelne na 390px
- [ ] Brak elementów wyciętych poza viewport
- **Status:** ☐ OK / ✗ Problem: _______________

**6. Training Center — treningi**
- [ ] Sekcja treningów widoczna
- [ ] Sesje treningowe wyświetlone
- [ ] Brak przewijania poziomego
- **Status:** ☐ OK / ✗ Problem: _______________

**7. Control Game / Mini-games**
- [ ] Sekcja mini-gier widoczna lub dostępna przez nawigację
- [ ] Elementy interaktywne mieszczą się w viewport
- **Status:** ☐ OK / ✗ Problem: _______________

**8. Player Passport**
- [ ] Profil zawodnika / paszport widoczny
- [ ] Dane statystyczne czytelne
- **Status:** ☐ OK / ✗ Problem: _______________

**9. Road to Glory / Kariera**
- [ ] Sekcja kariery/celów widoczna
- [ ] Paski postępu / milestone'y renderują się
- **Status:** ☐ OK / ✗ Problem: _______________

**10. Achievement Center**
- [ ] Sekcja osiągnięć dostępna
- [ ] Lista osiągnięć lub pusta strona z komunikatem (tabela `achievements` może być pusta)
- **Status:** ☐ OK / ✗ Problem: _______________

---

### KOLEKCJA I PACZKI (zalogowany jako Rodzic A)

**11. Collection `/collection`**
- [ ] Strona kolekcji ładuje się
- [ ] Karty zawodnika widoczne (11 kart w staging)
- [ ] Nieotwarte paczki widoczne (INFERNO + LEGEND)
- [ ] Brak przewijania poziomego
- **Status:** ☐ OK / ✗ Problem: _______________

**12. Pack Opening — INFERNO**
- [ ] Możliwy tap w paczkę INFERNO
- [ ] Animacja otwierania uruchamia się
- [ ] Karty prezentują się po otwarciu
- [ ] Brak crash / frozen screen
- **Status:** ☐ OK / ✗ Problem: _______________

**13. Pack Opening — LEGEND**
- [ ] Możliwy tap w paczkę LEGEND
- [ ] Otwieranie działa
- **Status:** ☐ OK / ✗ Problem: _______________

---

### NAWIGACJA I USTAWIENIA

**14. More Menu / Dolna nawigacja**
- [ ] Menu nawigacyjne dostępne
- [ ] Pozycje menu mieszczą się w viewport
- [ ] Ikony i etykiety czytelne na 390px
- [ ] Tap targets ≥ 44px
- **Status:** ☐ OK / ✗ Problem: _______________

**15. Parent Center**
- [ ] Sekcja rodzica dostępna przez nawigację
- [ ] Dane dzieci widoczne (Player A, Player C)
- **Status:** ☐ OK / ✗ Problem: _______________

**16. Notifications & Settings**
- [ ] Powiadomienia lub ustawienia dostępne
- [ ] Formularz / lista mieści się w viewport
- **Status:** ☐ OK / ✗ Problem: _______________

---

### ROLE SPECJALNE

**17. Coach Center (zaloguj jako `coach.test@delta.staging`)**
- [ ] Po zalogowaniu jako Trener dostępna sekcja coachingu
- [ ] Widok drużyny / zawodników
- [ ] Brak dostępu do sekcji admina
- **Status:** ☐ OK / ✗ Problem: _______________

**18. Admin `/admin` (zaloguj jako `admin.test@delta.staging`)**
- [ ] Panel administracyjny dostępny
- [ ] Sekcje zarządzania widoczne
- [ ] Brak elementów wyciętych na 390px
- **Status:** ☐ OK / ✗ Problem: _______________

---

### ZAAWANSOWANE (opcjonalne — dla kompletności)

**19. Fantasy BETA**
- [ ] Sekcja Fantasy dostępna lub wyraźny komunikat BETA
- [ ] Brak crash na 390px
- **Status:** ☐ OK / ✗ Problem: _______________ / ☐ N/D

**20. Mini-games / Game Inferno**
- [ ] Mini-gry dostępne w aplikacji
- [ ] Żadna gra nie wywołuje błędu 500
- **Status:** ☐ OK / ✗ Problem: _______________ / ☐ N/D

---

## Wymagania wydajnościowe

| Metryka | Wartość zmierzona | Budżet | Status |
|---|---|---|---|
| Landing `/` cold-cache transfer | 473.82 KB | < 500 KB | ✅ |
| Dashboard cold-cache transfer | 1 367.85 KB | < 1 500 KB | ✅ |
| Brak mediów wczytywanych przy starcie | ✅ brak GLB/MP4/MP3 | Wymagane | ✅ |

---

## Znane ograniczenia stagingu

> Te problemy są znane i **nie blokują testów akceptacyjnych**:

1. **9 brakujących grafik** — bohaterskie zdjęcia stadionu, boisk i szatni nie są jeszcze dostarczone. Ich miejsca mogą wyglądać jako puste sekcje lub placeholdery.
2. **Tabele `achievements`, `player_career_stats`, `fantasy_lineups`** — migracje oczekują na akceptację właściciela. Odpowiednie sekcje pokazują puste stany.
3. **Kolumna `team_events.visibility`** — migracja `smart_calendar` oczekuje na akceptację. Funkcja widoczności wydarzeń może nie działać.
4. **GAME INFERNO RPG 3D** — odroczone poza scope ELITE 5.0.
5. **14 problemów harnessu testowego** — potwierdzone na bazowym snapshocie, nie są regresją P10.7.

---

## Jak zgłaszać problemy

Opisz problem w formacie:
```
Ekran: [nazwa]
Urządzenie: [iPhone 14 Pro / Samsung Galaxy / etc.]
Viewport: [390px / inne]
Problem: [opis]
Kroki do odtworzenia: [1. ... 2. ... 3. ...]
Screenshot: [opcjonalnie]
```

Otwórz issue lub powiadom agenta w tej sesji.

---

## Podsumowanie decyzji

| Środowisko | Decyzja | Uzasadnienie |
|---|---|---|
| **Staging** | 🟢 **GO** | Gotowe do testów akceptacyjnych właściciela |
| **Produkcja** | 🔴 **NO-GO** | Brakujące zasoby, oczekujące migracje, brak formalnej akceptacji mobilnej |

---

*Przygotowano przez Antigravity — P10.7 Final Staging*  
*Poprzedni agent: Codex (P10.6)*  
*Środowisko: staging `tdlsxamxtygojxhmjjvp`, alias `delta-elite5-staging.vercel.app`*
