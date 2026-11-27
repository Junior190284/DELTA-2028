import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("DELTA ELITE 5.0 — Stage P8 Premium Public Landing Suite", async (t) => {
  const compPath = path.resolve("components/public/DeltaElitePublicLanding.tsx");
  const cssPath = path.resolve("components/public/delta-elite-landing.css");
  const previewPath = path.resolve("app/preview/public-experience/page.tsx");

  await t.test("1. Files and components exist and export properly", () => {
    assert.equal(fs.existsSync(compPath), true, "DeltaElitePublicLanding.tsx should exist");
    assert.equal(fs.existsSync(cssPath), true, "delta-elite-landing.css should exist");
    assert.equal(fs.existsSync(previewPath), true, "preview/public-experience/page.tsx should exist");

    const compContent = fs.readFileSync(compPath, "utf-8");
    assert.match(compContent, /export function DeltaElitePublicLanding/, "Must export DeltaElitePublicLanding");
    assert.match(compContent, /export default DeltaElitePublicLanding/, "Must export default DeltaElitePublicLanding");
  });

  await t.test("2. Cinematic Public Hero & Official Motto", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.match(
      compContent,
      /TWOJA DRUŻYNA\.\s*TWOJA HISTORIA\./,
      "Hero must feature 'TWOJA DRUŻYNA. TWOJA HISTORIA.'"
    );
    assert.match(
      compContent,
      /TWOJA DROGA DO WIELKOŚCI\./,
      "Hero must feature 'TWOJA DROGA DO WIELKOŚCI.'"
    );

    // CTAs
    assert.match(compContent, /Zaloguj się do Klubu/, "Must have primary CTA 'Zaloguj się do Klubu'");
    assert.match(compContent, /Poznaj Aplikację/, "Must have secondary CTA 'Poznaj Aplikację'");
    assert.match(compContent, /Podgląd Demo/, "Must have public demo link in header");
  });

  await t.test("3. Product Showcase covers all 8 ELITE 5.0 pillars", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.match(compContent, /Match Day Center/, "Showcase 1: Match Day Center");
    assert.match(compContent, /Training Center/, "Showcase 2: Training Center");
    assert.match(compContent, /Player Passport/, "Showcase 3: Player Passport");
    assert.match(compContent, /Road to Glory/, "Showcase 4: Road to Glory");
    assert.match(compContent, /Kolekcja Kart 2D\/3D/, "Showcase 5: Kolekcja Kart");
    assert.match(compContent, /Paczki i Walkouty/, "Showcase 6: Paczki i Walkouty");
    assert.match(compContent, /Fantasy League/, "Showcase 7: Fantasy League");
    assert.match(compContent, /Parent Center/, "Showcase 8: Parent Center");
  });

  await t.test("4. Road to Glory 4-stage storytelling", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.match(compContent, /Pierwszy Trening/, "Step 01: Pierwszy Trening");
    assert.match(compContent, /Debiut Meczowy/, "Step 02: Debiut Meczowy");
    assert.match(compContent, /Ciągły Rozwój/, "Step 03: Ciągły Rozwój");
    assert.match(compContent, /Trwała Historia/, "Step 04: Trwała Historia");
  });

  await t.test("5. Collection preview includes 6 card tiers", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.match(compContent, />Common</, "Tier: Common");
    assert.match(compContent, />Rare</, "Tier: Rare");
    assert.match(compContent, />Gold</, "Tier: Gold");
    assert.match(compContent, />Matchday</, "Tier: Matchday");
    assert.match(compContent, />Inferno</, "Tier: Inferno");
    assert.match(compContent, />Legend</, "Tier: Legend");
  });

  await t.test("6. Privacy & Security: Zero Public PII", () => {
    const compContent = fs.readFileSync(compPath, "utf-8");

    assert.doesNotMatch(compContent, /pesel/i, "No PESEL references");
    assert.doesNotMatch(compContent, /supabase\.from\("players"\)/, "No client-side direct players table query");
    assert.match(compContent, /Zero Public PII/, "Public footer reinforces child data protection");
  });

  await t.test("7. Mobile & Responsive CSS definitions", () => {
    const cssContent = fs.readFileSync(cssPath, "utf-8");

    assert.match(cssContent, /overflow-x:\s*hidden/, "CSS must enforce overflow-x hidden on root container");
    assert.match(cssContent, /min-height:\s*44px/, "Interactive buttons must satisfy min 44px touch targets");
    assert.match(cssContent, /@media\s*\(max-width:\s*768px\)/, "Must include responsive media query for mobile/tablet");
  });
});
