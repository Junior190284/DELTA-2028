import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const APP_URL = process.env.DELTA_APP_URL || "http://127.0.0.1:3045";
const VIEWPORT_WIDTH = Number(process.env.DELTA_VIEWPORT_WIDTH || 390);
const VIEWPORT_HEIGHT = Number(process.env.DELTA_VIEWPORT_HEIGHT || 844);
const OUTPUT_DIR = path.join(process.cwd(), "screenshots", process.env.DELTA_OUTPUT_DIR || "p10_3_3_qa");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function getAuthenticatedCookies() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${APP_URL}/login`, { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', "parent_a@deltalab.local");
  await page.fill('input[type="password"]', "Password123!");
  await Promise.all([
    page.waitForURL((url) => url.pathname.includes("/dashboard"), { timeout: 20000 }),
    page.click("button.login-primary")
  ]);
  const cookies = await context.cookies();
  await browser.close();
  return cookies;
}

async function measureRun(runIndex, authCookies) {
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  // Fresh cold-cache context with auth cookies pre-populated
  const context = await browser.newContext({
    viewport: { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
    recordHar: runIndex === 1 ? { path: path.join(OUTPUT_DIR, `dashboard_authenticated_${VIEWPORT_WIDTH}.har`) } : undefined
  });
  await context.addCookies(authCookies);

  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });

  const requestMap = new Map();
  cdp.on("Network.requestWillBeSent", (ev) => {
    requestMap.set(ev.requestId, { url: ev.request.url, type: ev.type || "Other", wireSize: 0, bodySize: 0, status: 0, mimeType: "" });
  });
  cdp.on("Network.responseReceived", (ev) => {
    const entry = requestMap.get(ev.requestId);
    if (entry) {
      entry.status = ev.response.status;
      entry.mimeType = ev.response.mimeType || "";
    }
  });
  cdp.on("Network.loadingFinished", (ev) => {
    const entry = requestMap.get(ev.requestId);
    if (entry) {
      entry.wireSize = ev.encodedDataLength || 0;
    }
  });

  page.on("response", async (res) => {
    try {
      const url = res.url();
      const body = await res.body().catch(() => Buffer.alloc(0));
      for (const entry of requestMap.values()) {
        if (entry.url === url && entry.bodySize === 0) {
          entry.bodySize = body.length;
          break;
        }
      }
    } catch {}
  });

  const navRes = await page.goto(`${APP_URL}/dashboard`, { waitUntil: "networkidle", timeout: 30000 });
  const navStatus = navRes ? navRes.status() : 0;
  const finalUrl = page.url();

  await page.waitForSelector(".e5-dashboard, main", { timeout: 20000 });
  await page.waitForTimeout(1000);

  const cwv = await page.evaluate(async () => {
    return new Promise((resolve) => {
      let lcp = 0;
      let cls = 0;
      let fcp = 0;

      const poLCP = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) lcp = lastEntry.startTime;
      });
      try { poLCP.observe({ type: "largest-contentful-paint", buffered: true }); } catch {}

      const poCLS = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) cls += entry.value;
        }
      });
      try { poCLS.observe({ type: "layout-shift", buffered: true }); } catch {}

      for (const p of performance.getEntriesByType("paint")) {
        if (p.name === "first-contentful-paint") fcp = p.startTime;
      }

      const nav = performance.getEntriesByType("navigation")[0] || {};
      setTimeout(() => {
        resolve({
          lcp: Math.round(lcp),
          cls: Number(cls.toFixed(4)),
          fcp: Math.round(fcp),
          domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0),
          loadEventEnd: Math.round(nav.loadEventEnd || 0)
        });
      }, 500);
    });
  });

  const dashboardInfo = await page.evaluate(() => ({
    navUrl: window.location.href,
    title: document.title,
    hasDashboardClass: !!document.querySelector(".e5-dashboard"),
    hasParentChildName: document.body.innerText.includes("Kacper"),
    buttonsCount: document.querySelectorAll("button").length,
    imagesCount: document.querySelectorAll("img").length
  }));

  if (runIndex === 1) {
    await page.screenshot({ path: path.join(OUTPUT_DIR, `dashboard_after_${VIEWPORT_WIDTH}.png`), fullPage: true });
  }

  await context.close();
  await browser.close();

  const resources = Array.from(requestMap.values());
  const breakdownWire = { html: 0, js: 0, css: 0, image: 0, media: 0, font: 0, api: 0, other: 0, total: 0 };
  const breakdownRaw = { html: 0, js: 0, css: 0, image: 0, media: 0, font: 0, api: 0, other: 0, total: 0 };

  for (const r of resources) {
    let cat = "other";
    if (r.mimeType.includes("text/html") || r.url.endsWith("/dashboard")) cat = "html";
    else if (r.mimeType.includes("javascript") || r.url.endsWith(".js")) cat = "js";
    else if (r.mimeType.includes("text/css") || r.url.endsWith(".css")) cat = "css";
    else if (r.mimeType.includes("image") || r.url.match(/\.(png|jpe?g|webp|svg|gif|ico)/i)) cat = "image";
    else if (r.mimeType.includes("audio") || r.mimeType.includes("video") || r.url.match(/\.(mp3|mp4|webm|wav)/i)) cat = "media";
    else if (r.mimeType.includes("font") || r.url.match(/\.(woff2?|ttf|otf)/i)) cat = "font";
    else if (r.mimeType.includes("application/json") || r.url.includes("/api/")) cat = "api";

    breakdownWire[cat] += r.wireSize;
    breakdownWire.total += r.wireSize;
    breakdownRaw[cat] += r.bodySize;
    breakdownRaw.total += r.bodySize;
  }

  return {
    runIndex,
    navStatus,
    finalUrl,
    cwv,
    dashboardInfo,
    breakdownWire,
    breakdownRaw,
    resourcesCount: resources.length,
    topImages: resources.filter(r => r.mimeType.includes("image") || r.url.match(/\.png/i)).map(r => ({ url: r.url.replace(APP_URL, ""), wireKb: Number((r.wireSize/1024).toFixed(1)) }))
  };
}

async function run() {
  console.log("Logowanie Parent A w celu pozyskania sesji...");
  const cookies = await getAuthenticatedCookies();
  console.log("Sesja uzyskana. Rozpoczynanie 3 czystych przebiegów cold-cache dla /dashboard...");

  const runs = [];
  for (let i = 1; i <= 3; i++) {
    console.log(`--- PRZEBIEG ${i}/3 ---`);
    const result = await measureRun(i, cookies);
    runs.push(result);
    console.log(`HTTP ${result.navStatus} -> ${result.finalUrl}`);
    console.log(`Wire Transfer (CDP encodedDataLength): ${(result.breakdownWire.total / 1024).toFixed(1)} KB (Raw body: ${(result.breakdownRaw.total / 1024).toFixed(1)} KB)`);
    console.log(`Wire Breakdown: HTML=${(result.breakdownWire.html/1024).toFixed(1)}KB, JS=${(result.breakdownWire.js/1024).toFixed(1)}KB, CSS=${(result.breakdownWire.css/1024).toFixed(1)}KB, Img=${(result.breakdownWire.image/1024).toFixed(1)}KB, API=${(result.breakdownWire.api/1024).toFixed(1)}KB`);
    console.log(`CWV: LCP=${result.cwv.lcp}ms, CLS=${result.cwv.cls}, FCP=${result.cwv.fcp}ms, DCL=${result.cwv.domContentLoaded}ms, Load=${result.cwv.loadEventEnd}ms`);
  }

  const wireTotals = runs.map(r => r.breakdownWire.total);
  const avgWire = wireTotals.reduce((a, b) => a + b, 0) / wireTotals.length;
  const stdDevWire = Math.sqrt(wireTotals.map(x => Math.pow(x - avgWire, 2)).reduce((a, b) => a + b, 0) / wireTotals.length);

  const summary = {
    appUrl: APP_URL,
    timestamp: new Date().toISOString(),
    runsCount: runs.length,
    avgWireSizeKb: Number((avgWire / 1024).toFixed(2)),
    stdDevWireKb: Number((stdDevWire / 1024).toFixed(2)),
    targetMet: avgWire < 1.5 * 1024 * 1024,
    runs: runs.map(r => ({
      runIndex: r.runIndex,
      navStatus: r.navStatus,
      finalUrl: r.finalUrl,
      breakdownWireKb: Object.fromEntries(Object.entries(r.breakdownWire).map(([k, v]) => [k, Number((v/1024).toFixed(2))])),
      breakdownRawKb: Object.fromEntries(Object.entries(r.breakdownRaw).map(([k, v]) => [k, Number((v/1024).toFixed(2))])),
      cwv: r.cwv,
      dashboardInfo: r.dashboardInfo,
      topImages: r.topImages
    }))
  };

  fs.writeFileSync(path.join(OUTPUT_DIR, "dashboard_authenticated_metrics.json"), JSON.stringify(summary, null, 2));
  console.log(`\nŚredni rzeczywisty wire transfer: ${summary.avgWireSizeKb} KB (odchylenie: ${summary.stdDevWireKb} KB)`);
  console.log(`Cel <1.5 MB (1536 KB): ${summary.targetMet ? "PASS" : "FAIL (przekroczono przez nieskompresowane obrazy PNG)"}`);
}

run().catch((err) => {
  console.error("Błąd podczas pomiaru:", err);
  process.exit(1);
});
