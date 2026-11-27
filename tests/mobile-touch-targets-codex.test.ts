import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Mobile Touch Targets Recovery Suite (P10/Touch)", () => {
  const root = process.cwd();

  it("1. Global delta tokens enforce 44px min-height for buttons on mobile", () => {
    const css = fs.readFileSync(path.join(root, "styles/delta-tokens.css"), "utf-8");
    assert.match(css, /\.delta-btn\s*\{\s*min-height:\s*44px/);
  });

  it("2. DeltaButton component applies 44px min-height/width on mobile screens", () => {
    const tsx = fs.readFileSync(path.join(root, "components/ui/DeltaButton.tsx"), "utf-8");
    assert.match(tsx, /max-sm:min-h-\[44px\]/);
    assert.match(tsx, /max-sm:min-w-\[44px\]/);
  });

  it("3. Match experience attendance buttons enforce 44px minimum", () => {
    const css = fs.readFileSync(path.join(root, "components/matches/delta-elite-match.css"), "utf-8");
    assert.match(css, /\.e5-attendance-btn\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.e5-attendance-btn\s*\{[^}]*min-width:\s*44px/);
  });

  it("4. Training experience check-in buttons enforce 44px minimum", () => {
    const css = fs.readFileSync(path.join(root, "components/training/delta-elite-training.css"), "utf-8");
    assert.match(css, /\.e5-checkin-btn\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.e5-checkin-btn\s*\{[^}]*min-width:\s*44px/);
  });

  it("5. Collection experience tabs, pack buttons and close buttons enforce 44px minimum", () => {
    const css = fs.readFileSync(path.join(root, "components/collection/delta-elite-collection.css"), "utf-8");
    assert.match(css, /\.e5-inferno-tab-btn\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.e5-pack-open-btn\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.e5-walkout-close-btn\s*\{[^}]*width:\s*44px/);
    assert.match(css, /\.e5-walkout-close-btn\s*\{[^}]*height:\s*44px/);
  });

  it("6. Player experience mode toggle buttons enforce 44px minimum", () => {
    const css = fs.readFileSync(path.join(root, "components/player/delta-elite-player.css"), "utf-8");
    assert.match(css, /\.e5-mode-toggle-btn\s*\{[^}]*min-height:\s*44px/);
  });

  it("7. Team Showcase v3 variants, skip and replay controls enforce 44px minimum", () => {
    const css = fs.readFileSync(path.join(root, "components/team-showcase-v3/team-showcase-v3.css"), "utf-8");
    assert.match(css, /\.dc-variant\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.dc-skip\s*\{[^}]*min-height:\s*44px/);
    assert.match(css, /\.dc-replay\s*\{[^}]*min-height:\s*44px/);
  });
});
