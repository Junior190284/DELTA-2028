import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCareerViewModel,
  calculateTrainingStats,
  calculateOfficialMatchStats,
  calculatePersonalRecords,
  buildCareerTimeline,
  evaluateCareerAchievements,
  calculateCareerMilestones,
  buildSeasonComparison,
  createEmptyCareerViewModel,
  FULL_ACHIEVEMENT_CATALOG,
  DELTA_052_PROPOSAL_ACHIEVEMENTS
} from "../lib/career/index.ts";

describe("DELTA-052A — Career Engine Core & ViewModel Suite", () => {

  const samplePlayer = {
    id: "p-test-01",
    display_name: "Tomek Testowy",
    first_name: "Tomek",
    last_name: "Testowy",
    shirt_number: 10,
    position: "Napastnik",
    team_id: "team-2018",
    created_at: "2026-03-01T10:00:00Z"
  };

  it("1. Prawidłowa agregacja statystyk i całkowite rozdzielenie treningów od oficjalnych meczów", () => {
    const rawTrainings = [
      { training_id: "t-1", training_date: "2026-09-01", status: "present", is_finished: true },
      { training_id: "t-2", training_date: "2026-09-03", status: "present", is_finished: true },
      { training_id: "t-3", training_date: "2026-09-05", status: "yes", is_finished: true }, // RSVP = 0
      { training_id: "t-4", training_date: "2026-09-07", status: "no", is_finished: true },
    ];

    const rawMatches = [
      {
        match_id: "m-1",
        match_date: "2026-09-10",
        status: "present",
        match_status: "played",
        is_starter: true,
        is_captain: true,
        goals: 2,
        assists: 1,
        opponent: "FC Szkółka"
      },
      {
        match_id: "m-2",
        match_date: "2026-09-17",
        status: "present",
        match_status: "played",
        is_starter: false,
        is_captain: false,
        goals: 3,
        assists: 0,
        opponent: "UKS Orlik"
      },
      {
        match_id: "m-3",
        match_date: "2026-09-24",
        status: "yes", // nie był obecny mimo deklaracji
        match_status: "played",
        is_starter: false,
        goals: 1
      }
    ];

    const vm = buildCareerViewModel({
      player: samplePlayer,
      trainingAttendance: rawTrainings,
      matchAttendance: rawMatches,
      achievements: [],
      cards: []
    });

    // Weryfikacja statystyk treningowych
    assert.equal(vm.trainingStats.verifiedAttendanceCount, 2, "Zweryfikowane treningi muszą wynosić dokładnie 2");
    assert.equal(vm.trainingStats.rsvpYesCount, 1, "Deklaracja RSVP yes musi być zliczana osobno");
    assert.equal(vm.trainingStats.rsvpNoCount, 1, "Deklaracja RSVP no musi być zliczana osobno");

    // Weryfikacja statystyk meczowych (m-3 z 'yes' nie może być zaliczony!)
    assert.equal(vm.officialMatchStats.playedMatchesCount, 2, "Rozegrane mecze muszą wynosić 2 (bez m-3)");
    assert.equal(vm.officialMatchStats.starterMatchesCount, 1, "Mecze w pierwszym składzie = 1");
    assert.equal(vm.officialMatchStats.captainMatchesCount, 1, "Występy z opaską kapitana = 1");
    assert.equal(vm.officialMatchStats.goals, 5, "Gole łącznie: 2 + 3 = 5 (gol z m-3 odrzucony)");
    assert.equal(vm.officialMatchStats.assists, 1, "Asysty łącznie: 1");
    assert.equal(vm.officialMatchStats.hatTricksCount, 1, "1 Hat-trick w meczu m-2");
    assert.equal(vm.officialMatchStats.braceCount, 1, "1 Dublet w meczu m-1");

    // Weryfikacja XP (Trening: 2 * 40 = 80, Mecze: 2 * 60 = 120 -> Suma 200)
    assert.equal(vm.overview.progression.totalSportsXp, 200, "XP sportowe musi wynosić 200 (80 treningi + 120 mecze)");
  });

  it("2. Stabilność identyfikatorów osi czasu i brak duplikatów przy ponownym przeliczeniu", () => {
    const rawMatches = [
      {
        id: "m-100",
        date: "2026-10-01",
        time: "10:00",
        status: "played",
        attendanceStatus: "present",
        opponent: "Rywal A",
        goalsScored: 1
      }
    ];

    const rawTrainings = [
      {
        id: "tr-200",
        date: "2026-10-02",
        startTime: "17:00",
        attendanceStatus: "present",
        isFinished: true
      }
    ];

    const timeline1 = buildCareerTimeline({ matches: rawMatches, trainings: rawTrainings });
    const timeline2 = buildCareerTimeline({ matches: rawMatches, trainings: rawTrainings });

    assert.equal(timeline1.length, 2);
    assert.equal(timeline1[0].id, timeline2[0].id, "ID zdarzeń muszą być w 100% identyczne");
    assert.equal(timeline1[1].id, timeline2[1].id);
    assert.equal(timeline1.find(e => e.id === "event-match-m-100")?.xpEarned, 60);
    assert.equal(timeline1.find(e => e.id === "event-tr-tr-200")?.xpEarned, 40);
  });

  it("3. Czysta obsługa korekt historycznych (przeliczenie z nowymi danymi nie tworzy artefaktów)", () => {
    // Stan początkowy: 1 trening, 1 gol
    const initialMatches = [
      { match_id: "m-1", match_date: "2026-09-01", status: "present", match_status: "played", goals: 2 }
    ];
    const vmInitial = buildCareerViewModel({
      player: samplePlayer,
      trainingAttendance: [],
      matchAttendance: initialMatches
    });
    assert.equal(vmInitial.officialMatchStats.goals, 2);
    assert.equal(vmInitial.personalRecords.mostGoalsSingleMatch.value, 2);

    // Sztab szkoleniowy koryguje protokół meczowy: gol został zapisany błędnie, było 1
    const correctedMatches = [
      { match_id: "m-1", match_date: "2026-09-01", status: "present", match_status: "played", goals: 1 }
    ];
    const vmCorrected = buildCareerViewModel({
      player: samplePlayer,
      trainingAttendance: [],
      matchAttendance: correctedMatches
    });
    assert.equal(vmCorrected.officialMatchStats.goals, 1, "Po korekcie protokołu liczba goli musi wynosić 1");
    assert.equal(vmCorrected.personalRecords.mostGoalsSingleMatch.value, 1, "Rekord osobisty musi automatycznie zaktualizować się do 1");
  });

  it("4. Rejestr osiągnięć: idempotencja, rozróżnienie zatwierdzonych reguł od propozycji DELTA-052", () => {
    const achs = evaluateCareerAchievements({
      playerId: "p-01",
      matchCount: 15,
      starterCount: 10,
      captainCount: 2,
      goalsCount: 12,
      assistsCount: 3,
      maxGoalsInSingleMatch: 3,
      trainingCount: 26,
      trainingStreak: 8,
      specialCardsOwnedCount: 2,
      collectionCompletionPercent: 55,
      claimedAchievementIds: ["att_1", "match_debut"],
      manualGrants: []
    }, true);

    // Osiągnięcie zatwierdzone z bazy: att_1 (1 trening)
    const att1 = achs.find(a => a.id === "att_1");
    assert.ok(att1?.isUnlocked, "att_1 powinno być odblokowane");
    assert.equal(att1?.isClaimed, true, "att_1 powinno mieć status odebranego");
    assert.equal(att1?.isProposalRule, false, "Istniejące osiągnięcie nie jest propozycją");

    // Osiągnięcie hat-trick: goal_hattrick (target = 3)
    const hattrick = achs.find(a => a.id === "goal_hattrick");
    assert.ok(hattrick?.isUnlocked, "goal_hattrick powinno być odblokowane");

    // Osiągnięcie propozycja: att_100_proposal (target = 100)
    const att100 = achs.find(a => a.id === "att_100_proposal");
    assert.equal(att100?.isUnlocked, false, "att_100 przy 26 treningach powinno być zablokowane");
    assert.equal(att100?.isProposalRule, true, "Musi być oznaczone jako isProposalRule: true");
    assert.equal(att100?.rewardDp, 0, "Propozycje nie mogą przyznawać DP bez zatwierdzenia");

    // Sprawdzenie propozycji odblokowanej: collection_half_proposal (target = 50, obecne = 55)
    const colHalf = achs.find(a => a.id === "collection_half_proposal");
    assert.ok(colHalf?.isUnlocked, "55% kolekcji odblokowuje propozycję 50%");
    assert.equal(colHalf?.isProposalRule, true);
  });

  it("5. Rekordy osobiste i podział na sezony", () => {
    const rawMatches = [
      {
        match_id: "m-s1",
        match_date: "2026-04-10", // Sezon Wiosna 2026 (2026-03-01 - 2026-06-30)
        status: "present",
        match_status: "played",
        goals: 1,
        assists: 2,
        is_captain: false,
        opponent: "Polonia"
      },
      {
        match_id: "m-s2",
        match_date: "2026-10-15", // Sezon Jesień 2026 (2026-09-01 - 2026-11-30)
        status: "present",
        match_status: "played",
        goals: 4,
        assists: 1,
        is_captain: true,
        opponent: "Legia"
      }
    ];

    const rawTrainings = [
      { training_id: "t-s1", training_date: "2026-04-12", status: "present", is_finished: true },
      { training_id: "t-s2", training_date: "2026-10-14", status: "present", is_finished: true },
    ];

    const vm = buildCareerViewModel({
      player: samplePlayer,
      trainingAttendance: rawTrainings,
      matchAttendance: rawMatches
    });

    // Sprawdzenie rekordów
    assert.equal(vm.personalRecords.mostGoalsSingleMatch.value, 4);
    assert.equal(vm.personalRecords.mostGoalsSingleMatch.opponentOrContext, "vs Legia");
    assert.equal(vm.personalRecords.mostAssistsSingleMatch.value, 2);
    assert.equal(vm.personalRecords.mostAssistsSingleMatch.opponentOrContext, "vs Polonia");

    // Sprawdzenie podziału na sezony
    assert.ok(vm.seasons.currentSeason, "Aktualny sezon musi istnieć");
    assert.equal(vm.seasons.currentSeason?.seasonId, "season_autumn_2026");
    assert.equal(vm.seasons.currentSeason?.matchStats.playedCount, 1);
    assert.equal(vm.seasons.currentSeason?.matchStats.goals, 4);
    assert.equal(vm.seasons.currentSeason?.matchStats.captainCount, 1);

    const springSeason = vm.seasons.allSeasons.find(s => s.seasonId === "season_spring_2026");
    assert.ok(springSeason, "Historyczny sezon wiosenny musi być obecny");
    assert.equal(springSeason?.matchStats.playedCount, 1);
    assert.equal(springSeason?.matchStats.goals, 1);

    // Agregacja All Time
    assert.equal(vm.seasons.allTimeAggregation.totalMatches, 2);
    assert.equal(vm.seasons.allTimeAggregation.totalGoals, 5);
  });

  it("6. Obsługa braku danych (empty state) bez fikcyjnych wartości", () => {
    const emptyVm = buildCareerViewModel({
      player: { id: "p-empty", display_name: "Nowy Zawodnik" },
      trainingAttendance: [],
      matchAttendance: [],
      achievements: [],
      cards: []
    });

    assert.equal(emptyVm.availability.status, "empty");
    assert.equal(emptyVm.availability.isEmpty, true);
    assert.equal(emptyVm.trainingStats.verifiedAttendanceCount, 0);
    assert.equal(emptyVm.officialMatchStats.playedMatchesCount, 0);
    assert.equal(emptyVm.officialMatchStats.goals, 0);
    assert.equal(emptyVm.personalRecords.mostGoalsSingleMatch.value, 0);
    assert.equal(emptyVm.personalRecords.mostGoalsSingleMatch.formattedValue, "Brak");
    assert.equal(emptyVm.overview.progression.totalSportsXp, 0);
  });

  it("7. Sport Passport i gotowość architektoniczna do wielu klubów", () => {
    const vm = buildCareerViewModel({
      player: samplePlayer,
      trainingAttendance: [],
      matchAttendance: []
    });

    assert.ok(vm.playerIdentity.sportPassport.isMultiClubReady, "Flaga isMultiClubReady musi być true");
    assert.equal(vm.playerIdentity.sportPassport.registeredClubsCount, 1);
    assert.equal(vm.playerIdentity.currentClub.clubId, "delta-warszawa");
    assert.equal(vm.playerIdentity.currentClub.sportDiscipline, "football");
  });

  it("8. Stany kontraktu ViewModel dla Codexa: createEmptyCareerViewModel", () => {
    const restrictedVm = createEmptyCareerViewModel("restricted", {
      playerId: "p-restricted",
      restrictedReason: "Odmowa dostępu do danych obcego dziecka"
    });
    assert.equal(restrictedVm.availability.status, "restricted");
    assert.equal(restrictedVm.availability.isRestricted, true);
    assert.equal(restrictedVm.availability.restrictedReason, "Odmowa dostępu do danych obcego dziecka");

    const errorVm = createEmptyCareerViewModel("error", {
      errorMessage: "Błąd połączenia z bazą danych"
    });
    assert.equal(errorVm.availability.status, "error");
    assert.equal(errorVm.availability.errorMessage, "Błąd połączenia z bazą danych");
  });

});
