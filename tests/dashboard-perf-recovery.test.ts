import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Dashboard Performance Recovery Suite (PERF-01)", () => {
  const root = process.cwd();

  it("1. CardSoundEngine does NOT eagerly preload audio in constructor", () => {
    const audioTs = fs.readFileSync(path.join(root, "lib/cards/audio.ts"), "utf-8");
    // Sprawdzenie, że konstruktor nie zawiera wywołań preloadAudio
    const constructorMatch = audioTs.match(/constructor\s*\(\)\s*\{([^}]*)\}/);
    assert.ok(constructorMatch, "Constructor must be defined");
    const constructorBody = constructorMatch[1];
    assert.doesNotMatch(constructorBody, /this\.preloadAudio/, "Constructor must not eagerly preload MP3s");
    assert.match(constructorBody, /PERF-01/);
  });

  it("2. DeltaEliteDashboard team crest images use lazy loading and async decoding", () => {
    const dashboardTsx = fs.readFileSync(path.join(root, "components/dashboard/DeltaEliteDashboard.tsx"), "utf-8");
    assert.match(dashboardTsx, /loading="lazy"/);
    assert.match(dashboardTsx, /decoding="async"/);
  });

  it("3. Audio engine loads MP3 on-demand in playSample", () => {
    const audioTs = fs.readFileSync(path.join(root, "lib/cards/audio.ts"), "utf-8");
    assert.match(audioTs, /cached\s*=\s*new Audio\(`/);
  });
});
