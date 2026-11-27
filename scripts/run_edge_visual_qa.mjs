import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const VIEWPORTS = [
  { name: '320_mobile_xs', width: 320, height: 640 },
  { name: '360_mobile_s', width: 360, height: 740 },
  { name: '390_mobile_m', width: 390, height: 844 },
  { name: '430_mobile_l', width: 430, height: 932 },
  { name: '768_tablet_portrait', width: 768, height: 1024 },
  { name: '1024_desktop_s', width: 1024, height: 768 },
  { name: '1440_desktop_l', width: 1440, height: 900 }
];

const ROUTES = [
  { url: 'http://127.0.0.1:3044/preview/match-experience', prefix: 'p3_match' },
  { url: 'http://127.0.0.1:3044/preview/training-experience', prefix: 'p4_training' },
  { url: 'http://127.0.0.1:3044/preview/player-experience', prefix: 'p5_player' },
  { url: 'http://127.0.0.1:3044/preview/collection-experience', prefix: 'p6_collection' },
  { url: 'http://127.0.0.1:3044/preview/fantasy-experience', prefix: 'p7_fantasy' },
  { url: 'http://127.0.0.1:3044/preview/public-experience', prefix: 'p8_landing' },
  { url: 'http://127.0.0.1:3044/preview/elite5', prefix: 'p9_cockpit' }
];

async function run() {
  const screenshotsDir = path.resolve('screenshots/elite5_qa');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  console.log('Launching Edge browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = [];

  for (const route of ROUTES) {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        userAgent: vp.width < 768 
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' 
          : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      });
      const page = await context.newPage();

      try {
        await page.goto(route.url, { waitUntil: 'networkidle', timeout: 15000 });
        
        // Measure horizontal overflow
        const overflow = await page.evaluate(() => {
          const docWidth = document.documentElement.scrollWidth;
          const winWidth = window.innerWidth;
          const bodyWidth = document.body.scrollWidth;
          return {
            hasOverflow: docWidth > winWidth || bodyWidth > winWidth,
            docWidth,
            winWidth,
            bodyWidth
          };
        });

        // Check interactive elements touch targets
        const touchTargets = await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button, a, [role="button"]'));
          const smallTargets = [];
          for (const btn of buttons) {
            const rect = btn.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              if (rect.width < 40 || rect.height < 40) {
                smallTargets.push({
                  tag: btn.tagName,
                  text: btn.textContent?.trim().slice(0, 30),
                  w: Math.round(rect.width),
                  h: Math.round(rect.height)
                });
              }
            }
          }
          return {
            totalButtons: buttons.length,
            smallCount: smallTargets.length,
            smallTargets: smallTargets.slice(0, 5)
          };
        });

        const filename = `${route.prefix}_${vp.name}.png`;
        const filepath = path.join(screenshotsDir, filename);
        await page.screenshot({ path: filepath, fullPage: true });

        results.push({
          route: route.prefix,
          viewport: vp.name,
          width: vp.width,
          overflow,
          touchTargets,
          screenshot: filename,
          status: 'OK'
        });

        console.log(`[PASS] ${route.prefix} at ${vp.width}px - Overflow: ${overflow.hasOverflow ? 'YES (FAIL)' : 'NO (CLEAN)'}`);
      } catch (err) {
        console.error(`[ERROR] ${route.prefix} at ${vp.width}px:`, err.message);
        results.push({
          route: route.prefix,
          viewport: vp.name,
          width: vp.width,
          status: 'ERROR',
          error: err.message
        });
      } finally {
        await context.close();
      }
    }
  }

  await browser.close();

  fs.writeFileSync(
    path.join(screenshotsDir, 'visual_qa_report.json'),
    JSON.stringify(results, null, 2),
    'utf-8'
  );
  console.log('Visual QA completed! Saved report to visual_qa_report.json');
}

run().catch(console.error);
