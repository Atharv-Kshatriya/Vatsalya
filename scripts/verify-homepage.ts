import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

const TARGET_URL = process.env.TEST_URL || 'https://vatsalya-lite.vercel.app';
const OUT_DIR = path.resolve('docs/screenshots');

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  console.log(`Starting homepage verification against ${TARGET_URL}...`);
  const browser = await chromium.launch({ headless: true });

  const metrics: any = {};

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });

    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 }).catch(async () => {
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
    });

    // Ensure at scrollY = 0
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);

    // Save screenshots: above-the-fold & full page
    const atfPath = path.join(OUT_DIR, `homepage-${vp.width}px-atf.png`);
    const fullPath = path.join(OUT_DIR, `homepage-${vp.width}.png`);
    await page.screenshot({ path: atfPath, fullPage: false });
    await page.screenshot({ path: fullPath, fullPage: true });

    // Check horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);

    // Measure element metrics at 1440 & 1280
    if (vp.width === 1440 || vp.width === 1280) {
      const pageMetrics = await page.evaluate(() => {
        const headerNav = document.querySelector('header nav');
        const heroSection = document.querySelector('section[aria-label="Introduction"]');
        const heroContainer = heroSection?.querySelector('.max-w-\\[1280px\\]');
        const heroImg = heroSection?.querySelector('img[src*="hero-children"]');
        const roleSection = document.querySelector('#role-cards');
        const roleContainer = roleSection?.querySelector('.bg-surface');
        const closingBand = document.querySelector('section[aria-label="Closing message"]');
        const footer = document.querySelector('footer');
        const footerContainer = footer?.querySelector('.max-w-\\[1280px\\]');

        const heroRect = heroSection?.getBoundingClientRect();
        const heroImgRect = heroImg?.getBoundingClientRect();
        const roleRect = roleSection?.getBoundingClientRect();
        const roleContainerRect = roleContainer?.getBoundingClientRect();
        const closingRect = closingBand?.getBoundingClientRect();
        const headerNavRect = headerNav?.getBoundingClientRect();
        const heroContainerRect = heroContainer?.getBoundingClientRect();
        const footerContainerRect = footerContainer?.getBoundingClientRect();

        // Calculate overlap: hero bottom vs role container top
        const overlap = heroRect && roleContainerRect ? Math.round(heroRect.bottom - roleContainerRect.top) : 0;
        // Gap between role container and closing band
        const gap = roleContainerRect && closingRect ? Math.round(closingRect.top - roleContainerRect.bottom) : 0;

        return {
          heroImgRenderedWidth: heroImgRect ? Math.round(heroImgRect.width) : 0,
          overlap,
          gap,
          leftEdges: {
            headerNav: headerNavRect ? Math.round(headerNavRect.left) : 0,
            heroContent: heroContainerRect ? Math.round(heroContainerRect.left) : 0,
            roleContainer: roleContainerRect ? Math.round(roleContainerRect.left) : 0,
            footerContent: footerContainerRect ? Math.round(footerContainerRect.left) : 0,
          },
        };
      });
      metrics[vp.width] = pageMetrics;
    }

    if (vp.width === 390) {
      const mobileMetrics = await page.evaluate(() => {
        const roleCardsList = document.querySelector('#role-cards ul');
        const cards = document.querySelectorAll('#role-cards li');
        const strip = document.querySelector('aside[aria-label="Child safety emergency hotline"]');
        const stripRect = strip?.getBoundingClientRect();

        return {
          cardsCount: cards.length,
          cardsDisplay: window.getComputedStyle(roleCardsList!).display,
          stripHeight: stripRect ? Math.round(stripRect.height) : 0,
        };
      });
      metrics[390] = mobileMetrics;
    }

    console.log(`Verified ${vp.width}px: scrollWidth=${scrollWidth}, hasHorizontalScroll=${hasHorizontalScroll}`);
    await page.close();
  }

  // Inspect font sizes and banned strings on 1440px
  const testPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await testPage.goto(TARGET_URL, { waitUntil: 'networkidle' });

  const fontCheck = await testPage.evaluate(() => {
    const textNodes: { tag: string; text: string; fontSize: number; className: string }[] = [];
    const elements = document.querySelectorAll('body *');

    elements.forEach((el) => {
      // Check direct text
      const style = window.getComputedStyle(el);
      const fontSize = parseFloat(style.fontSize);
      const text = el.textContent?.trim() || '';

      // Ignore scripts/styles/SVGs
      if (['SCRIPT', 'STYLE', 'SVG', 'PATH'].includes(el.tagName)) return;
      if (!text) return;

      // Only check leaf or near-leaf elements with visible text
      if (el.children.length === 0 || (el.children.length === 1 && el.children[0].tagName === 'SPAN')) {
        if (fontSize < 13.9 && style.display !== 'none' && style.visibility !== 'hidden') {
          textNodes.push({
            tag: el.tagName,
            text: text.slice(0, 30),
            fontSize,
            className: el.className,
          });
        }
      }
    });

    const bodyText = document.body.innerText;
    const banned = [
      'Active Hub',
      'Core Loop',
      'Verified Community Safety',
      '100% Offline-First',
      'Police:',
    ];
    const bannedFound = banned.filter((b) => bodyText.includes(b));

    return {
      sub14pxCount: textNodes.length,
      sub14pxSamples: textNodes.slice(0, 5),
      bannedFound,
    };
  });

  await testPage.close();
  await browser.close();

  console.log('\n--- VERIFICATION METRICS ---');
  console.log(JSON.stringify(metrics, null, 2));
  console.log('\n--- FONT & TEXT AUDIT ---');
  console.log(JSON.stringify(fontCheck, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
