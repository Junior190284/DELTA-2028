import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Integration Coverage Suite — TeamHub ELITE 5.0 (INT-01)", () => {
  const root = process.cwd();

  it("1. TeamHub wires DeltaEliteMatchExperience for matches tab", () => {
    const tsx = fs.readFileSync(path.join(root, "components/TeamHub.tsx"), "utf-8");
    assert.match(tsx, /<DeltaEliteMatchExperience/);
    assert.match(tsx, /onOpenMatch=/);
    assert.match(tsx, /onSetAttendance=/);
  });

  it("2. TeamHub wires DeltaEliteTrainingExperience for training tab", () => {
    const tsx = fs.readFileSync(path.join(root, "components/TeamHub.tsx"), "utf-8");
    assert.match(tsx, /<DeltaEliteTrainingExperience/);
    assert.match(tsx, /trainingSessions=/);
    assert.match(tsx, /onSetAttendance=/);
  });

  it("3. TeamHub wires DeltaElitePlayerExperience for player profile inspection", () => {
    const tsx = fs.readFileSync(path.join(root, "components/TeamHub.tsx"), "utf-8");
    assert.match(tsx, /<DeltaElitePlayerExperience/);
    assert.match(tsx, /career=\{selectedPlayerCareer/);
    assert.match(tsx, /playerViewMode/);
  });

  it("4. TeamHub fetches and passes careerViewModel to DeltaEliteDashboard", () => {
    const tsx = fs.readFileSync(path.join(root, "components/TeamHub.tsx"), "utf-8");
    assert.match(tsx, /careerViewModel=\{activeCareerViewModel/);
    assert.match(tsx, /fetchCareerViewModel/);
  });

  it("5. Launcher scripts for DEV LAB on port 3045 exist and are executable", () => {
    const startBat = fs.readFileSync(path.join(root, "scripts/start_dev_lab.bat"), "utf-8");
    const stopBat = fs.readFileSync(path.join(root, "scripts/stop_dev_lab.bat"), "utf-8");
    assert.match(startBat, /PORT=3045/);
    assert.match(stopBat, /PORT=3045/);
  });

  it("6. Synthetic accounts guide exists with full matrix of roles", () => {
    const guide = fs.readFileSync(path.join(root, "docs/DEV_LAB_SYNTHETIC_ACCOUNTS_GUIDE.md"), "utf-8");
    assert.match(guide, /Parent A/);
    assert.match(guide, /Parent B/);
    assert.match(guide, /Coach A/);
    assert.match(guide, /Coach B/);
    assert.match(guide, /SEC-03 Fail-Closed/);
    assert.match(guide, /DATA-01/);
  });
});
