import { chromium } from "playwright";
import { createServerClient } from "@supabase/ssr";

const BASE = "http://127.0.0.1:3046";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const ARTIFACT_DIR = "C:/Users/tomas/.gemini/antigravity/brain/d1d1bf33-1ea5-460e-bb76-90659d5ed94b";

if (!SUPABASE_URL?.includes("tdlsxamxtygojxhmjjvp")) {
  throw new Error("ABORT: Not pointing to staging Supabase");
}

async function getAuthCookies(email, password) {
  const jar = new Map();
  const ssr = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => Array.from(jar.entries()).map(([name, value]) => ({ name, value })),
      setAll: (cs) =>
        cs.forEach(({ name, value, options }) =>
          value === "" || options?.maxAge === 0 ? jar.delete(name) : jar.set(name, value)
        )
    }
  });
  const { error } = await ssr.auth.signInWithPassword({ email, password });
  if (error) throw error;
  await new Promise((r) => setTimeout(r, 30));
  return Array.from(jar.entries()).map(([name, value]) => ({
    name,
    value,
    domain: "127.0.0.1",
    path: "/"
  }));
}

async function measureColdTransfer(browser, path, cookies = []) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (cookies.length) await context.addCookies(cookies);
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.setCacheDisabled", { cacheDisabled: true });

  let totalBytes = 0;
  const mediaPreloads = [];
  const reqUrls = new Map();

  client.on("Network.requestWillBeSent", (e) => {
    reqUrls.set(e.requestId, e.request.url);
  });
  client.on("Network.loadingFinished", (e) => {
    totalBytes += e.encodedDataLength || 0;
    const u = reqUrls.get(e.requestId) || "";
    if (/\.(mp3|wav|ogg|mp4|webm|glb|gltf)(\?|$)/i.test(u)) {
      mediaPreloads.push(u);
    }
  });

  const consoleErrors = [];
  const http5xx = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 500) http5xx.push(`${r.status()} ${r.url()}`);
  });

  await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await context.close();
  return { path, totalBytes, mediaPreloads, consoleErrors, http5xx };
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  try {
    const paCookies = await getAuthCookies("parenta.test@delta.staging", "TestPassword123!");
    const adminCookies = await getAuthCookies("admin.test@delta.staging", "TestPassword123!");

    // 1. Cold-cache performance measurements (390px)
    const landingPerf = await measureColdTransfer(browser, "/");
    const dashPerf = await measureColdTransfer(browser, "/dashboard", paCookies);
    console.log("PERF_LANDING:", JSON.stringify(landingPerf));
    console.log("PERF_DASHBOARD:", JSON.stringify(dashPerf));

    // 2. Multi-viewport overflow & render check across 7 widths
    const widths = [320, 360, 390, 430, 768, 1024, 1440];
    const screens = [
      { name: "Landing", path: "/", cookies: [] },
      { name: "Login", path: "/login", cookies: [] },
      { name: "Dashboard", path: "/dashboard", cookies: paCookies },
      { name: "Collection", path: "/collection", cookies: paCookies },
      { name: "Admin", path: "/admin", cookies: adminCookies }
    ];

    const viewportResults = [];
    for (const scr of screens) {
      for (const w of widths) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 844 } });
        if (scr.cookies.length) await ctx.addCookies(scr.cookies);
        const page = await ctx.newPage();
        const errs = [];
        const fives = [];
        page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
        page.on("response", (r) => { if (r.status() >= 500) fives.push(`${r.status()} ${r.url()}`); });

        await page.goto(BASE + scr.path, { waitUntil: "networkidle", timeout: 30000 });
        await page.waitForTimeout(400);

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth + 2;
        });

        if (w === 390 || w === 1440) {
          if (scr.name === "Landing" || scr.name === "Dashboard" || scr.name === "Collection") {
            await page.screenshot({ path: `${ARTIFACT_DIR}/p10_7_${scr.name.toLowerCase()}_${w}.png` });
          }
        }
        viewportResults.push({ screen: scr.name, width: w, overflow, errs: errs.length, fives: fives.length });
        await ctx.close();
      }
    }

    // 3. Interactive Dashboard tabs & Collection pack modal check at 390px
    const ctx390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx390.addCookies(paCookies);
    const page390 = await ctx390.newPage();
    await page390.goto(BASE + "/dashboard", { waitUntil: "networkidle", timeout: 30000 });
    const dashBodyText = await page390.locator("body").innerText();
    const hasMatchOrTraining = /SEMP|Trening|Match|Kariera|Road to Glory|Fantasy/i.test(dashBodyText);
    console.log("DASHBOARD_DEMO_VISIBLE:", hasMatchOrTraining);

    // Check Collection page renders cards & packs
    await page390.goto(BASE + "/collection", { waitUntil: "networkidle", timeout: 30000 });
    await page390.waitForTimeout(500);
    const colText = await page390.locator("body").innerText();
    const hasPacks = /INFERNO|LEGEND|Matchday/i.test(colText);
    console.log("COLLECTION_PACKS_VISIBLE:", hasPacks);
    await ctx390.close();

    console.log("VIEWPORT_SUMMARY:", JSON.stringify(viewportResults));
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
