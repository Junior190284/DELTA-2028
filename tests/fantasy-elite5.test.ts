import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P7 DELTA FANTASY LEAGUE Suite", async (t) => {
  const compPath = path.resolve("components/fantasy/DeltaEliteFantasyExperience.tsx");
  const cssPath = path.resolve("components/fantasy/delta-elite-fantasy.css");
  const previewPath = path.resolve("app/preview/fantasy-experience/page.tsx");
  const planPath = path.resolve("docs/DELTA_FANTASY_LEAGUE_IMPLEMENTATION_PLAN.md");

  await t.test("1. Files, plan and components exist and export properly", () => {
    assert.equal(fs.existsSync(compPath), true, "DeltaEliteFantasyExperience.tsx should exist");
    assert.equal(fs.existsSync(cssPath), true, "delta-elite-fantasy.css should exist");
    assert.equal(fs.existsSync(previewPath), true, "preview/fantasy-experience/page.tsx should exist");
    assert.equal(fs.existsSync(planPath), true, "DELTA_FANTASY_LEAGUE_IMPLEMENTATION_PLAN.md should exist");

    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /export function DeltaEliteFantasyExperience/, "Must export DeltaEliteFantasyExperience");
  });

  await t.test("2. Fantasy Rules & Squad Structure (8 players: 6 starting + 2 bench)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // Exact squad constraints
    assert.match(compContent, /startingPlayers\.slice\(0,\s*6\)/, "Must render exactly 6 starting players");
    assert.match(compContent, /benchPlayers\.slice\(0,\s*2\)/, "Must render exactly 2 bench players");
    assert.match(compContent, /isCaptain \? p\.gameweekPoints \* 2/, "Captain must yield double points");
  });

  await t.test("3. Section completeness (Hero, Squad, Transfers, Standings, Inferno Cup)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // Hero
    assert.match(compContent, /e5-fantasy-hero/, "Must render Fantasy Hero");
    assert.match(compContent, /DELTA FANTASY LEAGUE/, "Must render DELTA FANTASY LEAGUE badge");

    // Tactical Pitch & Bench
    assert.match(compContent, /e5-tactical-pitch/, "Must render tactical pitch");
    assert.match(compContent, /e5-bench-card/, "Must render bench card");

    // Chips (Bench Boost & Training Boost)
    assert.match(compContent, /BENCH_BOOST/, "Must support Bench Boost chip");
    assert.match(compContent, /TRAINING_BOOST/, "Must support Training Boost chip");

    // Standings & Cup
    assert.match(compContent, /e5-standings-table/, "Must render league standings table");
    assert.match(compContent, /INFERNO CUP/, "Must render Inferno Cup H2H section");
  });

  await t.test("4. Deadline Lock & Immutability", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.match(compContent, /if \(isLocked\) return/, "Must guard against mutations when squad is locked");
    assert.match(compContent, /disabled=\{isLocked\}/, "Must disable chip activation when locked");
  });

  await t.test("5. Mobile-first CSS requirements", () => {
    const cssContent = fs.readFileSync(cssPath, "utf-8");

    assert.match(cssContent, /overflow-x:\s*hidden/, "Must prevent horizontal overflow");
    assert.match(cssContent, /min-height:\s*44px/, "Touch targets must be at least 44px");
    assert.match(cssContent, /@media\s*\(max-width:\s*480px\)/, "Must include mobile breakpoint");
  });
});
