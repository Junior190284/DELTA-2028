import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P6 Premium Collection & Inferno Suite", async (t) => {
  const compPath = path.resolve("components/collection/DeltaEliteCollectionExperience.tsx");
  const cssPath = path.resolve("components/collection/delta-elite-collection.css");
  const previewPath = path.resolve("app/preview/collection-experience/page.tsx");

  await t.test("1. Files and components exist and export properly", () => {
    assert.equal(fs.existsSync(compPath), true, "DeltaEliteCollectionExperience.tsx should exist");
    assert.equal(fs.existsSync(cssPath), true, "delta-elite-collection.css should exist");
    assert.equal(fs.existsSync(previewPath), true, "preview/collection-experience/page.tsx should exist");

    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /export function DeltaEliteCollectionExperience/, "Must export DeltaEliteCollectionExperience");
  });

  await t.test("2. Pack opening resilience & static fallback (P6.5 & P6.6)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // Double-click protection
    assert.match(compContent, /if \(isOpeningPack\) return/, "Must guard against multiple clicks while opening");
    // Static fallback if video fails
    assert.match(compContent, /walkoutVideoError/, "Must track video error state");
    assert.match(compContent, /e5-walkout-fallback-card/, "Must have static card fallback");
    assert.match(compContent, /onError=\{\(\) => setWalkoutVideoError\(true\)\}/, "Must handle video loading errors gracefully");
  });

  await t.test("3. Section completeness (P6.1 to P6.8)", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    // P6.1 Cinematic INFERNO Hub
    assert.match(compContent, /e5-inferno-hero/, "Must render Inferno Hero");
    assert.match(compContent, /DELTA DARK INFERNO/, "Must render Inferno title/badge");

    // P6.2 Premium Collection Album
    assert.match(compContent, /e5-card-grid/, "Must render card grid");
    assert.match(compContent, /e5-card-album-item/, "Must render album card items");

    // P6.3 Card Detail Experience
    assert.match(compContent, /selectedCard/, "Must support card detail selection");

    // P6.4 Pack Store / Available Packs
    assert.match(compContent, /e5-packs-grid/, "Must render available packs grid");
    assert.match(compContent, /e5-pack-open-btn/, "Must have pack opening action button");

    // P6.7 Collection Progress
    assert.match(compContent, /e5-collection-progress-card/, "Must render collection progress card");
    assert.match(compContent, /completionPercent/, "Must track completion percentage");
  });

  await t.test("4. Mobile-first CSS & Reduced motion requirements", () => {
    const cssContent = fs.readFileSync(cssPath, "utf-8");

    assert.match(cssContent, /overflow-x:\s*hidden/, "Must prevent horizontal overflow");
    assert.match(cssContent, /min-height:\s*44px/, "Touch targets must be at least 44px");
    assert.match(cssContent, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, "Must support prefers-reduced-motion");
    assert.match(cssContent, /@media\s*\(max-width:\s*480px\)/, "Must include mobile breakpoint");
  });
});
