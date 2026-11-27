# DELTA-052A — CAREER VIEWMODEL CONTRACT SPECIFICATION

## 1. WPROWADZENIE

Dokument definiuje formalny kontrakt danych pomiędzy domenowym silnikiem kariery (`Career Engine Core`) a warstwą prezentacyjną `DELTA ELITE 5.0` tworzoną przez Codexa.

Kontrakt został zaprojektowany z myślą o pełnej odporności na błędy:
- Każdy pod-obiekt posiada gwarantowane, bezpieczne wartości domyślne.
- Brak danych skutkuje wartością pustą/zerową (`0` / `null` / `"Brak"`), nigdy wartością niezdefiniowaną `undefined` ani crashami komponentów Reacta.
- Kontrakt wspiera 6 ustrukturyzowanych stanów danych (`CareerDataStatus`).

---

## 2. STANY KONTRAKTU DANYCH (`CareerDataStatus`)

| Stan (`status`) | Kiedy występuje | Odpowiedź UI |
|---|---|---|
| `ready` | Dane zawodnika zostały poprawnie załadowane i zagregowane. | Wyświetlenie pełnego dashboardu kariery. |
| `loading` | Dane są w trakcie pobierania z bazy lub przeliczania. | Szkielety (Skeleton UI) i neutralne wskaźniki postępu. |
| `empty` | Nowy zawodnik bez historii meczowej i treningowej. | Neutralny stan startowy ("Rozpocznij swoją Drogę do Chwały"). |
| `restricted` | Użytkownik nie posiada uprawnień do przeglądania danego zawodnika (ochrona PII). | Komunikat o braku uprawnień (HTTP 403) bez wycieku danych. |
| `unavailable` | Zawodnik nie istnieje w systemie lub profil został dezaktywowany. | Informacja o braku rekordu (HTTP 404). |
| `error` | Wystąpił niespodziewany błąd sieciowy lub serwerowy. | Ekran błędu z możliwością ponowienia żądania (Retry). |

---

## 3. GŁÓWNA STRUKTURA VIEWMODELU (`CareerViewModel`)

```typescript
export interface CareerViewModel {
  availability: DataAvailabilityInfo;
  playerIdentity: PlayerIdentity;
  overview: CareerOverview;
  trainingStats: TrainingStats;
  officialMatchStats: OfficialMatchStats;
  personalRecords: CareerPersonalRecords;
  timeline: CareerTimelineEvent[];
  achievements: {
    all: CareerAchievementItem[];
    unlockedCount: number;
    totalCount: number;
    completionPercent: number;
    unclaimedRewardsCount: number;
  };
  milestones: CareerMilestoneItem[];
  seasons: SeasonComparison;
  collectionProgress: {
    totalOwned: number;
    uniqueCards: number;
    totalCatalogCards: number;
    completionPercent: number;
    unopenedPacks: number;
    specialCardsCount: number;
  };
}
```

---

## 4. SZCZEGÓŁOWE PAKIETY DANYCH

### 4.1. `PlayerIdentity` & Sport Passport
- `playerId: string` — Unikalny identyfikator.
- `displayName: string` — Imię i nazwisko / pseudonim boiskowy.
- `shirtNumber: number | null` — Numer na koszulce.
- `position: string | null` — Pozycja na boisku.
- `photoUrl: string | null` — Ścieżka do zdjęcia autoryzowanego.
- `currentClub`: Informacje o macierzystym klubie (DELTA Warszawa 2018).
- `sportPassport`: Gotowość do obsługi wielu klubów i dyscyplin w przyszłości (`isMultiClubReady: true`).

### 4.2. `TrainingStats` (Rozdzielenie Sportowe)
- `verifiedAttendanceCount: number` — **Tylko zweryfikowane obecności trenera (+40 XP)**.
- `rsvpYesCount: number` — Deklaracje rodzica (0 XP).
- `attendanceRatePercent: number` — Procentowa frekwencja.
- `attendanceStreak: number` — Aktualna seria treningowa.
- `longestAttendanceStreak: number` — Rekordowa seria frekwencji.

### 4.3. `OfficialMatchStats` (Rozdzielenie Oficjalne)
- `playedMatchesCount: number` — Rozegrane mecze oficjalne (+60 XP).
- `starterMatchesCount: number` — Mecze w wyjściowym składzie.
- `captainMatchesCount: number` — Mecze z opaską kapitana.
- `goals: number` — Oficjalne gole ligowe.
- `assists: number` — Oficjalne asysty ligowe.
- `hatTricksCount: number` — Mecze z min. 3 bramkami.
- `braceCount: number` — Mecze z 2 bramkami.

### 4.4. `CareerPersonalRecords`
- `mostGoalsSingleMatch: PersonalRecordItem` — Rekord bramek w jednym meczu wraz z rywalem (`vs Legia`).
- `mostAssistsSingleMatch: PersonalRecordItem` — Rekord asyst w jednym meczu.
- `longestAttendanceStreak: PersonalRecordItem` — Rekord serii obecności.
- `totalVerifiedTrainings: PersonalRecordItem` — Łącznie treningi.
- `totalOfficialMatches: PersonalRecordItem` — Łącznie mecze.
- `totalCaptainAppearances: PersonalRecordItem` — Łącznie występy jako kapitan.
- `totalCareerGoals: PersonalRecordItem` — Łącznie bramki.

### 4.5. `CareerTimelineEvent`
- `id: string` — Stabilny unikalny klucz Reacta (`event-match-{id}`, `event-tr-{id}`).
- `date: string` — Format `YYYY-MM-DD`.
- `category: TimelineEventCategory` — Typ (`official_match`, `training_session`, `achievement_unlocked`, `card_acquisition`).
- `title: string` — Zwięzły tytuł zdarzenia.
- `subtitle: string` — Szczegóły (np. wynik, gole, minuta, potwierdzenie trenera).
- `xpEarned: number` — Rzeczywiste XP przyznane za to zdarzenie (40 za tr, 60 za mecz).
- `iconName: string` — Nazwa ikony kompatybilna z Lucide.

### 4.6. `SeasonComparison`
- `currentSeason: SeasonCareerRecord | null` — Dane bieżącego sezonu (Jesień 2026).
- `allSeasons: SeasonCareerRecord[]` — Historia sezonów z osobnymi statystykami.
- `allTimeAggregation` — Całościowe podsumowanie dotychczasowej kariery.
