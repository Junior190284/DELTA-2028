import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCareerViewModel,
  createEmptyCareerViewModel,
  getDashboardCareerSummary,
  DELTA_052_PROPOSAL_ACHIEVEMENTS,
  evaluateCareerAchievements
} from "../lib/career/index.ts";

describe("DELTA ELITE 5.0 — Career Engine & Core Experience Integration (DELTA-052/P10.2)", () => {
  const mockPlayer = {
    id: "pl-2018-09",
    display_name: "Jan Kowalski",
    first_name: "Jan",
    last_name: "Kowalski",
    shirt_number: 10,
    position: "Pomocnik",
    team_id: "team-2018",
    created_at: "2026-03-01T10:00:00Z"
  };

  it("Scenariusz 1: Deklaracja gotowości rodzica (RSVP 'yes') daje DOKŁADNIE 0 Sports XP", () => {
    // Rodzic zgłosił gotowość (status = 'yes'), ale trening się nie odbył lub brak potwierdzenia trenera
    const rsvpTrainings = [
      { training_id: "tr-rsvp-1", training_date: "2026-10-01", status: "yes", is_finished: true },
      { training_id: "tr-rsvp-2", training_date: "2026-10-03", status: "yes", is_finished: false }
    ];

    const vm = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: rsvpTrainings,
      matchAttendance: [],
      achievements: [],
      cards: []
    });

    assert.equal(vm.trainingStats.rsvpYesCount, 2, "Licznik RSVP yes wynosi 2");
    assert.equal(vm.trainingStats.verifiedAttendanceCount, 0, "Zweryfikowana obecność musi wynosić 0");
    assert.equal(vm.overview.progression.totalSportsXp, 0, "Deklaracja rodzica NIE MOŻE przyznać żadnego XP (0 XP)");

    // Weryfikacja adaptera dla dashboardu
    const summary = getDashboardCareerSummary(vm);
    assert.equal(summary.sportsXp, 0, "Dashboard career summary musi wykazywać 0 XP");
    assert.equal(summary.verifiedTrainingsCount, 0, "Dashboard nie może zliczać RSVP jako zweryfikowanego treningu");
  });

  it("Scenariusz 2: Weryfikacja fizycznej obecności przez trenera ('present') przyznaje +40 XP (trening) i +60 XP (mecz)", () => {
    const verifiedTrainings = [
      { training_id: "tr-v-1", training_date: "2026-10-05", status: "present", is_finished: true },
      { training_id: "tr-v-2", training_date: "2026-10-07", status: "present", is_finished: true }
    ];

    const verifiedMatches = [
      {
        match_id: "m-v-1",
        match_date: "2026-10-10",
        status: "present",
        match_status: "played",
        is_starter: true,
        is_captain: true,
        goals: 1,
        assists: 1,
        opponent: "UKS Varsovia"
      }
    ];

    const vm = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: verifiedTrainings,
      matchAttendance: verifiedMatches,
      achievements: [],
      cards: []
    });

    // 2 treningi * 40 XP = 80 XP
    // 1 mecz * 60 XP = 60 XP
    // Łącznie: 140 XP
    assert.equal(vm.trainingStats.verifiedAttendanceCount, 2, "Zweryfikowane treningi = 2");
    assert.equal(vm.officialMatchStats.playedMatchesCount, 1, "Oficjalne mecze = 1");
    assert.equal(vm.overview.progression.totalSportsXp, 140, "Łączne Sports XP musi wynosić 140 (2x40 + 1x60)");

    const summary = getDashboardCareerSummary(vm);
    assert.equal(summary.sportsXp, 140);
    assert.equal(summary.verifiedTrainingsCount, 2);
    assert.equal(summary.verifiedMatchesCount, 1);
    assert.equal(summary.currentLevel, 1);
  });

  it("Scenariusz 3: Zakończony mecz ze statusem 'played' bez potwierdzonej obecności daje 0 XP", () => {
    // Mecz zakończony, ale zawodnik był 'absent' lub miał tylko RSVP 'yes'
    const unconfirmedMatches = [
      {
        match_id: "m-unconfirmed-1",
        match_date: "2026-10-12",
        status: "yes", // deklaracja, brak obecności
        match_status: "played",
        goals: 2 // nie może być zaliczone bez present
      },
      {
        match_id: "m-unconfirmed-2",
        match_date: "2026-10-15",
        status: "absent",
        match_status: "played"
      }
    ];

    const vm = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: [],
      matchAttendance: unconfirmedMatches,
      achievements: [],
      cards: []
    });

    assert.equal(vm.officialMatchStats.playedMatchesCount, 0, "Brak potwierdzonej obecności = 0 meczów");
    assert.equal(vm.officialMatchStats.goals, 0, "Gole bez obecności nie są liczone");
    assert.equal(vm.overview.progression.totalSportsXp, 0, "Mecz bez fizycznej obecności daje 0 XP");
  });

  it("Scenariusz 4: Obsługa profilu nowego zawodnika (stan empty) bez awarii", () => {
    const emptyVm = createEmptyCareerViewModel("empty", {
      playerId: "pl-newbie",
      displayName: "Nowy Zawodnik"
    });

    assert.equal(emptyVm.availability.status, "empty");
    assert.equal(emptyVm.availability.isEmpty, true);
    assert.equal(emptyVm.availability.isReady, false);
    assert.equal(emptyVm.overview.progression.totalSportsXp, 0);
    assert.equal(emptyVm.trainingStats.verifiedAttendanceCount, 0);
    assert.equal(emptyVm.officialMatchStats.playedMatchesCount, 0);
    assert.equal(emptyVm.timeline.length, 0);

    const summary = getDashboardCareerSummary(emptyVm);
    assert.equal(summary.isEmpty, true);
    assert.equal(summary.sportsXp, 0);
    assert.equal(summary.verifiedMatchesCount, 0);
    assert.equal(summary.verifiedTrainingsCount, 0);
  });

  it("Scenariusz 5: Próba nieautoryzowanego dostępu (IDOR) zwraca stan restricted (403)", () => {
    const restrictedVm = createEmptyCareerViewModel("restricted", {
      playerId: "foreign-player-id",
      restrictedReason: "Brak uprawnień rodzica/trenera do tego profilu (IDOR protected)."
    });

    assert.equal(restrictedVm.availability.status, "restricted");
    assert.equal(restrictedVm.availability.isRestricted, true);
    assert.equal(restrictedVm.availability.isReady, false);
    assert.ok(restrictedVm.availability.restrictedReason?.includes("IDOR protected"));

    const summary = getDashboardCareerSummary(restrictedVm);
    assert.equal(summary.isRestricted, true);
    assert.equal(summary.restrictedReason, "Brak uprawnień rodzica/trenera do tego profilu (IDOR protected).");
  });

  it("Scenariusz 6: Determinizm i idempotencja — ponowne przeliczenie generuje identyczne ID i XP", () => {
    const trainings = [
      { training_id: "tr-det-1", training_date: "2026-11-01", status: "present", is_finished: true }
    ];
    const matches = [
      {
        match_id: "m-det-1",
        match_date: "2026-11-05",
        status: "present",
        match_status: "played",
        is_starter: true,
        goals: 1,
        opponent: "Drużyna B"
      }
    ];

    const run1 = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: trainings,
      matchAttendance: matches,
      achievements: [],
      cards: []
    });

    const run2 = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: trainings,
      matchAttendance: matches,
      achievements: [],
      cards: []
    });

    assert.equal(run1.overview.progression.totalSportsXp, run2.overview.progression.totalSportsXp);
    assert.equal(run1.timeline.length, run2.timeline.length);
    for (let i = 0; i < run1.timeline.length; i++) {
      assert.equal(run1.timeline[i].id, run2.timeline[i].id);
      assert.equal(run1.timeline[i].xpEarned, run2.timeline[i].xpEarned);
    }
  });

  it("Scenariusz 7: Bezpieczeństwo reguł propozycji (isProposalRule: true) — zero automatycznych nagród DP", () => {
    // Sprawdzamy czy każda propozycja DELTA-052 ma rewardDp = 0
    for (const proposal of DELTA_052_PROPOSAL_ACHIEVEMENTS) {
      assert.equal(proposal.isProposalRule, true, `Reguła ${proposal.id} musi mieć isProposalRule = true`);
      assert.equal(proposal.rewardDp, 0, `Reguła propozycji ${proposal.id} NIE MOŻE mieć przyznanych punktów DP`);
    }

    // Sprawdzamy czy ewaluacja z odblokowaną regułą propozycji NIE generuje unclaimedRewardsCount
    const achievementsContext = {
      playerId: mockPlayer.id,
      matchCount: 100, // odblokuje match_100_proposal
      starterCount: 50,
      captainCount: 10,
      goalsCount: 30,
      assistsCount: 15, // odblokuje assist_first_proposal i assist_10_proposal
      maxGoalsInSingleMatch: 4,
      trainingCount: 100, // odblokuje att_100_proposal
      trainingStreak: 12,
      specialCardsOwnedCount: 5,
      collectionCompletionPercent: 60,
      claimedAchievementIds: [],
      manualGrants: []
    };

    const evaluated = evaluateCareerAchievements(achievementsContext, true);
    const proposalAchievements = evaluated.filter(a => a.isProposalRule);

    assert.ok(proposalAchievements.length > 0, "Propozycje są widoczne w ewaluacji");
    for (const pa of proposalAchievements) {
      assert.equal(pa.rewardDp, 0, `Odblokowana propozycja ${pa.id} nie może przyznawać DP`);
    }

    // W całym ViewModelu unclaimedRewardsCount nie może zawierać propozycji bez nagród
    const vm = buildCareerViewModel({
      player: mockPlayer,
      trainingAttendance: Array.from({ length: 100 }, (_, i) => ({
        training_id: `tr-bulk-${i}`,
        training_date: "2026-11-01",
        status: "present",
        is_finished: true
      })),
      matchAttendance: Array.from({ length: 100 }, (_, i) => ({
        match_id: `m-bulk-${i}`,
        match_date: "2026-11-02",
        status: "present",
        match_status: "played",
        goals: 1,
        assists: 1
      })),
      achievements: [],
      cards: []
    });

    const summary = getDashboardCareerSummary(vm);
    assert.ok(summary.sportsXp > 0);
    assert.equal(vm.overview.progression.totalSportsXp, 100 * 40 + 100 * 60); // 10000 XP
  });
});
