import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateTrainingStats,
  calculateOfficialMatchStats
} from "../lib/career/careerStats.ts";
import { calculateVerifiedSportsXp } from "../lib/stadium/xp-calculator.ts";

describe("Sports Data Integrity & RSVP vs Verified Presence (DATA-01)", () => {
  const playerId = "player-alpha";
  const refDate = new Date("2026-11-27T20:00:00Z");

  // Scenariusz 1: RSVP 'yes' without verified presence ('present') = 0 XP, 0 caps/matches
  it("Scenario 1: RSVP 'yes' declaration grants 0 XP and 0 played matches", () => {
    const trainingAttendance = [
      { training_id: "t1", player_id: playerId, status: "yes" }
    ];
    const matchAttendance = [
      { match_id: "m1", player_id: playerId, status: "yes" }
    ];
    const matches = [{ id: "m1", status: "played", match_date: "2026-11-20" }];
    const trainingSessions = [{ id: "t1", training_date: "2026-11-19", is_finished: true }];

    const xpResult = calculateVerifiedSportsXp(playerId, {
      trainingSessions,
      trainingAttendance,
      matches,
      matchAttendance,
      referenceDate: refDate
    });

    const matchStats = calculateOfficialMatchStats([
      { match_id: "m1", status: "yes", match_status: "played" }
    ]);

    const trainingStats = calculateTrainingStats([
      { training_id: "t1", training_date: "2026-11-19", status: "yes", is_finished: true }
    ]);

    assert.equal(xpResult.sportsXp, 0, "RSVP yes must award 0 Sports XP");
    assert.equal(matchStats.playedMatchesCount, 0, "RSVP yes must NOT count as a played match");
    assert.equal(trainingStats.verifiedAttendanceCount, 0, "RSVP yes must NOT count as verified training");
    assert.equal(trainingStats.rsvpYesCount, 1, "RSVP yes is strictly counted under rsvpYesCount");
  });

  // Scenariusz 2: RSVP 'no' = 0 XP, 0 matches
  it("Scenario 2: RSVP 'no' declaration awards 0 XP and 0 played matches", () => {
    const xpResult = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t1", training_date: "2026-11-19" }],
      trainingAttendance: [{ training_id: "t1", player_id: playerId, status: "no" }],
      matches: [{ id: "m1", status: "played" }],
      matchAttendance: [{ match_id: "m1", player_id: playerId, status: "no" }],
      referenceDate: refDate
    });

    const matchStats = calculateOfficialMatchStats([
      { match_id: "m1", status: "no", match_status: "played" }
    ]);

    assert.equal(xpResult.sportsXp, 0);
    assert.equal(matchStats.playedMatchesCount, 0);
  });

  // Scenariusz 3: Brak deklaracji / undecided / absent = 0 XP
  it("Scenario 3: Undecided, absent or missing declaration = 0 XP and 0 played matches", () => {
    const xpResult = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t1", training_date: "2026-11-19" }],
      trainingAttendance: [
        { training_id: "t1", player_id: playerId, status: "undecided" }
      ],
      matches: [{ id: "m1", status: "played" }],
      matchAttendance: [{ match_id: "m1", player_id: playerId, status: "absent" }],
      referenceDate: refDate
    });

    assert.equal(xpResult.sportsXp, 0);
  });

  // Scenariusz 4: Zweryfikowana obecność ('present') = +40 XP (trening), +60 XP (mecz)
  it("Scenario 4: Verified 'present' awards +40 XP for training and +60 XP for match", () => {
    const xpResult = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [
        { id: "t1", training_date: "2026-11-10", end_time: "19:00" },
        { id: "t2", training_date: "2026-11-12", end_time: "19:00" }
      ],
      trainingAttendance: [
        { training_id: "t1", player_id: playerId, status: "present" },
        { training_id: "t2", player_id: playerId, status: "present" }
      ],
      matches: [
        { id: "m1", status: "played", match_date: "2026-11-15" }
      ],
      matchAttendance: [
        { match_id: "m1", player_id: playerId, status: "present" }
      ],
      referenceDate: refDate
    });

    // 2 treningi * 40 = 80 XP, 1 mecz * 60 = 60 XP => suma = 140 XP
    assert.equal(xpResult.sportsXp, 140);
    assert.equal(xpResult.presentTrainings, 2);
    assert.equal(xpResult.presentMatches, 1);
  });

  // Scenariusz 5: Mecz nierozegrany ('scheduled') = 0 XP nawet przy statusie present
  it("Scenario 5: Unplayed match ('scheduled') awards 0 XP regardless of presence status", () => {
    const xpResult = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m1", status: "scheduled", match_date: "2026-12-01" }],
      matchAttendance: [{ match_id: "m1", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });

    const matchStats = calculateOfficialMatchStats([
      { match_id: "m1", status: "present", match_status: "scheduled" }
    ]);

    assert.equal(xpResult.sportsXp, 0);
    assert.equal(matchStats.playedMatchesCount, 0);
  });

  // Scenariusz 6: Mecz rozegrany bez obecności danego zawodnika = 0 XP
  it("Scenario 6: Played match without player presence awards 0 XP to that player", () => {
    const otherPlayer = "player-beta";
    const xpResult = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m1", status: "played", match_date: "2026-11-15" }],
      matchAttendance: [
        { match_id: "m1", player_id: otherPlayer, status: "present" }
      ],
      referenceDate: refDate
    });

    assert.equal(xpResult.sportsXp, 0);
  });

  // Scenariusz 7: Korekta obecności wstecz
  it("Scenario 7: Historical attendance correction reflects accurately in stats", () => {
    // Przed korektą: tylko RSVP 'yes'
    const beforeStats = calculateOfficialMatchStats([
      { match_id: "m1", status: "yes", match_status: "played" }
    ]);
    assert.equal(beforeStats.playedMatchesCount, 0);

    // Po korekcie trenera: 'present'
    const afterCorrection = calculateOfficialMatchStats([
      { match_id: "m1", status: "present", match_status: "played", goals: 1 }
    ]);
    assert.equal(afterCorrection.playedMatchesCount, 1);
    assert.equal(afterCorrection.goals, 1);

    // Po cofnięciu: 'absent'
    const afterRevoke = calculateOfficialMatchStats([
      { match_id: "m1", status: "absent", match_status: "played" }
    ]);
    assert.equal(afterRevoke.playedMatchesCount, 0);
  });

  // Scenariusz 8: Idempotentność re-agregacji
  it("Scenario 8: Re-aggregation produces strictly identical results across calls", () => {
    const input = {
      trainingSessions: [{ id: "t1", training_date: "2026-11-10", end_time: "19:00" }],
      trainingAttendance: [{ training_id: "t1", player_id: playerId, status: "present" }],
      matches: [{ id: "m1", status: "played", match_date: "2026-11-15" }],
      matchAttendance: [{ match_id: "m1", player_id: playerId, status: "present" }],
      referenceDate: refDate
    };

    const run1 = calculateVerifiedSportsXp(playerId, input);
    const run2 = calculateVerifiedSportsXp(playerId, input);

    assert.equal(run1.sportsXp, run2.sportsXp);
    assert.equal(run1.presentTrainings, run2.presentTrainings);
    assert.equal(run1.presentMatches, run2.presentMatches);
    assert.equal(run1.playerLevel, run2.playerLevel);
  });

  // Scenariusz 9: Brak duplikacji XP z innych zdarzeń
  it("Scenario 9: Separate events (e.g. goals) do not duplicate base attendance XP", () => {
    const input = {
      matches: [{ id: "m1", status: "played", match_date: "2026-11-15" }],
      matchAttendance: [
        { match_id: "m1", player_id: playerId, status: "present" },
        // Zduplikowany rekord w tablicy
        { match_id: "m1", player_id: playerId, status: "present" }
      ],
      events: [
        { match_id: "m1", player_id: playerId, event_type: "goal" },
        { match_id: "m1", player_id: playerId, event_type: "mvp" }
      ],
      referenceDate: refDate
    };

    const result = calculateVerifiedSportsXp(playerId, input);
    // Powinien policzyć 1 mecz = 60 XP pomimo zdublowanego rekordu attendance
    assert.equal(result.presentMatches, 1);
    assert.equal(result.sportsXp, 60);
  });

  // Scenariusz 10: Spójność cross-screen (TeamHub vs Career Engine)
  it("Scenario 10: Cross-screen consistency between TeamHub match counter and Career Engine", () => {
    const matches = [
      { id: "m1", status: "played" },
      { id: "m2", status: "played" },
      { id: "m3", status: "scheduled" }
    ];
    const attendance = [
      { match_id: "m1", player_id: playerId, status: "present" },
      { match_id: "m2", player_id: playerId, status: "yes" }, // RSVP only!
      { match_id: "m3", player_id: playerId, status: "present" } // scheduled!
    ];

    // Logika zaktualizowanego TeamHub
    const teamHubMap: Record<string, { m: number }> = { [playerId]: { m: 0 } };
    matches.filter(m => m.status === "played").forEach(m => {
      attendance.filter(a => a.match_id === m.id && a.status === "present").forEach(a => {
        if (teamHubMap[a.player_id]) teamHubMap[a.player_id].m++;
      });
    });

    // Logika Career Engine
    const careerMatchStats = calculateOfficialMatchStats([
      { match_id: "m1", status: "present", match_status: "played" },
      { match_id: "m2", status: "yes", match_status: "played" },
      { match_id: "m3", status: "present", match_status: "scheduled" }
    ]);

    // Obydwa muszą zwrócić dokładnie 1 oficjalny występ
    assert.equal(teamHubMap[playerId].m, 1);
    assert.equal(careerMatchStats.playedMatchesCount, 1);
    assert.equal(teamHubMap[playerId].m, careerMatchStats.playedMatchesCount);
  });

  // Scenariusz 11: Wymóg zakończenia wydarzenia dla treningu (is_finished: false = 0 XP)
  it("Scenario 11: Unfinished training (is_finished = false or in progress) awards 0 XP even with 'present'", () => {
    const trainingStats = calculateTrainingStats([
      { training_id: "t-ongoing", training_date: "2026-11-27", status: "present", is_finished: false }
    ]);
    assert.equal(trainingStats.verifiedAttendanceCount, 0, "Unfinished training must NOT count as verified");

    // Trening w przyszłości względem referenceDate
    const xpFuture = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-future", training_date: "2026-12-05", start_time: "17:00", end_time: "18:30" }],
      trainingAttendance: [{ training_id: "t-future", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpFuture.sportsXp, 0, "Future training must award 0 Sports XP");
    assert.equal(xpFuture.presentTrainings, 0);
  });

  // Scenariusz 12: Wymóg zakończenia wydarzenia dla meczu (is_finished: false = 0 XP)
  it("Scenario 12: Match with is_finished: false awards 0 XP and 0 caps even with 'present'", () => {
    const xpResult = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-ongoing", status: "played", match_date: "2026-11-27", is_finished: false }],
      matchAttendance: [{ match_id: "m-ongoing", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpResult.sportsXp, 0, "Unfinished match must award 0 Sports XP");
    assert.equal(xpResult.presentMatches, 0);

    const matchStats = calculateOfficialMatchStats([
      { match_id: "m-ongoing", status: "present", match_status: "played", is_finished: false }
    ]);
    assert.equal(matchStats.playedMatchesCount, 0, "Unfinished match must NOT count as played match");
  });

  // Scenariusz 13: Autorytatywna obsługa is_finished undefined oraz null (ochrona danych historycznych vs mecze przyszłe)
  it("Scenario 13: Strict undefined/null handling — historical past matches pass, future matches rejected", () => {
    // A. Mecz historyczny z przeszłości (np. 2026-10-15) bez kolumny is_finished (undefined) -> ZAKOŃCZONY (+60 XP)
    const xpPast = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-past", status: "played", match_date: "2026-10-15", is_finished: undefined }],
      matchAttendance: [{ match_id: "m-past", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpPast.sportsXp, 60, "Historical played match with undefined is_finished must award 60 XP");
    assert.equal(xpPast.presentMatches, 1);

    // B. Mecz przyszły z is_finished undefined -> ODRZUCONY (0 XP)
    const xpFuture = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-future", status: "played", match_date: "2026-12-10", is_finished: undefined }],
      matchAttendance: [{ match_id: "m-future", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpFuture.sportsXp, 0, "Future match with undefined is_finished must NEVER award XP");
    assert.equal(xpFuture.presentMatches, 0);

    // C. Mecz z is_finished: null i datą w przyszłości -> ODRZUCONY (0 XP)
    const xpNullFuture = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-null-future", status: "played", match_date: "2026-12-10", is_finished: null as any }],
      matchAttendance: [{ match_id: "m-null-future", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpNullFuture.sportsXp, 0, "Future match with null is_finished must NEVER award XP");

    // D. Trening z is_finished: null z przeszłości -> ZAKOŃCZONY (+40 XP)
    const xpPastTraining = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-past", training_date: "2026-10-10", start_time: "16:00", end_time: "17:30", is_finished: null as any }],
      trainingAttendance: [{ training_id: "t-past", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpPastTraining.sportsXp, 40, "Historical past training with null is_finished must award 40 XP");
  });

  // Scenariusz 14: Wydarzenie odwołane (status: cancelled) daje DOKŁADNIE 0 XP, nawet jeśli is_finished === true
  it("Scenario 14: Cancelled events strictly yield 0 XP even if is_finished === true or present", () => {
    const xpMatchCancelled = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-canc", status: "cancelled", match_date: "2026-10-10", is_finished: true }],
      matchAttendance: [{ match_id: "m-canc", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpMatchCancelled.sportsXp, 0, "Cancelled match must yield 0 XP");

    const xpTrainingCancelled = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-canc", training_date: "2026-10-10", training_status: "cancelled", is_finished: true }],
      trainingAttendance: [{ training_id: "t-canc", player_id: playerId, status: "present" }],
      referenceDate: refDate
    });
    assert.equal(xpTrainingCancelled.sportsXp, 0, "Cancelled training must yield 0 XP");
  });

  // Scenariusz 15: Dzisiejsze wydarzenie w trakcie trwania (ongoing / no final scores) daje 0 XP
  it("Scenario 15: Ongoing event in progress yields 0 XP until completion", () => {
    // Dzisiejszy mecz (2026-11-20), start 12:00, refDate to 12:30 (w trakcie 90-minutowego okna, brak wyniku końcowego)
    const midMatchRef = new Date("2026-11-20T11:30:00Z"); // 12:30 CET
    const xpOngoingMatch = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-today-ongoing", status: "played", match_date: "2026-11-20", match_time: "12:00", home_score: null, away_score: null }],
      matchAttendance: [{ match_id: "m-today-ongoing", player_id: playerId, status: "present" }],
      referenceDate: midMatchRef
    });
    assert.equal(xpOngoingMatch.sportsXp, 0, "Ongoing match in progress must award 0 XP");

    // Gdy mecz zostanie zakończony i wprowadzony wynik -> +60 XP
    const xpFinishedMatch = calculateVerifiedSportsXp(playerId, {
      matches: [{ id: "m-today-ongoing", status: "played", match_date: "2026-11-20", match_time: "12:00", home_score: 3, away_score: 1 }],
      matchAttendance: [{ match_id: "m-today-ongoing", player_id: playerId, status: "present" }],
      referenceDate: midMatchRef
    });
    assert.equal(xpFinishedMatch.sportsXp, 60, "Finished match with scores must award 60 XP");
  });

  // Scenariusz 16: Korekta protokołu obecności (zmiana 'absent' -> 'present' i odwrotnie)
  it("Scenario 16: Protocol correction dynamically and deterministically updates XP", () => {
    // 1. Początkowo zawodnik oznaczony jako absent
    const initialAttendance = [{ training_id: "t-corr", player_id: playerId, status: "absent" }];
    const xpInitial = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-corr", training_date: "2026-10-01", is_finished: true }],
      trainingAttendance: initialAttendance,
      referenceDate: refDate
    });
    assert.equal(xpInitial.sportsXp, 0, "Absent player has 0 XP");

    // 2. Trener dokonuje korekty na 'present'
    const correctedAttendance = [{ training_id: "t-corr", player_id: playerId, status: "present" }];
    const xpCorrected = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-corr", training_date: "2026-10-01", is_finished: true }],
      trainingAttendance: correctedAttendance,
      referenceDate: refDate
    });
    assert.equal(xpCorrected.sportsXp, 40, "Corrected attendance to present must grant 40 XP");

    // 3. Kolejna korekta z powrotem na 'no'
    const revertedAttendance = [{ training_id: "t-corr", player_id: playerId, status: "no" }];
    const xpReverted = calculateVerifiedSportsXp(playerId, {
      trainingSessions: [{ id: "t-corr", training_date: "2026-10-01", is_finished: true }],
      trainingAttendance: revertedAttendance,
      referenceDate: refDate
    });
    assert.equal(xpReverted.sportsXp, 0, "Reverted attendance to no must grant 0 XP");
  });
});
