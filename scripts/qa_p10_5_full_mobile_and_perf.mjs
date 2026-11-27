import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const APP_URL = process.env.DELTA_APP_URL || "http://127.0.0.1:3045";
const OUTPUT_DIR = path.join(process.cwd(), "screenshots", "p10_5_qa");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const WIDTHS = [320, 360, 390, 430, 768, 1024, 1440];

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    return chromium.launch({ headless: true });
  }
}

async function measureColdRoute(urlPath, cookies = [], harName) {
  const browser = await launchBrowser();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    recordHar: harName ? { path: path.join(OUTPUT_DIR, harName) } : undefined
  });
  if (cookies.length) await context.addCookies(cookies);

  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });

  const entries = new Map();
  cdp.on("Network.requestWillBeSent", (ev) => {
    entries.set(ev.requestId, { url: ev.request.url, wireSize: 0, mimeType: "" });
  });
  cdp.on("Network.responseReceived", (ev) => {
    const e = entries.get(ev.requestId);
    if (e) e.mimeType = ev.response.mimeType || "";
  });
  cdp.on("Network.loadingFinished", (ev) => {
    const e = entries.get(ev.requestId);
    if (e) e.wireSize = ev.encodedDataLength || 0;
  });

  const res = await page.goto(`${APP_URL}${urlPath}`, { waitUntil: "networkidle", timeout: 30000 });
  const status = res ? res.status() : 0;
  await page.waitForTimeout(800);

  const list = Array.from(entries.values());
  let total = 0;
  let mediaCount = 0;
  for (const item of list) {
    total += item.wireSize;
    if (item.url.match(/\.(mp3|mp4|glb|gltf)$/i)) mediaCount++;
  }

  await context.close();
  await browser.close();
  return { status, totalKb: Number((total / 1024).toFixed(2)), mediaCount };
}

async function main() {
  // 1. Pomiar publicznego landingu (/) na 390px cold cache
  const publicPerf = await measureColdRoute("/", [], "public_landing_390.har");
  console.log(`Public Landing (/) 390px cold: HTTP ${publicPerf.status}, ${publicPerf.totalKb} KB, premature MP3/MP4/GLB: ${publicPerf.mediaCount}`);
  assert.equal(publicPerf.status, 200);
  assert.equal(publicPerf.mediaCount, 0, "Public landing must not preload MP3/MP4/GLB");
  assert.ok(publicPerf.totalKb < 1536, `Public landing ${publicPerf.totalKb} KB must be < 1536 KB`);

  // 2. Logowanie Parent A & screenshoty public + login
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Public landing screenshots (1440 & 390)
  await page.goto(`${APP_URL}/`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-testid="delta-elite-public-landing"]', { timeout: 15000 });
  await page.screenshot({ path: path.join(OUTPUT_DIR, "public_landing_1440.png"), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUTPUT_DIR, "public_landing_390.png"), fullPage: true });

  // Login screenshots (390 & 1440)
  await page.goto(`${APP_URL}/login`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(OUTPUT_DIR, "login_390.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUTPUT_DIR, "login_1440.png"), fullPage: true });

  // Perform real login
  await page.fill('input[type="email"]', "parent_a@deltalab.local");
  await page.fill('input[type="password"]', "Password123!");
  await Promise.all([
    page.waitForURL((u) => u.pathname.includes("/dashboard"), { timeout: 20000 }),
    page.click("button.login-primary")
  ]);
  await page.waitForLoadState("networkidle");
  const cookies = await context.cookies();

  // 3. Dashboard regression guard (390px cold cache)
  const dashPerf = await measureColdRoute("/dashboard", cookies, "dashboard_390.har");
  console.log(`Dashboard (/dashboard) 390px cold: HTTP ${dashPerf.status}, ${dashPerf.totalKb} KB, premature MP3/MP4/GLB: ${dashPerf.mediaCount}`);
  assert.equal(dashPerf.status, 200);
  assert.equal(dashPerf.mediaCount, 0, "Dashboard must not preload MP3/MP4/GLB");
  assert.ok(dashPerf.totalKb < 1536, `Dashboard ${dashPerf.totalKb} KB must be < 1536 KB`);

  // 4. Responsive checks 320..1440px on authenticated dashboard + interactive More menu
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: w <= 430 ? 844 : 900 });
    await page.waitForTimeout(250);
    const ov = await page.evaluate(() => ({
      cw: document.documentElement.clientWidth,
      sw: document.documentElement.scrollWidth
    }));
    assert.ok(ov.sw <= ov.cw + 1, `Dashboard ${w}px overflow ${ov.sw} > ${ov.cw}`);
  }
  console.log("✔ Dashboard 320-1440px zero overflow passed");

  // 5. Capture all requested screenshots at 1440px & 390px
  const screens = [
    { name: "dashboard", url: "/dashboard" },
    { name: "match_day", url: "/preview/match-experience" },
    { name: "training", url: "/preview/training-experience" },
    { name: "player_passport", url: "/preview/player-experience" },
    { name: "road_to_glory", url: "/preview/player-experience#glory" },
    { name: "collection", url: "/collection" },
    { name: "fantasy", url: "/preview/fantasy-experience" }
  ];

  for (const s of screens) {
    await page.goto(`${APP_URL}${s.url}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${s.name}_1440.png`), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${s.name}_390.png`), fullPage: true });
    console.log(`✔ Captured ${s.name} (390px & 1440px)`);
  }

  // Pack Opening tab screenshot on live /collection
  await page.goto(`${APP_URL}/collection`, { waitUntil: "networkidle" });
  await page.click('button[role="tab"]:has-text("Sklep Paczek")');
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(OUTPUT_DIR, "pack_opening_390.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: path.join(OUTPUT_DIR, "pack_opening_1440.png"), fullPage: true });

  // More menu interactive check on /dashboard (390px)
  await page.goto(`${APP_URL}/dashboard`, { waitUntil: "networkidle" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const moreBtn = page.locator('button:has-text("Więcej")').first();
  if (await moreBtn.isVisible()) {
    await moreBtn.click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUTPUT_DIR, "more_menu_390.png"), fullPage: true });
  }

  await context.close();
  await browser.close();

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "p10_5_perf_summary.json"),
    JSON.stringify({ publicPerf, dashPerf, timestamp: new Date().toISOString() }, null, 2)
  );
  console.log("✔ P10.5 Mobile QA & Performance Guard PASSED!");
}

main().catch((err) => {
  console.error("P10.5 QA error:", err);
  process.exit(1);
});
