import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P7 Premium Fantasy & Game Inferno Suite", async (t) => {
  const compPath = path.resolve("components/game/DeltaEliteGameExperience.tsx");
  const cssPath = path.resolve("components/game/delta-elite-game.css");
  const previewPath = path.resolve("app/preview/game-experience/page.tsx");

  await t.test("1. Files and components exist and export properly", () => {
    assert.equal(fs.existsSync(compPath), true, "DeltaEliteGameExperience.tsx should exist");
    assert.equal(fs.existsSync(cssPath), true, "delta-elite-game.css should exist");
    assert.equal(fs.existsSync(previewPath), true, "preview/game-experience/page.tsx should exist");

    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /export function DeltaEliteGameExperience/, "Must export DeltaEliteGameExperience");
  });

  await t.test("2. Sports integrity & Double-action protection (P7.3 & P7.4)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // Double spin protection
    assert.match(compContent, /if \(isSpinning \|\| hasSpunToday\) return/, "Must guard against multiple spins");
    // Double battle click protection
    assert.match(compContent, /if \(isBattling\) return/, "Must guard against multiple battle executions");
    // Sports integrity notice (Gaming 0 Sports XP)
    assert.match(compContent, /0 XP/, "Gaming must not alter real sports XP");
  });

  await t.test("3. Section completeness (P7.1 to P7.6)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // P7.1 Cinematic Game Hero
    assert.match(compContent, /e5-game-hero/, "Must render Game Hero");
    assert.match(compContent, /DELTA GAME INFERNO/, "Must render Game Inferno title");

    // P7.2 Fantasy League & Typer Arena
    assert.match(compContent, /e5-fantasy-grid/, "Must render Typer and Fantasy grid");
    assert.match(compContent, /e5-typer-match-row/, "Must render match prediction rows");

    // P7.3 Card Battle Arena
    assert.match(compContent, /e5-battle-arena-card/, "Must render battle arena");
    assert.match(compContent, /e5-battle-stage/, "Must render battle stage");

    // P7.4 Daily Inferno Spin
    assert.match(compContent, /e5-spin-container/, "Must render daily spin wheel");

    // P7.5 Smart Missions
    assert.match(compContent, /e5-missions-grid/, "Must render missions grid");

    // P7.6 Leaderboard
    assert.match(compContent, /e5-leaderboard-table/, "Must render community leaderboard");
  });

  await t.test("4. Mobile-first CSS requirements", () => {
    const cssContent = fs.readFileSync(cssPath, "utf-8");

    assert.match(cssContent, /overflow-x:\s*hidden/, "Must prevent horizontal overflow");
    assert.match(cssContent, /min-height:\s*44px/, "Touch targets must be at least 44px");
    assert.match(cssContent, /@media\s*\(max-width:\s*480px\)/, "Must include mobile breakpoint");
  });
});
