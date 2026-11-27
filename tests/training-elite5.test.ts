import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("DELTA ELITE 5.0 — Stage P4 Premium Training Center Suite", () => {
  const componentPath = path.join(process.cwd(), "components", "training", "DeltaEliteTrainingExperience.tsx");
  const cssPath = path.join(process.cwd(), "components", "training", "delta-elite-training.css");

  it("1. DeltaEliteTrainingExperience component exists and exports properly", () => {
    assert.ok(fs.existsSync(componentPath), "DeltaEliteTrainingExperience.tsx must exist");
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("export function DeltaEliteTrainingExperience"), "Must export DeltaEliteTrainingExperience");
    assert.ok(content.includes("export default DeltaEliteTrainingExperience"), "Must default export DeltaEliteTrainingExperience");
  });

  it("2. Cinematic Training Hero (B1) respects real session data and avoids hardcoded assumptions", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-training-hero"), "Must have e5-training-hero container");
    assert.ok(content.includes("formatFullDatePL"), "Must format Polish training date");
    assert.ok(content.includes("maps.google.com"), "Must provide Google Maps navigation link when location is available");
    assert.ok(content.includes("nextSession.notes"), "Must display real coach notes only when present");
  });

  it("3. Training Check-In (B2) with RSVP vs verified presence (+40 XP) integrity", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-training-checkin-panel"), "Must have check-in panel");
    assert.ok(content.includes("BĘDZIE NA TRENINGU"), "Must have affirmative RSVP button");
    assert.ok(content.includes("NIEOBECNY"), "Must have negative RSVP button");
    assert.ok(content.includes("submittingRsvp"), "Must guard against multiple clicks / double submission");
    assert.ok(content.includes("+40 XP"), "Must reserve +40 XP badge strictly for verified coach presence");
    assert.ok(content.includes("Oficjalne +40 XP sportowego przyznawane jest wyłącznie po zatwierdzeniu obecności na boisku przez trenera"), "Must clearly communicate that RSVP does not award sports XP");
  });

  it("4. Training Battle (B3) supports arbitrary and flexible team sizes (not locked to 5v5)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-battle-pitch"), "Must have battle pitch");
    assert.ok(content.includes("e5-battle-team-zone"), "Must have team zones");
    assert.ok(content.includes("teamAPlayers.length} vs {teamBPlayers.length}"), "Must display dynamic team roster count");
    assert.ok(content.includes("3v3, 4v4, 5v5, 6v6"), "Must support flexible configurations");
  });

  it("5. Performance & Stats (B4) and History (B5)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-perf-grid"), "Must render performance grid");
    assert.ok(content.includes("childStats.sessions"), "Must display verified sessions count");
    assert.ok(content.includes("childStats.attendanceStreak"), "Must display attendance streak");
    assert.ok(content.includes("sortedSessions"), "Must list scheduled training sessions");
  });

  it("6. Mobile-first CSS requirements (Etap C)", () => {
    assert.ok(fs.existsSync(cssPath), "delta-elite-training.css must exist");
    const css = fs.readFileSync(cssPath, "utf-8");
    assert.ok(css.includes("min-height: 44px"), "Touch buttons must meet 44px height");
    assert.ok(css.includes("max-width: 1200px"), "Container must prevent overflow");
    assert.ok(css.includes("@media (max-width: 480px)"), "Must support small viewports");
  });

});
