import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const APP_URL = process.env.DELTA_APP_URL || "http://127.0.0.1:3045";
const OUTPUT_DIR = path.join(process.cwd(), "screenshots", "p10_3_2_qa");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const targets = [
  { name: "dashboard", path: "/dashboard", waitFor: ".e5-dashboard, main" },
  { name: "match_experience", path: "/preview/match-experience", waitFor: "main, body" },
  { name: "training_experience", path: "/preview/training-experience", waitFor: "main, body" },
  { name: "player_passport", path: "/preview/player-experience", waitFor: "main, body" },
  { name: "road_to_glory", path: "/preview/player-experience#glory", waitFor: "main, body" }
];

async function captureAll() {
  console.log("Rozpoczynanie zrzutów ekranu QA na porcie 3045...");
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Login
  await page.goto(`${APP_URL}/login`, { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', "parent_a@deltalab.local");
  await page.fill('input[type="password"]', "Password123!");
  await Promise.all([
    page.waitForURL((url) => url.pathname.includes("/dashboard"), { timeout: 20000 }),
    page.click("button.login-primary")
  ]);
  await page.waitForTimeout(1000);

  for (const t of targets) {
    console.log(`Przechodzenie do ${t.name}: ${t.path}...`);
    await page.goto(`${APP_URL}${t.path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);

    // Desktop 1440px
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(500);
    const dest1440 = path.join(OUTPUT_DIR, `${t.name}_1440.png`);
    await page.screenshot({ path: dest1440, fullPage: true });
    console.log(`Zapisano: ${dest1440}`);

    // Mobile 390px
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    const dest390 = path.join(OUTPUT_DIR, `${t.name}_390.png`);
    await page.screenshot({ path: dest390, fullPage: true });
    console.log(`Zapisano: ${dest390}`);
  }

  await context.close();
  await browser.close();
  console.log("Wszystkie zrzuty ekranu zostały pomyślnie wygenerowane!");
}

captureAll().catch((err) => {
  console.error("Błąd podczas robienia zrzutów:", err);
  process.exit(1);
});
