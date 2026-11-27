import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P5 Premium Player Experience Suite", async (t) => {
  const compPath = path.resolve("components/player/DeltaElitePlayerExperience.tsx");
  const cssPath = path.resolve("components/player/delta-elite-player.css");
  const previewPath = path.resolve("app/preview/player-experience/page.tsx");
  const typesPath = path.resolve("types/careerViewModel.ts");

  await t.test("1. Files and contracts exist and are properly structured", () => {
    assert.equal(fs.existsSync(compPath), true, "DeltaElitePlayerExperience.tsx should exist");
    assert.equal(fs.existsSync(cssPath), true, "delta-elite-player.css should exist");
    assert.equal(fs.existsSync(previewPath), true, "preview/player-experience/page.tsx should exist");
    assert.equal(fs.existsSync(typesPath), true, "types/careerViewModel.ts should exist");

    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /export function DeltaElitePlayerExperience/, "Must export DeltaElitePlayerExperience");
    assert.match(compContent, /CareerViewModel/, "Must use CareerViewModel contract");
  });

  await t.test("2. Sports XP & Attendance Integrity (Etap P5.6)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");
    const typesContent = fs.readFileSync(typesPath, "utf-8");

    // Verified presence rules: +40 for training, +60 for match, 0 for RSVP
    assert.match(typesContent, /verifiedAttendanceCount/, "TrainingStats must track verifiedAttendanceCount");
    assert.match(typesContent, /rsvpYesCount/, "TrainingStats must track rsvpYesCount");
    assert.match(compContent, /\+60 XP\/mecz/, "Match must be tagged with +60 XP");
    assert.match(compContent, /\+40 XP/, "Training presence must be tagged with +40 XP");
    assert.match(compContent, /0 XP/, "RSVP declarations must clearly yield 0 XP");
  });

  await t.test("3. Section completeness (P5.1 to P5.8)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // P5.1 Cinematic Hero
    assert.match(compContent, /e5-player-hero/, "Must render Hero container");
    assert.match(compContent, /displayName/, "Must render player name");

    // P5.2 Personal Locker Room
    assert.match(compContent, /e5-locker-stall/, "Must support locker stall view");
    assert.match(compContent, /e5-locker-jersey-hanger/, "Must support hanging jersey");

    // P5.3 Player Passport
    assert.match(compContent, /Paszport Sportowy Zawodnika/, "Must support Sport Passport");
    assert.match(compContent, /sportPassport\.isMultiClubReady/, "Must support multi-club readiness check");

    // P5.4 Road to Glory
    assert.match(compContent, /e5-road-card/, "Must render Road to Glory stadium progression");
    assert.match(compContent, /progression\.playerLevel/, "Must track player level");
    assert.match(compContent, /progression\.stadiumTierName/, "Must track stadium tier");

    // P5.5 Career Timeline
    assert.match(compContent, /e5-timeline-list/, "Must render timeline list");

    // P5.7 Achievement Gallery
    assert.match(compContent, /e5-achievements-vault/, "Must render achievements vault");

    // P5.8 Personal Records
    assert.match(compContent, /personalRecords\.mostGoalsSingleMatch/, "Must render most goals record");
  });

  await t.test("4. Security and authorization states (Empty & Restricted)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /availability\.status === "restricted"/, "Must handle restricted state");
    assert.match(compContent, /availability\.status === "empty"/, "Must handle empty state");
    assert.match(compContent, /Dostęp Ograniczony/, "Must display safe message on restricted state");
  });

  await t.test("5. Mobile-first CSS requirements", () => {
    const cssContent = fs.readFileSync(cssPath, "utf-8");

    // Zero overflow & touch targets >= 44px
    assert.match(cssContent, /overflow-x:\s*hidden/, "Container must prevent horizontal overflow");
    assert.match(cssContent, /min-height:\s*44px/, "Touch targets must be at least 44px");
    assert.match(cssContent, /@media\s*\(max-width:\s*480px\)/, "Must include small screen breakpoint");
    assert.match(cssContent, /@media\s*\(max-width:\s*768px\)/, "Must include tablet/mobile breakpoint");
  });
});
