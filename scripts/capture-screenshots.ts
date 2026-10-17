import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const VIEWPORTS = [
  { name: '360px', width: 360, height: 800 },
  { name: '390px', width: 390, height: 844 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 800 },
  { name: '1440px', width: 1440, height: 900 },
];

const TARGET_URL = process.env.TEST_URL || 'https://vatsalya-lite.vercel.app';
const OUT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  console.log(`Launching Chromium to capture screenshots at ${TARGET_URL}...`);
  const browser = await chromium.launch({ headless: true });
  const results: any[] = [];

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });

    console.log(`Navigating to ${TARGET_URL} at ${vp.width}x${vp.height}...`);
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 }).catch(async () => {
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
    });

    // Wait for hero image
    await page.waitForTimeout(2000);

    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);

    const screenshotPath = path.join(OUT_DIR, `homepage-${vp.width}px.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });

    results.push({
      width: vp.width,
      scrollWidth,
      hasHorizontalScroll,
      screenshot: screenshotPath,
    });

    console.log(`Captured ${vp.width}px: scrollWidth=${scrollWidth}, overflow=${hasHorizontalScroll}`);
    await page.close();
  }

  await browser.close();
  console.log('\n--- Screenshot Verification Summary ---');
  console.table(results);
}

main().catch((err) => {
  console.error('Error during screenshot capture:', err);
  process.exit(1);
});
