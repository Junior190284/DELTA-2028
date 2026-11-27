import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const component = fs.readFileSync(path.join(root, "components/dashboard/DeltaEliteDashboard.tsx"), "utf8");
const css = fs.readFileSync(path.join(root, "components/dashboard/delta-elite-dashboard.css"), "utf8");
const teamHub = fs.readFileSync(path.join(root, "components/TeamHub.tsx"), "utf8");

test("P2 Dashboard — event hero supports match, live, after, training and empty states", () => {
  assert.ok(component.includes('eventPhase === "live"'));
  assert.ok(component.includes('eventPhase === "after"'));
  assert.ok(component.includes("nextTraining ?"));
  assert.ok(component.includes('title="Brak nadchodzących wydarzeń"'));
  assert.ok(component.includes("onSetMatchAttendance"));
  assert.ok(component.includes('declareAttendance("yes")'));
  assert.ok(component.includes('declareAttendance("no")'));
});

test("P2 Dashboard — Player Passport and Road to Glory use real model state", () => {
  assert.ok(component.includes("<PlayerPhoto playerId={player.id}"));
  assert.ok(component.includes("gameProfile?.levelInfo ?? null"));
  assert.ok(component.includes("playerAchievements.filter"));
  assert.ok(component.includes("nextAchievement"));
  assert.ok(!component.includes('title: "Młody Talent"'), "does not invent an XP title");
  assert.ok(!component.includes("demo-player"), "does not hardcode a demo player");
});

test("P2 Dashboard — Collection uses existing API with loading, empty, error and restricted states", () => {
  assert.ok(component.includes('fetch("/api/cards/collection")'));
  assert.ok(component.includes('"loading" | "available" | "empty" | "error" | "restricted"'));
  assert.ok(component.includes("data.userCards"));
  assert.ok(component.includes("data.allCards"));
  assert.ok(component.includes("data.unopenedPacks"));
  assert.ok(component.includes("<DeltaSkeleton"));
  assert.ok(component.includes("<DeltaStatusPanel"));
});

test("P2 Dashboard — six required quick actions map to existing app functions", () => {
  for (const label of ["Match Hub", "Centrum Treningowe", "Kolekcja", "Road to Glory", "Fantasy", "DELTA INFERNO"]) {
    assert.ok(component.includes(`label: "${label}"`), `contains ${label}`);
  }
  assert.ok(component.includes('onSelectTab("matches")'));
  assert.ok(component.includes('onSelectTab("training")'));
  assert.ok(component.includes('onSelectTab("collection")'));
  assert.ok(component.includes('onOpenModalAction("typer")'));
  assert.ok(component.includes('onOpenModalAction("game")'));
});

test("P2 Dashboard — mobile CSS protects 320–1440 layouts and reduced motion", () => {
  assert.ok(css.includes("min-width: 0"));
  assert.ok(css.includes("overflow-wrap: anywhere"));
  assert.ok(css.includes("@media (max-width: 1180px)"));
  assert.ok(css.includes("@media (max-width: 860px)"));
  assert.ok(css.includes("@media (max-width: 600px)"));
  assert.ok(css.includes("@media (max-width: 360px)"));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(css.includes("hero-stadium-clean-mobile-v2.webp"));
});

test("P2 Dashboard — TeamHub passes real statistics and mutation handler", () => {
  assert.ok(teamHub.includes("<DeltaEliteDashboard"));
  assert.ok(teamHub.includes("trainingPlayerStats={trainingPlayerStats}"));
  assert.ok(teamHub.includes("onSetMatchAttendance={setParentAttendance}"));
  assert.ok(teamHub.includes("playerAchievements={parentPlayers[0]"));
});
