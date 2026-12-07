import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("DELTA ELITE 5.0 — Stage P3 Match Day Experience Suite", () => {
  const componentPath = path.join(process.cwd(), "components", "matches", "DeltaEliteMatchExperience.tsx");
  const cssPath = path.join(process.cwd(), "components", "matches", "delta-elite-match.css");

  it("1. DeltaEliteMatchExperience component exists and exports properly", () => {
    assert.ok(fs.existsSync(componentPath), "DeltaEliteMatchExperience.tsx must exist");
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("export function DeltaEliteMatchExperience"), "Must export DeltaEliteMatchExperience");
    assert.ok(content.includes("export default DeltaEliteMatchExperience"), "Must default export DeltaEliteMatchExperience");
  });

  it("2. Match Hero (B1) implements cinematic faceoff, kick-off time, score and venue navigation", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-match-hero"), "Must have e5-match-hero container");
    assert.ok(content.includes("e5-match-grid-faceoff"), "Must have faceoff grid");
    assert.ok(content.includes("formatTeamName"), "Must format team names properly");
    assert.ok(content.includes("maps.google.com"), "Must provide Google Maps navigation link when venue is set");
    assert.ok(content.includes("WYNIK KOŃCOWY"), "Must display final score for played matches");
  });

  it("3. Match Preparation Center (B2) & Attendance Experience (B3)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-prep-card"), "Must have preparation center card");
    assert.ok(content.includes("e5-attendance-panel"), "Must have attendance panel");
    assert.ok(content.includes("BĘDZIE NA MECZU"), "Must have affirmative RSVP button");
    assert.ok(content.includes("NIEOBECNY"), "Must have negative RSVP button");
    assert.ok(content.includes("submittingRsvp"), "Must guard against multiple clicks / double submission");
    assert.ok(content.includes("deklaracją logistyczną dla trenera"), "RSVP must explicitly state it is a logistical declaration, not verified sports XP");
  });

  it("4. Tactical Pitch & Squad Experience (B4)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-tactical-pitch"), "Must have tactical pitch visualization");
    assert.ok(content.includes("e5-squad-token"), "Must have squad player tokens");
    assert.ok(content.includes("e5-squad-badge"), "Must display squad shirt numbers/badges");
    assert.ok(content.includes("is_captain"), "Must indicate team captain badge");
  });

  it("5. Match Timeline (B5) & Report (B6) with sports XP integrity", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("e5-match-timeline"), "Must render match timeline");
    assert.ok(content.includes("e5-timeline-minute"), "Must display minute markers");
    assert.ok(content.includes("currentChildAttendance?.status === \"present\""), "Must guard +60 XP behind verified present attendance");
    assert.ok(!content.includes("45 min przed meczem"), "Must NOT hardcode fake 45 min call time");
  });

  it("6. Match History & Schedule (B7)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("Wszystkie Spotkania Ligowe"), "Must have all matches list");
    assert.ok(content.includes("setActiveFilter"), "Must support filtering all, upcoming, played");
  });

  it("7. Mobile-first CSS requirements (Etap C)", () => {
    assert.ok(fs.existsSync(cssPath), "delta-elite-match.css must exist");
    const css = fs.readFileSync(cssPath, "utf-8");
    assert.ok(css.includes("min-height: 44px"), "Buttons must comply with 44px touch targets");
    assert.ok(css.includes("max-width: 1200px"), "Container must prevent overflow");
    assert.ok(css.includes("@media (max-width: 480px)"), "Must contain dedicated mobile viewport queries");
    assert.ok(css.includes("touch-action: pan-y"), "Tactical pitch must prevent touch scrolling conflicts");
  });

  it("8. Team Crest rendering & missing logo fallback (BUG-A44-01)", () => {
    const content = fs.readFileSync(componentPath, "utf-8");
    assert.ok(content.includes("function MatchTeamCrest"), "Must define MatchTeamCrest component");
    assert.ok(content.includes("<MatchTeamCrest team={nextMatch.home_team}"), "Must render home team crest via MatchTeamCrest");
    assert.ok(content.includes("<MatchTeamCrest team={nextMatch.away_team}"), "Must render away team crest via MatchTeamCrest");
    assert.ok(content.includes("onError={() => setFailedSrc(rawLogo)}"), "Must provide safe fallback when crest image fails to load");
    assert.ok(!content.includes("{getTeamLogo(nextMatch.home_team)"), "Must NOT render raw getTeamLogo path string as text");
    assert.ok(!content.includes("{getTeamLogo(nextMatch.away_team)"), "Must NOT render raw getTeamLogo path string as text");
  });

});
