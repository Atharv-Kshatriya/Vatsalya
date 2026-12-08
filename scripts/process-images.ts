import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ASSETS_SRC = path.resolve('assets-src');
const OUTPUT_DIR = path.resolve('web/public/images');
const HERO_DIR = path.resolve('web/public/images/hero');
const FOOTER_DIR = path.resolve('web/public/images/footer');
const ICONS_DIR = path.resolve('web/public/icons');
const PUBLIC_DIR = path.resolve('web/public');
const WATERMARK_CHECK_DIR = path.resolve('docs/screenshots/watermark-check');

// Ensure directories exist
fs.mkdirSync(HERO_DIR, { recursive: true });
fs.mkdirSync(FOOTER_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });
fs.mkdirSync(WATERMARK_CHECK_DIR, { recursive: true });

interface ProcessResult {
  file: string;
  width: number;
  height: number;
  sizeKB: number;
  format: string;
  targetMet: string;
}

const results: ProcessResult[] = [];

async function logOutput(filePath: string, targetKB?: number) {
  const stats = fs.statSync(filePath);
  const meta = await sharp(filePath).metadata();
  const sizeKB = Number((stats.size / 1024).toFixed(1));
  const targetMet = targetKB ? (sizeKB <= targetKB ? `✓ <= ${targetKB}KB` : `✗ > ${targetKB}KB`) : 'N/A';
  results.push({
    file: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
    width: meta.width || 0,
    height: meta.height || 0,
    sizeKB,
    format: meta.format || 'unknown',
    targetMet,
  });
}

// Save zoomed corner of bottom-right 15% to verify absence of watermarks
async function saveCornerCheck(imagePath: string, label: string) {
  const meta = await sharp(imagePath).metadata();
  if (!meta.width || !meta.height) return;
  const cornerW = Math.max(10, Math.floor(meta.width * 0.15));
  const cornerH = Math.max(10, Math.floor(meta.height * 0.15));
  const left = meta.width - cornerW;
  const top = meta.height - cornerH;

  const cornerFile = path.join(WATERMARK_CHECK_DIR, `${label}-corner.png`);
  await sharp(imagePath)
    .extract({ left, top, width: cornerW, height: cornerH })
    .resize({ width: 300, fit: 'inside', kernel: 'nearest' })
    .png()
    .toFile(cornerFile);
}

async function processHero() {
  console.log('\n--- Processing Joyful Schoolchildren in Rural India.png -> hero-wide and hero-mobile ---');
  let srcPath = path.resolve('Joyful Schoolchildren in Rural India.png');
  if (!fs.existsSync(srcPath)) {
    srcPath = path.join(ASSETS_SRC, 'Joyful Schoolchildren in Rural India.png');
  }
  if (!fs.existsSync(srcPath)) {
    srcPath = path.join(ASSETS_SRC, 'hero-main.png');
  }

  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) throw new Error('Could not read hero image: ' + srcPath);
  console.log(`Using source image: ${path.basename(srcPath)} (${meta.width}x${meta.height}, alpha: ${meta.hasAlpha})`);

  // Target wide aspect ratio matching desktop CSS: 2854 / 1295 ≈ 2.20386
  const targetRatio = 2854 / 1295;
  let cropAW = meta.width;
  let cropAH = Math.round(cropAW / targetRatio);
  if (cropAH > meta.height) {
    cropAH = meta.height;
    cropAW = Math.round(cropAH * targetRatio);
  }
  const cropALeft = Math.round((meta.width - cropAW) / 2);
  const cropATop = 0; // Keep top so flying birds and children's heads are preserved

  console.log(`CROP A "wide": ${cropAW}x${cropAH} starting at (${cropALeft}, ${cropATop})`);
  const extractedA = await sharp(srcPath)
    .extract({ left: cropALeft, top: cropATop, width: cropAW, height: cropAH })
    .png()
    .toBuffer();

  // Create subtle warm sky gradient matching the landing page background (#FFF9EF -> #FFF6E8 -> #FFF3DE)
  const svgSkyA = Buffer.from(`
    <svg width="${cropAW}" height="${cropAH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF9EF" />
          <stop offset="65%" stop-color="#FFF6E8" />
          <stop offset="100%" stop-color="#FFF3DE" />
        </linearGradient>
      </defs>
      <rect width="${cropAW}" height="${cropAH}" fill="url(#skyA)" />
    </svg>
  `);
  const bgA = await sharp(svgSkyA).png().toBuffer();
  const cropABuf = await sharp(bgA)
    .composite([{ input: extractedA }])
    .png()
    .toBuffer();

  // Wide sizes and budgets: 960w <= 70 KB, 1440w <= 120 KB, 1920w <= 180 KB, 2560w <= 280 KB
  const wideSizes: { w: number; budgetAvif: number }[] = [
    { w: 960, budgetAvif: 70 },
    { w: 1440, budgetAvif: 120 },
    { w: 1920, budgetAvif: 180 },
    { w: 2560, budgetAvif: 280 },
  ];

  for (const { w, budgetAvif } of wideSizes) {
    const h = Math.round((w * cropAH) / cropAW);

    // AVIF
    let qAvif = 50;
    const avifPath = path.join(HERO_DIR, `hero-wide-${w}.avif`);
    while (qAvif >= 30) {
      await sharp(cropABuf)
        .resize(w, h)
        .avif({ quality: qAvif, effort: 5 })
        .toFile(avifPath);
      const sizeKB = fs.statSync(avifPath).size / 1024;
      if (sizeKB <= budgetAvif || qAvif <= 30) break;
      qAvif -= 4;
    }
    await logOutput(avifPath, budgetAvif);

    // WebP budget: <= 1.4x AVIF budget
    const budgetWebp = Math.round(budgetAvif * 1.4);
    let qWebp = 72;
    const webpPath = path.join(HERO_DIR, `hero-wide-${w}.webp`);
    while (qWebp >= 50) {
      await sharp(cropABuf)
        .resize(w, h)
        .webp({ quality: qWebp, effort: 5 })
        .toFile(webpPath);
      const sizeKB = fs.statSync(webpPath).size / 1024;
      if (sizeKB <= budgetWebp || qWebp <= 50) break;
      qWebp -= 4;
    }
    await logOutput(webpPath, budgetWebp);
  }

  // Progressive JPEG: hero-wide-1440.jpg
  const jpg1440Path = path.join(HERO_DIR, 'hero-wide-1440.jpg');
  const h1440 = Math.round((1440 * cropAH) / cropAW);
  await sharp(cropABuf)
    .resize(1440, h1440)
    .jpeg({ quality: 78, progressive: true })
    .toFile(jpg1440Path);
  await logOutput(jpg1440Path, 200);

  // CROP B "mobile" (under 768px): 3:2 ratio centered horizontally
  const cropBH = cropAH;
  const cropBW = Math.min(cropAW, Math.round(cropBH * 1.5));
  const cropBLeft = Math.round((cropAW - cropBW) / 2);
  const cropBTop = 0;

  console.log(`CROP B "mobile": ${cropBW}x${cropBH} starting at (${cropBLeft}, ${cropBTop})`);
  const extractedB = await sharp(srcPath)
    .extract({ left: cropBLeft, top: cropBTop, width: cropBW, height: cropBH })
    .png()
    .toBuffer();

  const svgSkyB = Buffer.from(`
    <svg width="${cropBW}" height="${cropBH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF9EF" />
          <stop offset="65%" stop-color="#FFF6E8" />
          <stop offset="100%" stop-color="#FFF3DE" />
        </linearGradient>
      </defs>
      <rect width="${cropBW}" height="${cropBH}" fill="url(#skyB)" />
    </svg>
  `);
  const bgB = await sharp(svgSkyB).png().toBuffer();
  const cropBBuf = await sharp(bgB)
    .composite([{ input: extractedB }])
    .png()
    .toBuffer();

  // Mobile sizes and budgets: 480w <= 35 KB, 800w <= 60 KB, 1200w <= 100 KB
  const mobileSizes: { w: number; budgetAvif: number }[] = [
    { w: 480, budgetAvif: 35 },
    { w: 800, budgetAvif: 60 },
    { w: 1200, budgetAvif: 100 },
  ];

  for (const { w, budgetAvif } of mobileSizes) {
    const h = Math.round((w * cropBH) / cropBW);

    // AVIF
    let qAvif = 50;
    const avifPath = path.join(HERO_DIR, `hero-mobile-${w}.avif`);
    while (qAvif >= 30) {
      await sharp(cropBBuf)
        .resize(w, h)
        .avif({ quality: qAvif, effort: 5 })
        .toFile(avifPath);
      const sizeKB = fs.statSync(avifPath).size / 1024;
      if (sizeKB <= budgetAvif || qAvif <= 30) break;
      qAvif -= 4;
    }
    await logOutput(avifPath, budgetAvif);

    // WebP
    const budgetWebp = Math.round(budgetAvif * 1.4);
    let qWebp = 72;
    const webpPath = path.join(HERO_DIR, `hero-mobile-${w}.webp`);
    while (qWebp >= 50) {
      await sharp(cropBBuf)
        .resize(w, h)
        .webp({ quality: qWebp, effort: 5 })
        .toFile(webpPath);
      const sizeKB = fs.statSync(webpPath).size / 1024;
      if (sizeKB <= budgetWebp || qWebp <= 50) break;
      qWebp -= 4;
    }
    await logOutput(webpPath, budgetWebp);
  }

  // hero-lqip: 24px-wide blurred base64 for figure background (flatten with #FFF9EF)
  const lqipBuffer = await sharp(cropABuf)
    .resize(24, Math.round((24 * cropAH) / cropAW))
    .flatten({ background: '#FFF9EF' })
    .blur(1.5)
    .jpeg({ quality: 40 })
    .toBuffer();
  const heroLqipBase64 = `data:image/jpeg;base64,${lqipBuffer.toString('base64')}`;

  // Write hero-lqip.ts so frontend can use it directly
  const lqipTsPath = path.resolve('web/src/assets/hero-lqip.ts');
  fs.mkdirSync(path.dirname(lqipTsPath), { recursive: true });
  fs.writeFileSync(
    lqipTsPath,
    `// Generated by scripts/process-images.ts\nexport const HERO_LQIP = '${heroLqipBase64}';\n`
  );
  console.log(`Saved hero LQIP (${heroLqipBase64.length} chars) to web/src/assets/hero-lqip.ts`);

  // og-image.jpg 1200x630 (centre crop of A, flattened with #FFF9EF)
  const ogCropW = Math.min(cropAW, Math.round((cropAH * 1200) / 630));
  const ogLeft = Math.round((cropAW - ogCropW) / 2);
  const ogPath1 = path.join(HERO_DIR, 'og-image.jpg');
  const ogPath2 = path.join(PUBLIC_DIR, 'og-image.jpg');

  const ogBuf = await sharp(srcPath)
    .extract({ left: ogLeft, top: 0, width: ogCropW, height: cropAH })
    .resize(1200, 630)
    .flatten({ background: '#FFF9EF' })
    .jpeg({ quality: 80, progressive: true })
    .toBuffer();

  fs.writeFileSync(ogPath1, ogBuf);
  fs.writeFileSync(ogPath2, ogBuf);
  await logOutput(ogPath1, 150);
  await logOutput(ogPath2, 150);

  // Scan bottom-right 15% of outputs for watermark check
  await saveCornerCheck(path.join(HERO_DIR, 'hero-wide-1440.webp'), 'hero-wide-1440');
  await saveCornerCheck(path.join(HERO_DIR, 'hero-mobile-800.webp'), 'hero-mobile-800');
}


async function processFooterBand() {
  console.log('\n--- Processing footer_img.png -> footer-village ---');
  const srcPath = path.join(ASSETS_SRC, 'footer_img.png');
  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) throw new Error('Could not read footer_img.png');

  // Crop away Gemini logo star at bottom-right (star is at x ~ 5180, so crop to x <= 5040, height <= 720)
  const cropW = Math.min(5040, Math.floor(meta.width * 0.95));
  const cropH = Math.min(720, Math.floor(meta.height * 0.94));
  console.log(`Original: ${meta.width}x${meta.height}. Cropping to: ${cropW}x${cropH} (aspect ${(cropW / cropH).toFixed(2)}:1)`);

  const cleanFooter = sharp(srcPath).extract({ left: 0, top: 0, width: cropW, height: cropH });

  // Export 2400 / 1600 / 1000 as .avif and .webp
  const sizes: { w: number; budgetWebp: number }[] = [
    { w: 2400, budgetWebp: 250 },
    { w: 1600, budgetWebp: 160 },
    { w: 1000, budgetWebp: 100 },
  ];

  for (const { w, budgetWebp } of sizes) {
    const h = Math.round((w * cropH) / cropW);

    // AVIF
    const avifPath = path.join(FOOTER_DIR, `footer-village-${w}.avif`);
    await cleanFooter
      .clone()
      .resize(w, h)
      .avif({ quality: 50, effort: 5 })
      .toFile(avifPath);
    await logOutput(avifPath, budgetWebp);

    // WebP
    let qWebp = 75;
    const webpPath = path.join(FOOTER_DIR, `footer-village-${w}.webp`);
    while (qWebp >= 55) {
      await cleanFooter
        .clone()
        .resize(w, h)
        .webp({ quality: qWebp })
        .toFile(webpPath);
      const sizeKB = fs.statSync(webpPath).size / 1024;
      if (sizeKB <= budgetWebp || qWebp <= 55) break;
      qWebp -= 4;
    }
    await logOutput(webpPath, budgetWebp);

    // Also place in OUTPUT_DIR for backwards compatibility if needed
    fs.copyFileSync(webpPath, path.join(OUTPUT_DIR, `footer-village-${w}.webp`));
  }

  await saveCornerCheck(path.join(FOOTER_DIR, 'footer-village-2400.webp'), 'footer-village-2400');
}

async function processVolunteerTeaching() {
  console.log('\n--- Processing volunteer_img.png -> volunteer-teaching ---');
  const srcPath = path.join(ASSETS_SRC, 'volunteer_img.png');
  if (!fs.existsSync(srcPath)) return;
  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) return;

  const cleanW = Math.floor(meta.width * 0.97);
  const cleanH = Math.floor(meta.height * 0.94);
  const targetW = 2560;
  const targetH = 1440;
  const leftOffset = Math.max(0, Math.floor((cleanW - targetW) / 2));
  const topOffset = 0;

  const cleanVolunteer = sharp(srcPath).extract({
    left: leftOffset,
    top: topOffset,
    width: Math.min(targetW, cleanW),
    height: Math.min(targetH, cleanH),
  });

  const out1280Path = path.join(OUTPUT_DIR, 'volunteer-teaching-1280.webp');
  await cleanVolunteer
    .clone()
    .resize({ width: 1280, height: 720, fit: 'cover' })
    .webp({ quality: 78 })
    .toFile(out1280Path);
  await logOutput(out1280Path, 180);

  const out640Path = path.join(OUTPUT_DIR, 'volunteer-teaching-640.webp');
  await cleanVolunteer
    .clone()
    .resize({ width: 640, height: 360, fit: 'cover' })
    .webp({ quality: 80 })
    .toFile(out640Path);
  await logOutput(out640Path, 90);
}

async function processLogosAndIcons() {
  console.log('\n--- Processing Vatsalya_logo.png -> logos and icons ---');
  const srcPath = path.join(ASSETS_SRC, 'Vatsalya_logo.png');
  if (!fs.existsSync(srcPath)) return;

  const lockupExtract = { left: 121, top: 54, width: 269, height: 389 };
  const trimmedLockup = sharp(srcPath).extract(lockupExtract);

  const lockup512Path = path.join(OUTPUT_DIR, 'logo-lockup-512.png');
  await trimmedLockup
    .clone()
    .resize({ width: 512, fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toFile(lockup512Path);
  await logOutput(lockup512Path);

  const iconExtract = { left: 145, top: 54, width: 223, height: 246 };
  const iconOnly = sharp(srcPath).extract(iconExtract);

  const mark512Path = path.join(OUTPUT_DIR, 'logo-mark-512.png');
  const iconResizedFor512 = await iconOnly
    .clone()
    .resize({ width: 440, height: 480, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: iconResizedFor512, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(mark512Path);
  await logOutput(mark512Path);

  const markPngPath = path.join(OUTPUT_DIR, 'logo-mark.png');
  await sharp(mark512Path)
    .resize({ width: 128, height: 128, fit: 'contain' })
    .png()
    .toFile(markPngPath);
  await logOutput(markPngPath);

  const fav32Paths = [path.join(ICONS_DIR, 'favicon-32.png'), path.join(PUBLIC_DIR, 'favicon-32.png')];
  const fav32Buf = await iconOnly
    .clone()
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  for (const p of fav32Paths) {
    fs.writeFileSync(p, fav32Buf);
    await logOutput(p);
  }

  const apple180Paths = [
    path.join(ICONS_DIR, 'apple-touch-icon-180.png'),
    path.join(PUBLIC_DIR, 'apple-touch-icon-180.png'),
    path.join(PUBLIC_DIR, 'apple-touch-icon.png'),
  ];
  const apple180Buf = await iconOnly
    .clone()
    .resize(180, 180, { fit: 'contain', background: { r: 255, g: 249, b: 239, alpha: 1 } })
    .png()
    .toBuffer();
  for (const p of apple180Paths) {
    fs.writeFileSync(p, apple180Buf);
    await logOutput(p);
  }

  const icon192Path = path.join(ICONS_DIR, 'icon-192.png');
  await iconOnly
    .clone()
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(icon192Path);
  await logOutput(icon192Path);

  const icon512Path = path.join(ICONS_DIR, 'icon-512.png');
  await iconOnly
    .clone()
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(icon512Path);
  await logOutput(icon512Path);

  const maskablePath = path.join(ICONS_DIR, 'icon-maskable-512.png');
  const iconSafeZone = await iconOnly
    .clone()
    .resize(300, 300, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 255, g: 249, b: 239, alpha: 1 },
    },
  })
    .composite([{ input: iconSafeZone, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(maskablePath);
  await logOutput(maskablePath);
}

async function main() {
  console.log('Starting VATSALYA Rebuilt Image Pipeline...');
  await processHero();
  await processFooterBand();
  await processVolunteerTeaching();
  await processLogosAndIcons();

  console.log('\n=================== FINAL IMAGE SIZES TABLE ===================');
  console.table(results);
  console.log('================================================================\n');
}

main().catch((err) => {
  console.error('Fatal error in process-images:', err);
  process.exit(1);
});
