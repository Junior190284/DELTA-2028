import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const PORT = 3045;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function run() {
  console.log("=== DELTA ELITE 5.0 — P10.3.1 VALIDATION SUITE ===");

  // 1. REAL HTTP SECURITY CHECKS
  console.log("\n[1/3] Real HTTP API Security Checks against localhost:" + PORT);
  const endpoints = [
    { name: "Collection API", url: `${BASE_URL}/api/cards/collection`, method: "GET", expected: 401 },
    { name: "Career API", url: `${BASE_URL}/api/career/player-101`, method: "GET", expected: [401, 403] },
    { name: "Match Attendance POST", url: `${BASE_URL}/api/matches/attendance`, method: "POST", body: JSON.stringify({ matchId: "m1", playerId: "p1", status: "present" }), expected: [401, 403] },
    { name: "Training Attendance POST", url: `${BASE_URL}/api/training/attendance`, method: "POST", body: JSON.stringify({ trainingId: "t1", playerId: "p1", status: "present" }), expected: [401, 403] },
    { name: "Player Photo API", url: `${BASE_URL}/api/player-photo/p1`, method: "GET", expected: [401, 403] }
  ];

  const httpResults = [];
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, {
        method: ep.method,
        headers: ep.body ? { "Content-Type": "application/json" } : {}
      });
      const allowed = Array.isArray(ep.expected) ? ep.expected.includes(res.status) : res.status === ep.expected;
      const statusText = allowed ? "PASS" : "FAIL";
      console.log(`  ${statusText}: ${ep.name} -> HTTP ${res.status} (expected ${ep.expected})`);
      httpResults.push({ name: ep.name, status: res.status, ok: allowed });
    } catch (e) {
      console.log(`  ERROR connecting to ${ep.name}:`, e.message);
      httpResults.push({ name: ep.name, status: "ERR", ok: false });
    }
  }

  // 2. REAL BROWSER QA & TOUCH TARGET AUDIT (7 VIEWPORTS)
  console.log("\n[2/3] Playwright Browser QA & Touch Targets (320 - 1440 px)");
  const screenshotsDir = path.resolve("screenshots/p10_3_1_qa");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const viewports = [
    { name: "320_mobile_xs", width: 320, height: 640 },
    { name: "360_mobile_s", width: 360, height: 740 },
    { name: "390_mobile_m", width: 390, height: 844 },
    { name: "430_mobile_l", width: 430, height: 932 },
    { name: "768_tablet_portrait", width: 768, height: 1024 },
    { name: "1024_desktop_s", width: 1024, height: 768 },
    { name: "1440_desktop_l", width: 1440, height: 900 }
  ];

  const testPages = [
    { url: `${BASE_URL}/preview/match-experience`, name: "match_experience" },
    { url: `${BASE_URL}/preview/training-experience`, name: "training_experience" },
    { url: `${BASE_URL}/preview/player-experience`, name: "player_experience" },
    { url: `${BASE_URL}/preview/elite5`, name: "dashboard_elite5" }
  ];

  const touchResults = [];

  for (const p of testPages) {
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        userAgent: vp.width < 768 
          ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"
          : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      });
      const page = await context.newPage();

      try {
        await page.goto(p.url, { waitUntil: "networkidle", timeout: 15000 });

        // Check horizontal overflow
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
        });

        // Audit interactive buttons bounding rects
        const buttonAudits = await page.evaluate((isMobile) => {
          const btns = Array.from(document.querySelectorAll("button, [role='button'], .delta-btn, .e5-attendance-btn, .e5-checkin-btn, .e5-inferno-tab-btn, .e5-mode-toggle-btn"));
          const smallTargets = [];
          btns.forEach(b => {
            const rect = b.getBoundingClientRect();
            // Visible only
            if (rect.width > 0 && rect.height > 0 && rect.top >= 0) {
              const label = (b.innerText || b.getAttribute("aria-label") || b.className).trim().slice(0, 30);
              // On mobile (<768px), check 44px
              if (isMobile && (rect.width < 43.5 || rect.height < 43.5)) {
                smallTargets.push({ label, width: Math.round(rect.width), height: Math.round(rect.height), className: b.className.slice(0, 40) });
              }
            }
          });
          return { totalButtons: btns.length, smallTargets: smallTargets.slice(0, 5) };
        }, vp.width < 768);

        // Capture screenshot for key viewports
        if (vp.width === 390 || vp.width === 1440) {
          const shotPath = path.join(screenshotsDir, `${p.name}_${vp.width}.png`);
          await page.screenshot({ path: shotPath, fullPage: false });
        }

        touchResults.push({
          page: p.name,
          viewport: vp.width,
          overflow,
          totalButtons: buttonAudits.totalButtons,
          smallCount: buttonAudits.smallTargets.length,
          smallSamples: buttonAudits.smallTargets
        });
      } catch (err) {
        touchResults.push({ page: p.name, viewport: vp.width, error: err.message });
      } finally {
        await context.close();
      }
    }
  }

  // 3. REAL PERFORMANCE & NETWORK TRANSFER MEASUREMENTS (3 RUNS, 390px, COLD CACHE)
  console.log("\n[3/3] Real Mobile Performance Measurement (390px, Cold Cache, 3 Runs)");
  const perfRuns = [];

  for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"
    });

    let totalTransfer = 0;
    let jsBytes = 0;
    let imgBytes = 0;
    let audioBytes = 0;
    let videoBytes = 0;
    let fontBytes = 0;
    let apiBytes = 0;
    const mediaUrls = [];

    const page = await context.newPage();

    page.on("response", async (response) => {
      try {
        const headers = response.headers();
        const len = parseInt(headers["content-length"] || "0", 10);
        const url = response.url();
        const ct = headers["content-type"] || "";

        totalTransfer += len;
        if (ct.includes("javascript") || url.endsWith(".js")) jsBytes += len;
        else if (ct.includes("image") || /\.(png|jpg|jpeg|webp|avif|svg)$/i.test(url)) imgBytes += len;
        else if (ct.includes("audio") || /\.(mp3|wav|ogg)$/i.test(url)) { audioBytes += len; mediaUrls.push(url); }
        else if (ct.includes("video") || /\.(mp4|webm)$/i.test(url)) { videoBytes += len; mediaUrls.push(url); }
        else if (ct.includes("font") || /\.(woff|woff2|ttf)$/i.test(url)) fontBytes += len;
        else if (url.includes("/api/")) apiBytes += len;
      } catch {}
    });

    const start = Date.now();
    await page.goto(`${BASE_URL}/preview/elite5`, { waitUntil: "networkidle", timeout: 20000 });
    const loadTime = Date.now() - start;

    // Measure metrics
    const metrics = await page.evaluate(() => {
      const paint = performance.getEntriesByType("paint");
      const fcp = paint.find(p => p.name === "first-contentful-paint")?.startTime || 0;
      return { fcp: Math.round(fcp) };
    });

    perfRuns.push({
      run,
      totalTransferKB: Math.round(totalTransfer / 1024),
      jsKB: Math.round(jsBytes / 1024),
      imgKB: Math.round(imgBytes / 1024),
      audioKB: Math.round(audioBytes / 1024),
      videoKB: Math.round(videoBytes / 1024),
      fontKB: Math.round(fontBytes / 1024),
      apiKB: Math.round(apiBytes / 1024),
      fcp: metrics.fcp,
      loadTime,
      mediaCount: mediaUrls.length
    });

    await context.close();
  }

  await browser.close();

  // Print summary JSON
  const summary = { httpResults, touchResults, perfRuns };
  fs.writeFileSync("p10_3_1_summary.json", JSON.stringify(summary, null, 2));
  console.log("\nValidation finished. Results saved to p10_3_1_summary.json.");
}

run().catch(err => {
  console.error("Validation error:", err);
  process.exit(1);
});
