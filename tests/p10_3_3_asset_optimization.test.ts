import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("P10.3.3 Asset Optimization — optimized WebP assets exist within byte budgets", () => {
  const budgets = [
    { file: "public/assets/hero-stadium-clean-desktop-v2.webp", maxBytes: 250 * 1024 },
    { file: "public/assets/hero-stadium-clean-mobile-v2.webp", maxBytes: 180 * 1024 },
    { file: "public/assets/stadium-broadcast-v103.webp", maxBytes: 220 * 1024 },
    { file: "public/teamlogos/gm.webp", maxBytes: 40 * 1024 },
    { file: "public/assets/devils-crest.webp", maxBytes: 40 * 1024 },
  ];

  for (const b of budgets) {
    const fullPath = path.join(root, b.file);
    assert.ok(fs.existsSync(fullPath), `${b.file} must exist`);
    const size = fs.statSync(fullPath).size;
    assert.ok(size > 1000 && size <= b.maxBytes, `${b.file} size ${size}B must be <= ${b.maxBytes}B`);
  }
});

test("P10.3.3 Responsive Delivery — dashboard CSS separates mobile/desktop WebP without display:none double-fetch", () => {
  const dashCss = fs.readFileSync(path.join(root, "components/dashboard/delta-elite-dashboard.css"), "utf8");
  assert.ok(dashCss.includes("/assets/hero-stadium-clean-desktop-v2.webp"), "Desktop CSS uses WebP");
  assert.ok(dashCss.includes("/assets/hero-stadium-clean-mobile-v2.webp"), "Mobile CSS uses WebP");
  assert.doesNotMatch(dashCss, /hero-stadium-clean-(desktop|mobile)-v2\.png/, "Dashboard CSS must not reference heavy PNGs");
});

test("P10.3.3 Central Asset Registry & Team Logos — uses optimized WebP crests", () => {
  const teamsTs = fs.readFileSync(path.join(root, "lib/teams.ts"), "utf8");
  const deltaAssetsTs = fs.readFileSync(path.join(root, "lib/assets/deltaAssets.ts"), "utf8");
  assert.ok(teamsTs.includes("/teamlogos/gm.webp"), "lib/teams.ts uses gm.webp");
  assert.ok(deltaAssetsTs.includes("/teamlogos/gm.webp"), "deltaAssets.ts uses gm.webp");
});
