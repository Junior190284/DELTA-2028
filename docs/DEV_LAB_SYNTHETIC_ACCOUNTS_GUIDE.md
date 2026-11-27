# DELTA ELITE 5.0 — DEV LAB SYNTHETIC ACCOUNTS GUIDE

Przewodnik testowania izolowanego środowiska **DELTA DEV LAB** na dedykowanym porcie **3045**.

---

## 1. Uruchamianie środowiska

```cmd
:: Uruchomienie serwera na porcie 3045 z otwarciem selektora kont
scripts\start_dev_lab.bat

:: Zatrzymanie procesów DEV LAB
scripts\stop_dev_lab.bat
```

- **Główny panel testowy (Selektor kont):** `http://localhost:3045/qa/accounts`
- **Dashboard aplikacji:** `http://localhost:3045/`
- **Audytor Career Engine:** `http://localhost:3045/qa/career-engine`

---

## 2. Zestawienie syntetycznych kont testowych

Wszystkie hasła dla kont syntetycznych: `delta2018qa!`

| ID Konta | Rola | Nazwa / Email | Drużyna | Powiązane Zawodnicy | Zakres Uprawnień / Granice Bezpieczeństwa |
|:---|:---|:---|:---|:---|:---|
| `11111111-1111-4111-a111-000000000001` | **Parent A** | Jan Testowy<br>`parent_a@deltalab.local` | DELTA 2018 Czerwoni (A) | Kacper Rybacki (`p1`), Antoni (`p2`) | Deklaracje RSVP (tak/nie/może) dla własnych dzieci. **Blokada IDOR** do dzieci z Rodziny B (403). Zakaz zapisu statusów `present`/`absent`. |
| `22222222-2222-4222-a222-000000000002` | **Parent B** | Anna Testowa<br>`parent_b@deltalab.local` | DELTA 2018 Biali (B) | Jakub Kowalczyk (`p3`) | Izolacja rodzicielska względem Rodziny A. Ochrona PII. |
| `44444444-4444-4444-a444-000000000004` | **Coach A (z prawami)** | Trener Tomasz<br>`coach_a@deltalab.local` | DELTA 2018 Czerwoni (A) | Drużyna A | Zarządzanie meczami i treningami Drużyny A. Zatwierdzanie fizycznej obecności (`present`/`absent`). |
| `55555555-5555-4555-a555-000000000005` | **Coach B (izolowany)** | Trener Michał<br>`coach_b@deltalab.local` | DELTA 2018 Biali (B) | Drużyna B | Uprawnienia ograniczone do Drużyny B. |
| `00000000-0000-0000-0000-000000000099` | **Coach bez permissions** | Trener Nieprzypisany<br>`coach_unassigned@deltalab.local` | Brak | Brak | **SEC-03 Fail-Closed:** brak wpisu w `user_permissions` skutkuje brakiem uprawnień zarządczych (403). |
| `66666666-6666-4666-a666-000000000006` | **Admin** | Administrator QA<br>`admin_qa@deltalab.local` | DELTA Sztab Główny | Cały klub | Pełny dostęp administracyjny, audyt uprawnień, moduł synchronizacji. |

---

## 3. Matryca weryfikacji bezpieczeństwa i integralności

1. **Test Anonimowości (SEC-02):**
   - Wejście na `/api/cards/collection` bez ciasteczka sesji zwraca `401 Unauthorized` bez wycieku rosteru czy statystyk meczowych.
2. **Test IDOR Rodzic A vs B:**
   - Zalogowany jako Parent A: odpytanie `/api/career/[Jakub_id]` zwraca `403 Forbidden` (`restricted`).
3. **Test Trenera bez wpisu permissions (SEC-03):**
   - Zalogowany jako Coach Nieprzypisany: próba zatwierdzenia obecności zwraca `403 Forbidden`.
4. **Test Integralności Sportowej (DATA-01):**
   - Rodzic A oznacza obecność "BĘDĘ" (RSVP `yes`): statystyki oficjalne gracza mają `0` rozegranych meczów i `0` Sports XP.
   - Trener A zatwierdza obecność fizyczną (`present`): przyznawane jest `+60 XP` (mecz) lub `+40 XP` (trening).
   - Wydarzenie niezakończone (`is_finished: false`): DOKŁADNIE 0 XP i 0 występów w oficjalnym bilansie.

---

## 4. Testy mobilne w lokalnej sieci Wi-Fi (LAN) bez publicznego wystawiania

1. **Pobranie adresu IP w sieci lokalnej:**
   ```cmd
   ipconfig
   ```
   (odczytaj IPv4 z adaptera Wi-Fi, np. `192.168.1.120`).

2. **Dostęp z urządzenia mobilnego:**
   - Upewnij się, że smartfon jest połączony z tą samą domową/biurową siecią Wi-Fi.
   - Otwórz w mobilnej przeglądarce (Safari / Chrome):
     - Selektor ról QA: `http://<LAN_IP>:3045/qa/accounts`
     - Global Cockpit ELITE 5.0: `http://<LAN_IP>:3045/preview/elite5`
     - Centrum Meczowe: `http://<LAN_IP>:3045/preview/match-experience`

3. **Zasady bezpieczeństwa sieciowego:**
   - **Zakaz publicznego tunelowania:** Bezwzględny zakaz używania ngrok, Cloudflare Tunnel, localtunnel ani port-forwarding routera na zewnątrz.
   - Ruch pozostaje w 100% wewnątrz lokalnej podsieci prywatnej (RFC 1918).
   - Zero wycieku danych testowych dzieci poza lokalny lab.
