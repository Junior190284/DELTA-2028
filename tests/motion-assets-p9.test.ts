import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P9 Premium Motion, Graphics & Central Assets Suite", async (t) => {
  const assetsLibPath = path.resolve("lib/assets/deltaAssets.ts");
  const motionCssPath = path.resolve("styles/delta-motion.css");
  const cockpitPath = path.resolve("app/preview/elite5/page.tsx");
  const registryMdPath = path.resolve("DELTA_ELITE_5_MASTER_ASSET_REGISTRY.md");
  const registryJsonPath = path.resolve("DELTA_ELITE_5_ASSET_REGISTRY.json");
  const prodPackPath = path.resolve("DELTA_ELITE_5_MISSING_ASSETS_PRODUCTION_PACK.md");
  const motionDocPath = path.resolve("DELTA_ELITE_5_MOTION_SYSTEM.md");
  const perfReportPath = path.resolve("DELTA_ELITE_5_P9_PERFORMANCE_REPORT.md");

  await t.test("1. Required documentation and registry artifacts exist", () => {
    assert.equal(fs.existsSync(registryMdPath), true, "DELTA_ELITE_5_MASTER_ASSET_REGISTRY.md must exist");
    assert.equal(fs.existsSync(registryJsonPath), true, "DELTA_ELITE_5_ASSET_REGISTRY.json must exist");
    assert.equal(fs.existsSync(prodPackPath), true, "DELTA_ELITE_5_MISSING_ASSETS_PRODUCTION_PACK.md must exist");
    assert.equal(fs.existsSync(motionDocPath), true, "DELTA_ELITE_5_MOTION_SYSTEM.md must exist");
    assert.equal(fs.existsSync(perfReportPath), true, "DELTA_ELITE_5_P9_PERFORMANCE_REPORT.md must exist");

    const json = JSON.parse(fs.readFileSync(registryJsonPath, "utf-8"));
    assert.equal(Array.isArray(json), true, "Registry must be a JSON array");
    assert.ok(json.length >= 100, "Registry must catalog all media assets (>100 items)");
  });

  await t.test("2. Central Asset System (lib/assets/deltaAssets.ts) exports and fallbacks", () => {
    assert.equal(fs.existsSync(assetsLibPath), true, "deltaAssets.ts must exist");
    const content = fs.readFileSync(assetsLibPath, "utf-8");

    assert.match(content, /export const ELITE_STADIUM_ASSETS/, "Must export ELITE_STADIUM_ASSETS");
    assert.match(content, /export function getEliteStadiumAsset/, "Must export getEliteStadiumAsset");
    assert.match(content, /export const ELITE_PACK_ASSETS/, "Must export ELITE_PACK_ASSETS");
    assert.match(content, /export function getElitePackAsset/, "Must export getElitePackAsset");
    assert.match(content, /export const ELITE_CARD_VISUALS/, "Must export ELITE_CARD_VISUALS");
    assert.match(content, /export function getEliteCardAssets/, "Must export getEliteCardAssets");
    assert.match(content, /export function getEliteTeamCrest/, "Must export getEliteTeamCrest");

    // Zero-404 fallback check
    assert.match(content, /fallback:\s*["']\/media\/walkouts\/delta-/, "Stadium assets must have verified /media/walkouts fallbacks");
  });

  await t.test("3. Premium Motion System (styles/delta-motion.css) performance and A11y", () => {
    assert.equal(fs.existsSync(motionCssPath), true, "delta-motion.css must exist");
    const css = fs.readFileSync(motionCssPath, "utf-8");

    // Duration and easing tokens
    assert.match(css, /--e5-motion-instant:/, "Must define instant token");
    assert.match(css, /--e5-motion-normal:/, "Must define normal token");
    assert.match(css, /--e5-ease-out-expo:/, "Must define ease-out-expo curve");

    // Reduced motion support
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, "Must strictly respect prefers-reduced-motion");
    assert.match(css, /animation-duration:\s*0\.01ms\s*!important/, "Must zero animation duration in reduced motion");

    // Touch device safety
    assert.match(css, /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/, "Hover effects must be restricted to pointer devices");
  });

  await t.test("4. Global Preview Center Cockpit (/preview/elite5)", () => {
    assert.equal(fs.existsSync(cockpitPath), true, "app/preview/elite5/page.tsx must exist");
    const cockpit = fs.readFileSync(cockpitPath, "utf-8");

    // Covers all 8 modules
    assert.match(cockpit, /\/preview\/delta-elite-5/, "Links to Dashboard");
    assert.match(cockpit, /\/preview\/match-experience/, "Links to Match Day");
    assert.match(cockpit, /\/preview\/training-experience/, "Links to Training");
    assert.match(cockpit, /\/preview\/player-experience/, "Links to Player Passport");
    assert.match(cockpit, /\/preview\/collection-experience/, "Links to Collection");
    assert.match(cockpit, /\/preview\/fantasy-experience/, "Links to Fantasy");
    assert.match(cockpit, /\/preview\/public-experience/, "Links to Public Landing");
    assert.match(cockpit, /\/preview\/game-experience/, "Links to Gaming Zone (Deferred)");

    // Dev environment and port 3044
    assert.match(cockpit, /Port:\s*3044/, "Specifies local port 3044");
    assert.match(cockpit, /Zero-404 Fallback Ready/, "Displays Asset System Health status");
  });

  await t.test("5. Walkout & Pack Opening Resilience and Safety", () => {
    const collPath = path.resolve("components/collection/DeltaEliteCollectionExperience.tsx");
    assert.equal(fs.existsSync(collPath), true, "DeltaEliteCollectionExperience must exist");
    const coll = fs.readFileSync(collPath, "utf-8");

    // Must have skip button
    assert.match(coll, /Pomiń animację/, "Walkout must feature immediate skip button");
    // Must have video error / fallback handler
    assert.match(coll, /onError=\{.*setWalkoutVideoError\(true\).*\}/, "Video must have onError fallback handler");
    // Must prevent multi-clicks
    assert.match(coll, /if\s*\(isOpeningPack\)\s*return/, "Pack opening must protect against duplicate clicks");
  });
});
