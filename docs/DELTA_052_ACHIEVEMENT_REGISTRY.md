# DELTA-052A — CENTRAL ACHIEVEMENT REGISTRY SPECIFICATION

## 1. ZASADY ZARZĄDZANIA OSIĄGNIĘCIAMI

Centralny rejestr osiągnięć (`lib/career/achievementRegistry.ts`) realizuje zasadę absolutnej zgodności z istniejącą ekonomią gry:
1. **Reguły zatwierdzone**: Wszystkie istniejące definicje z `ACHIEVEMENTS_CATALOG` zachowują 100% kompatybilności wstecznej, dotychczasowe nagrody DP oraz typy kart.
2. **Propozycje DELTA-052**: Nowe progi zaprojektowane w ramach zadania posiadają flagę `isProposalRule: true`. Zgodnie z wytycznymi DELTA-052A **NIE przyznają one automatycznie nowych nagród ekonomicznych (DP = 0, brak mutacji bazy)** aż do formalnego zatwierdzenia przez sztab i produkt.
3. **Idempotencja**: Ewaluacja stanu zawodnika opiera się na rzeczywistych licznikach, a status odebrania (`isClaimed`) jest weryfikowany względem historii odebranych odznak.

---

## 2. KATALOG OBOWIĄZUJĄCYCH (ZATWIERDZONYCH) OSIĄGNIĘĆ

| ID | Nazwa | Kategoria | Cel (Target) | Nagroda Obowiązująca | Status |
|---|---|---|---|---|---|
| `att_1` | Pierwszy Trening | Frekwencja | 1 trening | +50 DP | Zatwierdzone |
| `att_5` | 5 Treningów | Frekwencja | 5 treningów | +100 DP | Zatwierdzone |
| `att_10` | 10 Treningów (Training Hero) | Frekwencja | 10 treningów | Karta: Training Hero + 150 DP | Zatwierdzone |
| `att_25` | 25 Treningów | Frekwencja | 25 treningów | Karta: Training Warrior (Gold) + 250 DP | Zatwierdzone |
| `att_50` | 50 Treningów (Tytan Frekwencji) | Frekwencja | 50 treningów | Karta: Training Titan (Legend) + 500 DP | Zatwierdzone |
| `att_perfect_month` | Perfect Month | Frekwencja | 1 miesiąc (min. 8 tr.) | Odznaka + 200 DP | Zatwierdzone |
| `match_debut` | Oficjalny Debiut | Mecze | 1 mecz ligowy | Karta: Standard + 50 DP | Zatwierdzone |
| `match_10` | 10 Meczów (Matchday Hero) | Mecze | 10 meczów | Karta: Matchday Hero + 150 DP | Zatwierdzone |
| `match_25` | 25 Meczów (Filar Zespołu) | Mecze | 25 meczów | Karta: Matchday Master + 250 DP | Zatwierdzone |
| `match_50` | 50 Meczów (Klubowy Weteran) | Mecze | 50 meczów | Karta: Club Veteran + 500 DP | Zatwierdzone |
| `goal_first` | Pierwszy Gol | Bramki | 1 gol | Odznaka Snajper + 50 DP | Zatwierdzone |
| `goal_dublet` | Dublet w Meczu | Bramki | 2 gole w 1 meczu | Odznaka + 100 DP | Zatwierdzone |
| `goal_hattrick` | Hat-trick! (Goal Machine) | Bramki | 3 gole w 1 meczu | Karta: Goal Machine + 250 DP | Zatwierdzone |
| `goal_10` | 10 Goli w Karierze | Bramki | 10 goli | Karta: Goal Hunter Master + 250 DP | Zatwierdzone |
| `goal_25` | 25 Goli (Złoty But DELTY) | Bramki | 25 goli | Karta: Legendary Finisher + 500 DP | Zatwierdzone |
| `team_captain_1` | Kapitan Zespołu | Drużyna | 1 mecz jako kapitan | Karta: Captain + 150 DP | Zatwierdzone |
| `team_captain_5` | 5 Meczów Jako Kapitan | Drużyna | 5 meczów jako kapitan | Karta: Captain Leader (Gold) + 250 DP | Zatwierdzone |
| `team_tournament` | Turniej DELTY | Drużyna | 1 turniej | Karta: Tournament Hero + 150 DP | Zatwierdzone |
| `admin_special_honor` | Wyróżnienie Administratora | Drużyna | 1 (nadanie ręczne) | Odznaka Specjalna + 300 DP | Zatwierdzone (Ręczne) |
| `inferno_strike` | Inferno Strike | Inferno | Hat-trick + asysta w 1 meczu | Karta: Inferno Striker + 400 DP | Zatwierdzone |
| `inferno_master` | Inferno Master | Inferno | 25 tr., 10 m., 10 g. | Karta: Inferno Master + 600 DP | Zatwierdzone |
| `inferno_legend` | Legenda Górnego Mokotowa | Inferno | 50 m., 25 g., 5 kapitan | Karta: Inferno Ultimate + 1000 DP | Zatwierdzone |

---

## 3. PROPOZYCJE REGUŁ DELTA-052 (WYMAGAJĄ ZATWIERDZENIA)

Poniższe reguły zostały zaimplementowane w silniku jako propozycje rozszerzenia i są gotowe do aktywacji po akceptacji produktu:

| Kod Osiągnięcia | Proponowana Nazwa | Grupa | Próg | Proponowana Nagroda (do decyzji) | Flaga w Silniku |
|---|---|---|---|---|---|
| `att_100_proposal` | 100 Treningów (Klubowa Legenda Pracy) | attendance | 100 | Karta: Training Centurion (Legend) | `isProposalRule: true` |
| `match_100_proposal` | 100 Meczów (Stulecie na Boisku) | matches | 100 | Odznaka: 100 Meczów DELTA | `isProposalRule: true` |
| `assist_first_proposal` | Pierwsza Asysta | goals / team | 1 | Odznaka: Pierwszy Asystent | `isProposalRule: true` |
| `assist_10_proposal` | 10 Asyst (Kreator Gry) | goals / team | 10 | Karta: Playmaker Master | `isProposalRule: true` |
| `collection_starter_proposal` | Pierwsza Karta Specjalna | collection | 1 | Odznaka: Kolekcjoner DELTA | `isProposalRule: true` |
| `collection_half_proposal` | Połowa Albumu (50%) | collection | 50 | Odznaka: Mistrz Albumu 50% | `isProposalRule: true` |
