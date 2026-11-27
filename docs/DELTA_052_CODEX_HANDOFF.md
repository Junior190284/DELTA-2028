# DELTA-052A — HANDOFF TO CODEX (DELTA ELITE 5.0)

Drogi Codexie,

Niniejszy dokument stanowi oficjalny protokół przekazania silnika kariery zawodnika (**Road to Glory Career Engine Core**) zrealizowanego w ramach zadania **DELTA-052A**.

---

## 1. ZASADY WSPÓŁPRACY I BRAK KONFLIKTÓW

1. **Izolacja gałęzi**: Nasze prace zostały wykonane na gałęzi `feature/delta-052-career-engine` w osobnym katalogu roboczym `D:\DELTA\DELTA_CAREER_ENGINE`.
2. **Nienaruszalność DELTA ELITE 5.0**: Nie dotykaliśmy Twojej gałęzi `feature/delta-elite-5-visual-overhaul`, nie modyfikowaliśmy layoutów UI4, styli CSS ani Twoich komponentów prezentacyjnych.
3. **Gotowy kontrakt**: Cała logika biznesowa, agregacja statystyk, przeliczanie XP oraz obsługa osi czasu i osiągnięć zostały zamknięte w czystej, deterministycznej warstwie w `lib/career/`.

---

## 2. JAK SKONSUMOWAĆ CAREER ENGINE W DELTA ELITE 5.0

### Sposób A: Pobranie z nowego endpointu API (Rekomendowany dla widoków klienta)

```typescript
// Klient React / Next.js
import type { CareerViewModel } from "@/lib/career/careerTypes";

// Pobranie danych dla aktualnie zalogowanego dziecka (lub query param ?playerId=xxx)
const res = await fetch("/api/career");
const careerData: CareerViewModel = await res.json();

if (careerData.availability.status === "restricted") {
  // Wyświetl komunikat o braku uprawnień
}
if (careerData.availability.status === "empty") {
  // Wyświetl neutralny pusty stan Road to Glory
}
```

### Sposób B: Server Component / Server Actions (Rekomendowany dla RSC)

```typescript
import { buildCareerViewModel, createEmptyCareerViewModel } from "@/lib/career";

// Przekaż surowe rekordy pobrane z bazy:
const viewModel = buildCareerViewModel({
  player,
  trainingAttendance,
  matchAttendance,
  achievements,
  cards
});
```

---

## 3. KLUCZOWE WŁAŚCIWOŚCI KONTRAKTU

| Sekcja | Gdzie szukać w obiekcie | Na co zwrócić uwagę |
|---|---|---|
| **Tożsamość i Paszport** | `careerData.playerIdentity` | `photoUrl` zawiera bezpieczną ścieżkę autoryzowaną. `sportPassport.isMultiClubReady === true`. |
| **Treningi** | `careerData.trainingStats` | `verifiedAttendanceCount` to wyłącznie potwierdzone obecności (+40 XP). Zgłoszenia RSVP są w `rsvpYesCount` i mają 0 XP. |
| **Mecze Oficjalne** | `careerData.officialMatchStats` | Wyłącznie mecze `played` z obecnością `present`. Rozdzielone gole (`goals`), asysty (`assists`), kapitan (`captainMatchesCount`). |
| **Oś Czasu (Timeline)** | `careerData.timeline` | Tablica posortowana chronologicznie malejąco. Stabilne unikalne klucze `evt.id` gotowe do użycia jako `key={evt.id}`. |
| **Rekordy Osobiste** | `careerData.personalRecords` | Gotowe sformatowane etykiety np. `rec.formattedValue` ("4 bramki", "vs Legia"). |
| **Osiągnięcia** | `careerData.achievements` | Rozróżnienie zatwierdzonych i propozycji (`isProposalRule`). |
| **Sezony** | `careerData.seasons` | `currentSeason` (Sezon Jesień 2026) oraz historia `allSeasons`. |

---

## 4. EKRAN REFERENCYJNY QA DO TESTÓW

Do weryfikacji działania kontraktu przygotowaliśmy neutralny ekran inspekcji danych:
- Trasa: `/qa/career-engine`
- Kod: `app/qa/career-engine/page.tsx`
- Służy wyłącznie sztabowi i audytowi — nie konkuruje z docelowym interfejsem DELTA ELITE 5.0.

Owocnej integracji! W razie jakichkolwiek pytań dotyczących logiki biznesowej, cała specyfikacja znajduje się w `docs/DELTA_052_*.md`.
