import { chromium, type Browser, type Page } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const baseUrl = process.env.DELTA_E5_BASE_URL || "http://127.0.0.1:3025";
const outputDir = path.join(process.cwd(), "screenshots", "delta-elite5-p2");
const widths = [320, 360, 390, 430, 768, 1024, 1440];

async function openBrowser(): Promise<Browser> {
  try {
    return await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    return chromium.launch({ headless: true });
  }
}

async function assertLayout(page: Page, width: number) {
  const metrics = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    nodeCount: document.querySelectorAll("*").length,
    videos: document.querySelectorAll("video").length,
    canvases: document.querySelectorAll("canvas").length,
  }));
  assert.ok(metrics.scrollWidth <= metrics.clientWidth + 1, `${width}px: document overflow ${metrics.scrollWidth}/${metrics.clientWidth}`);
  assert.ok(metrics.bodyScrollWidth <= metrics.clientWidth + 1, `${width}px: body overflow ${metrics.bodyScrollWidth}/${metrics.clientWidth}`);
  assert.equal(metrics.videos, 0, `${width}px: dashboard must not auto-load video`);
  assert.equal(metrics.canvases, 0, `${width}px: dashboard must not auto-load WebGL canvas`);

  const smallButtons = await page.locator(".e5-dashboard button:visible").evaluateAll((buttons) => buttons
    .map((button) => {
      const rect = button.getBoundingClientRect();
      return { text: button.textContent?.trim().slice(0, 50), width: rect.width, height: rect.height };
    })
    .filter((button) => button.width < 43.5 || button.height < 43.5));
  assert.deepEqual(smallButtons, [], `${width}px: all dashboard buttons meet the 44px target`);

  const quickActions = await page.locator(".e5-quick-action:visible").evaluateAll((items) => items.map((item) => {
    const rect = item.getBoundingClientRect();
    return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
  }));
  for (let a = 0; a < quickActions.length; a += 1) {
    for (let b = a + 1; b < quickActions.length; b += 1) {
      const x = quickActions[a];
      const y = quickActions[b];
      const overlap = Math.min(x.right, y.right) > Math.max(x.left, y.left) + 1 && Math.min(x.bottom, y.bottom) > Math.max(x.top, y.top) + 1;
      assert.equal(overlap, false, `${width}px: quick actions ${a}/${b} overlap`);
    }
  }

  const collectionParts = await page.locator(".e5-collection-content:visible").evaluateAll((containers) => containers.map((container) => {
    const preview = container.querySelector(".e5-card-preview > *")?.getBoundingClientRect();
    const summary = container.querySelector(".e5-collection-summary")?.getBoundingClientRect();
    return preview && summary ? { previewRight: preview.right, summaryLeft: summary.left, previewBottom: preview.bottom, summaryTop: summary.top } : null;
  }).filter(Boolean));
  for (const part of collectionParts) {
    if (!part) continue;
    const horizontalOverlap = part.previewRight > part.summaryLeft + 1;
    const verticalSeparation = part.previewBottom <= part.summaryTop + 1;
    assert.ok(!horizontalOverlap || verticalSeparation, `${width}px: collection card overlaps album summary`);
  }
  return metrics;
}

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });
  const browser = await openBrowser();
  const results: Record<string, unknown> = {};
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: width <= 430 ? 844 : 1000 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const started = performance.now();
      await page.goto(`${baseUrl}/preview/delta-elite-5`, { waitUntil: "networkidle" });
      await page.locator("[data-testid='delta-elite-dashboard']").waitFor();
      const metrics = await assertLayout(page, width);
      results[String(width)] = { ...metrics, navigationMs: Math.round(performance.now() - started) };
      if (width === 390 || width === 1440) {
        await page.screenshot({ path: path.join(outputDir, `after-${width}.png`), fullPage: true });
      }
      await context.close();
    }

    for (const state of ["empty", "error", "restricted"]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/preview/delta-elite-5?state=${state}`, { waitUntil: "networkidle" });
      await assertLayout(page, 390);
      const body = await page.locator("body").innerText();
      if (state === "empty") assert.ok(body.includes("Brak nadchodzących wydarzeń") && body.includes("PIERWSZA KARTA CZEKA"));
      if (state === "error") assert.ok(body.includes("Nie udało się wczytać kolekcji"));
      if (state === "restricted") assert.ok(body.includes("Player Passport niedostępny") && body.includes("Kolekcja zastrzeżona"));
      await context.close();
    }

    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/preview/delta-elite-5?version=before`, { waitUntil: "networkidle" });
      await page.screenshot({ path: path.join(outputDir, `before-${width}.png`), fullPage: true });
      await context.close();
    }

    fs.writeFileSync(path.join(outputDir, "qa-results.json"), `${JSON.stringify(results, null, 2)}\n`);
    process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
  } finally {
    await browser.close();
  }
}

await main();
