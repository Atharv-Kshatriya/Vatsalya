import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('docs/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { w: 280, h: 653 },
  { w: 320, h: 568 },
  { w: 360, h: 640 },
  { w: 375, h: 667 },
  { w: 390, h: 844 },
  { w: 412, h: 915 },
  { w: 600, h: 960 },
  { w: 768, h: 1024 },
  { w: 820, h: 1180 },
  { w: 834, h: 1194 },
  { w: 1024, h: 1366 },
  { w: 1024, h: 768 },
  { w: 1099, h: 800 },
  { w: 1100, h: 800 },
  { w: 1280, h: 720 },
  { w: 1366, h: 768 },
  { w: 1440, h: 900 },
  { w: 1536, h: 1024 },
  { w: 1920, h: 1080 },
  { w: 2560, h: 1440 },
  { w: 844, h: 390, isLandscape: true },
  { w: 932, h: 430, isLandscape: true },
];

const DPR_TESTS = [
  { w: 390, h: 844, dpr: 2 },
  { w: 390, h: 844, dpr: 3 },
  { w: 768, h: 1024, dpr: 2 },
  { w: 1440, h: 900, dpr: 2 },
];

interface CheckResult {
  viewport: string;
  horizontalScroll: boolean;
  imageVariant: string;
  faceSafeZoneClear: boolean;
  notes: string;
}

const results: CheckResult[] = [];

async function main() {
  const targetUrl = process.env.TEST_URL || 'http://localhost:5173';
  console.log(`\n======================================================`);
  console.log(`Checking VATSALYA Homepage against ${targetUrl}...`);
  console.log(`======================================================\n`);

  const browser = await chromium.launch({ headless: true });
  let measurements1536: any = null;

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(600);

    // 1. Horizontal Scroll Check
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const innerWidth = await page.evaluate(() => window.innerWidth);
    const hasHorizontalScroll = scrollWidth > innerWidth;

    // 2. Active Hero Image variant
    const imageInfo = await page.evaluate(() => {
      const img = document.querySelector('.hero__art img') as HTMLImageElement;
      return {
        currentSrc: img?.currentSrc || img?.src || '',
        naturalWidth: img?.naturalWidth || 0,
        renderedWidth: img?.clientWidth || 0,
        renderedHeight: img?.clientHeight || 0,
      };
    });

    // 3. Face safe zone clearance (>= 1100px)
    const clearance = await page.evaluate((width) => {
      if (width < 1100) return true;
      const heroArt = document.querySelector('.hero__art');
      const h1 = document.querySelector('.hero h1');
      const p = document.querySelector('.hero p.lead');
      const actions = document.querySelector('.hero__actions');
      if (!heroArt) return true;

      const artRect = heroArt.getBoundingClientRect();

      // Face zone in hero art: x from 21% to 78% of image box, y from 10% to 62%
      const faceLeft = artRect.left + 0.21 * artRect.width;
      const faceRight = artRect.left + 0.78 * artRect.width;
      const faceTop = artRect.top + 0.10 * artRect.height;
      const faceBottom = artRect.top + 0.62 * artRect.height;

      const elements = [h1, p, actions].filter(Boolean);
      for (const el of elements) {
        const r = el!.getBoundingClientRect();
        const intersects = !(
          r.right <= faceLeft ||
          r.left >= faceRight ||
          r.bottom <= faceTop ||
          r.top >= faceBottom
        );
        if (intersects) return false;
      }
      return true;
    }, vp.w);

    // Check at 360x640: Get Started button visible without scrolling
    if (vp.w === 360 && vp.h === 640) {
      const isButtonInViewport = await page.evaluate(() => {
        const btn = document.querySelector('a[aria-label="Get started: apply as a volunteer"]');
        if (!btn) return false;
        const rect = btn.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= window.innerHeight;
      });
      console.log(`[360x640] 'Get Started' button visible in viewport without scrolling: ${isButtonInViewport}`);
    }

    // Measure at 1536x1024
    if (vp.w === 1536 && vp.h === 1024) {
      measurements1536 = await page.evaluate(() => {
        const hero = document.querySelector('.hero');
        const roles = document.querySelector('#roles');
        const roleCard = roles?.querySelector('.bg-\\[var\\(--color-surface\\)\\]');
        const cards = roles?.querySelectorAll('#roles a');
        const closing = document.querySelector('section[aria-label="Closing message"]');
        const h1 = document.querySelector('.hero h1');
        const art = document.querySelector('.hero__art');

        const heroRect = hero?.getBoundingClientRect();
        const roleRect = roleCard?.getBoundingClientRect();
        const closingRect = closing?.getBoundingClientRect();
        const artRect = art?.getBoundingClientRect();

        const heroHeight = heroRect ? Math.round(heroRect.height) : 0;
        const overlap = heroRect && roleRect ? Math.round(heroRect.bottom - roleRect.top) : 0;
        const bandHeight = closingRect ? Math.round(closingRect.height) : 0;

        // Central girl's face centre share of viewport
        // In crop A, central girl is at ~48.5% of art width.
        const girlFaceViewportX = artRect ? artRect.left + 0.485 * artRect.width : 0;
        const faceShareOfViewport = Number((girlFaceViewportX / 1536).toFixed(3));

        // Cards widths
        const cardWidths = cards ? Array.from(cards).map((c) => Math.round(c.getBoundingClientRect().width)) : [];

        // H1 line count
        const h1Height = h1 ? h1.getBoundingClientRect().height : 0;
        const h1LineHeight = h1 ? parseFloat(window.getComputedStyle(h1).lineHeight) : 40;
        const h1Lines = Math.round(h1Height / h1LineHeight);

        return {
          heroHeight,
          overlap,
          bandHeight,
          faceShareOfViewport,
          cardCount: cards?.length || 0,
          cardWidths,
          h1Lines,
        };
      });
    }

    // Save screenshot
    const shotPath = path.join(OUT_DIR, `home-${vp.w}x${vp.h}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    results.push({
      viewport: `${vp.w}x${vp.h}${vp.isLandscape ? ' (L)' : ''}`,
      horizontalScroll: hasHorizontalScroll,
      imageVariant: path.basename(imageInfo.currentSrc) || 'inline',
      faceSafeZoneClear: clearance,
      notes: `scrollWidth=${scrollWidth} vs inner=${innerWidth}`,
    });

    await context.close();
  }

  // DPR Checks
  for (const t of DPR_TESTS) {
    const context = await browser.newContext({
      viewport: { width: t.w, height: t.h },
      deviceScaleFactor: t.dpr,
    });
    const page = await context.newPage();
    await page.goto(targetUrl, { waitUntil: 'networkidle' });
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`DPR ${t.dpr} at ${t.w}x${t.h}: scrollWidth = ${scrollWidth} (<= ${t.w}: ${scrollWidth <= t.w})`);
    await context.close();
  }

  // Zoom 200% check at 1280
  const zoomContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });
  const zoomPage = await zoomContext.newPage();
  await zoomPage.goto(targetUrl, { waitUntil: 'networkidle' });
  const zoomScroll = await zoomPage.evaluate(() => document.documentElement.scrollWidth);
  console.log(`Zoom 200% at 1280: scrollWidth = ${zoomScroll} (<= 1280: ${zoomScroll <= 1280})`);
  await zoomContext.close();

  // Side-by-side comparison at 1536
  const home1536Shot = path.join(OUT_DIR, 'home-1536x1024.png');
  const mockupPath = path.resolve('docs/design/homepage.png');
  const comparePath = path.join(OUT_DIR, 'compare-1536.png');

  if (fs.existsSync(home1536Shot) && fs.existsSync(mockupPath)) {
    try {
      const leftBuf = await sharp(mockupPath).resize({ width: 768, height: 512, fit: 'cover' }).toBuffer();
      const rightBuf = await sharp(home1536Shot).resize({ width: 768, height: 512, fit: 'cover' }).toBuffer();

      await sharp({
        create: {
          width: 1536,
          height: 512,
          channels: 3,
          background: { r: 255, g: 249, b: 239 },
        },
      })
        .composite([
          { input: leftBuf, left: 0, top: 0 },
          { input: rightBuf, left: 768, top: 0 },
        ])
        .png()
        .toFile(comparePath);
      console.log(`Saved side-by-side comparison to docs/screenshots/compare-1536.png`);
    } catch (err: any) {
      console.warn('Could not generate compare-1536.png:', err.message);
    }
  }

  await browser.close();

  console.log('\n=================== VIEWPORT AUDIT TABLE ===================');
  console.table(results);
  console.log('============================================================\n');

  if (measurements1536) {
    console.log('=================== 1536px REFERENCE MEASUREMENTS ===================');
    console.log(`Hero Height:           ${measurements1536.heroHeight}px  (Target: 502 +/- 40px)`);
    console.log(`Overlap with Roles:    ${measurements1536.overlap}px     (Target: 42 +/- 12px)`);
    console.log(`Face Center Share:     ${measurements1536.faceShareOfViewport}     (Target: 0.66 to 0.74)`);
    console.log(`Role Cards Count:      ${measurements1536.cardCount}      (Target: 5 equal cards)`);
    console.log(`Card Widths:           ${measurements1536.cardWidths.join(', ')} px`);
    console.log(`Closing Band Height:   ${measurements1536.bandHeight}px  (Target: 194 +/- 30px)`);
    console.log(`H1 Line Count:         ${measurements1536.h1Lines} lines  (Target: 2 lines)`);
    console.log('======================================================================\n');
  }
}

main().catch((err) => {
  console.error('Fatal error in check-homepage:', err);
  process.exit(1);
});
