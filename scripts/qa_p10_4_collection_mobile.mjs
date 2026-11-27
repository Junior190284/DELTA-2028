import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const APP_URL = process.env.DELTA_APP_URL || "http://127.0.0.1:3045";
const OUTPUT_DIR = path.join(process.cwd(), "screenshots", "p10_4_qa");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const WIDTHS = [320, 360, 390, 430, 768, 1024, 1440];

async function runMobileQA() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Logowanie jako Parent A
  await page.goto(`${APP_URL}/login`, { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', "parent_a@deltalab.local");
  await page.fill('input[type="password"]', "Password123!");
  await Promise.all([
    page.waitForURL((u) => u.pathname.includes("/dashboard"), { timeout: 20000 }),
    page.click("button.login-primary")
  ]);

  // Przejście do zintegrowanego /collection
  await page.goto(`${APP_URL}/collection`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-testid="delta-elite-collection-experience"]', { timeout: 15000 });

  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: w <= 430 ? 844 : 900 });
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.clientWidth + 1,
      `${w}px: horizontal overflow ${overflow.scrollWidth} > ${overflow.clientWidth}`
    );

    const smallButtons = await page.locator("button:visible").evaluateAll((btns) =>
      btns
        .map((b) => {
          const r = b.getBoundingClientRect();
          return { text: b.textContent?.trim().slice(0, 30), width: r.width, height: r.height };
        })
        .filter((b) => b.width < 43.5 || b.height < 43.5)
    );
    assert.deepEqual(smallButtons, [], `${w}px: all visible buttons >= 44px`);

    if (w === 390 || w === 1440) {
      await page.screenshot({
        path: path.join(OUTPUT_DIR, `collection_live_${w}.png`),
        fullPage: true
      });
    }
    console.log(`✔ ${w}px PASS (zero overflow, 44px touch targets ok)`);
  }

  // Test zakładek, filtrów i modalu na 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('button[role="tab"]:has-text("Sklep Paczek")');
  await page.waitForSelector(".e5-packs-grid", { timeout: 5000 });
  await page.screenshot({ path: path.join(OUTPUT_DIR, "collection_packs_390.png"), fullPage: true });

  await page.click('button[role="tab"]:has-text("Album Kart")');
  await page.waitForSelector(".e5-card-grid", { timeout: 5000 });

  // Sprawdź brak +100 DP w produkcji
  const bodyText = await page.innerText("body");
  assert.ok(!bodyText.includes("+100 DP"), "Produkcja /collection nie może zawierać przycisku +100 DP");

  await context.close();
  await browser.close();
  console.log("✔ P10.4 Mobile Functional QA (320-1440px) PASSED!");
}

runMobileQA().catch((err) => {
  console.error("P10.4 Mobile QA failed:", err);
  process.exit(1);
});
