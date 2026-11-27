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
    const trainingAttendance = [
      { training_id: "t-ongoing", player_id: playerId, status: "present" }
    ];
    // Trening oznaczony jako is_finished: false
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
    assert.equal(xpFuture.sportsXp, 0, "Future/ongoing training must award 0 Sports XP");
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
});
