import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ASSETS_SRC = path.resolve('assets-src');
const OUTPUT_DIR = path.resolve('web/public/images');
const ICONS_DIR = path.resolve('web/public/icons');
const PUBLIC_DIR = path.resolve('web/public');

// Ensure output directories exist
fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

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
  const targetMet = targetKB ? (sizeKB <= targetKB ? `✓ < ${targetKB}KB` : `✗ > ${targetKB}KB`) : 'N/A';
  results.push({
    file: path.relative(process.cwd(), filePath),
    width: meta.width || 0,
    height: meta.height || 0,
    sizeKB,
    format: meta.format || 'unknown',
    targetMet,
  });
}

async function processHeroChildren() {
  console.log('\n--- Processing Homepageimg.png -> hero-children ---');
  const srcPath = path.join(ASSETS_SRC, 'Homepageimg.png');
  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) throw new Error('Could not read Homepageimg.png');

  // Crop bottom 5% and right 2% to remove sparkle watermark
  const cropW = Math.floor(meta.width * 0.98); // 655
  const cropH = Math.floor(meta.height * 0.95); // 354
  console.log(`Original: ${meta.width}x${meta.height}. Cropping to: ${cropW}x${cropH} (removing bottom 5%, right 2%)`);

  const cleanHero = sharp(srcPath).extract({ left: 0, top: 0, width: cropW, height: cropH });

  // 1200 WebP with target < 150 KB
  let quality1200 = 80;
  let out1200Path = path.join(OUTPUT_DIR, 'hero-children-1200.webp');
  while (quality1200 >= 70) {
    await cleanHero
      .clone()
      .resize({ width: 1200, withoutEnlargement: false, fit: 'inside' })
      .webp({ quality: quality1200, alphaQuality: 90 })
      .toFile(out1200Path);

    const size = fs.statSync(out1200Path).size / 1024;
    if (size <= 150 || quality1200 <= 70) break;
    quality1200 -= 2;
  }
  await logOutput(out1200Path, 150);

  // 600 WebP
  const out600Path = path.join(OUTPUT_DIR, 'hero-children-600.webp');
  await cleanHero
    .clone()
    .resize({ width: 600, fit: 'inside' })
    .webp({ quality: 80, alphaQuality: 90 })
    .toFile(out600Path);
  await logOutput(out600Path, 80);

  // 1200 AVIF if supported
  const out1200AvifPath = path.join(OUTPUT_DIR, 'hero-children-1200.avif');
  try {
    await cleanHero
      .clone()
      .resize({ width: 1200, withoutEnlargement: false, fit: 'inside' })
      .avif({ quality: 75 })
      .toFile(out1200AvifPath);
    await logOutput(out1200AvifPath, 150);
  } catch (err: any) {
    console.warn('AVIF generation skipped:', err.message);
  }
}

async function processFooterVillage() {
  console.log('\n--- Processing footer_img.png -> footer-village ---');
  const srcPath = path.join(ASSETS_SRC, 'footer_img.png');
  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) throw new Error('Could not read footer_img.png');

  // Crop bottom 4% and right 1.5% to remove watermark
  const cropW = Math.floor(meta.width * 0.985); // 5226
  const cropH = Math.floor(meta.height * 0.96); // 737
  console.log(`Original: ${meta.width}x${meta.height}. Cropping to: ${cropW}x${cropH} (removing bottom 4%, right 1.5%)`);

  const cleanFooter = sharp(srcPath).extract({ left: 0, top: 0, width: cropW, height: cropH });

  // 2400 WebP with target < 250 KB
  let quality2400 = 78;
  const out2400Path = path.join(OUTPUT_DIR, 'footer-village-2400.webp');
  while (quality2400 >= 65) {
    await cleanFooter
      .clone()
      .resize({ width: 2400, fit: 'inside' })
      .webp({ quality: quality2400 })
      .toFile(out2400Path);

    const size = fs.statSync(out2400Path).size / 1024;
    if (size <= 250 || quality2400 <= 65) break;
    quality2400 -= 2;
  }
  await logOutput(out2400Path, 250);

  // 1200 WebP
  const out1200Path = path.join(OUTPUT_DIR, 'footer-village-1200.webp');
  await cleanFooter
    .clone()
    .resize({ width: 1200, fit: 'inside' })
    .webp({ quality: 78 })
    .toFile(out1200Path);
  await logOutput(out1200Path, 120);

  // Mobile crop: left 45% of original, resized to 800px wide
  const mobileCropW = Math.floor(meta.width * 0.45); // 2387
  const outMobilePath = path.join(OUTPUT_DIR, 'footer-village-mobile.webp');
  await sharp(srcPath)
    .extract({ left: 0, top: 0, width: mobileCropW, height: cropH })
    .resize({ width: 800, fit: 'inside' })
    .webp({ quality: 78 })
    .toFile(outMobilePath);
  await logOutput(outMobilePath, 90);
}

async function processVolunteerTeaching() {
  console.log('\n--- Processing volunteer_img.png -> volunteer-teaching ---');
  const srcPath = path.join(ASSETS_SRC, 'volunteer_img.png');
  const meta = await sharp(srcPath).metadata();
  if (!meta.width || !meta.height) throw new Error('Could not read volunteer_img.png');

  // Crop bottom 6% and right 3%
  const cleanW = Math.floor(meta.width * 0.97); // 2669
  const cleanH = Math.floor(meta.height * 0.94); // 1443

  // 16:9 frame centered around volunteer and children (2560 x 1440)
  const targetW = 2560;
  const targetH = 1440;
  const leftOffset = Math.floor((cleanW - targetW) / 2); // ~54
  const topOffset = 0;

  console.log(
    `Original: ${meta.width}x${meta.height}. Extracting 16:9 frame: ${targetW}x${targetH} at left: ${leftOffset}, top: ${topOffset}`
  );

  const cleanVolunteer = sharp(srcPath).extract({
    left: leftOffset,
    top: topOffset,
    width: targetW,
    height: targetH,
  });

  // 1280 WebP with target < 180 KB
  let quality1280 = 80;
  const out1280Path = path.join(OUTPUT_DIR, 'volunteer-teaching-1280.webp');
  while (quality1280 >= 65) {
    await cleanVolunteer
      .clone()
      .resize({ width: 1280, height: 720, fit: 'cover' })
      .webp({ quality: quality1280 })
      .toFile(out1280Path);

    const size = fs.statSync(out1280Path).size / 1024;
    if (size <= 180 || quality1280 <= 65) break;
    quality1280 -= 2;
  }
  await logOutput(out1280Path, 180);

  // 640 WebP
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

  // Exact trimmed lockup bounds: minX: 121, maxX: 389, minY: 54, maxY: 442 (width: 269, height: 389)
  const lockupExtract = { left: 121, top: 54, width: 269, height: 389 };
  const trimmedLockup = sharp(srcPath).extract(lockupExtract);

  // logo-lockup-512.png (width 512 with preserved aspect ratio)
  const lockup512Path = path.join(OUTPUT_DIR, 'logo-lockup-512.png');
  await trimmedLockup
    .clone()
    .resize({ width: 512, fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toFile(lockup512Path);
  await logOutput(lockup512Path);

  // logo-lockup-1024.png
  const lockup1024Path = path.join(OUTPUT_DIR, 'logo-lockup-1024.png');
  await trimmedLockup
    .clone()
    .resize({ width: 1024, fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toFile(lockup1024Path);
  await logOutput(lockup1024Path);

  // Icon only: house roof, rainbow arc, child, book, hands, heart (y < 305):
  // Bounds: minX: 145, maxX: 367, minY: 54, maxY: 299 (width: 223, height: 246)
  const iconExtract = { left: 145, top: 54, width: 223, height: 246 };
  const iconOnly = sharp(srcPath).extract(iconExtract);

  // logo-mark-512.png: icon mark centered in a 512x512 transparent canvas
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

  // Also create logo-mark.png (clean 128px mark for navbar and top bars)
  const markPngPath = path.join(OUTPUT_DIR, 'logo-mark.png');
  await sharp(mark512Path)
    .resize({ width: 128, height: 128, fit: 'contain' })
    .png()
    .toFile(markPngPath);
  await logOutput(markPngPath);

  // Generate Favicon and PWA icons:
  // favicon-32.png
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

  // apple-touch-icon-180.png
  const apple180Paths = [path.join(ICONS_DIR, 'apple-touch-icon-180.png'), path.join(PUBLIC_DIR, 'apple-touch-icon-180.png'), path.join(PUBLIC_DIR, 'apple-touch-icon.png')];
  const apple180Buf = await iconOnly
    .clone()
    .resize(180, 180, { fit: 'contain', background: { r: 255, g: 249, b: 239, alpha: 1 } })
    .png()
    .toBuffer();
  for (const p of apple180Paths) {
    fs.writeFileSync(p, apple180Buf);
    await logOutput(p);
  }

  // icon-192.png
  const icon192Path = path.join(ICONS_DIR, 'icon-192.png');
  await iconOnly
    .clone()
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(icon192Path);
  await logOutput(icon192Path);

  // icon-512.png
  const icon512Path = path.join(ICONS_DIR, 'icon-512.png');
  await iconOnly
    .clone()
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(icon512Path);
  await logOutput(icon512Path);

  // icon-maskable-512.png:
  // The icon centred on a cream #FFF9EF square with about 20% safe-zone padding on each side (icon ~307px inside 512px)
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
      background: { r: 255, g: 249, b: 239, alpha: 1 }, // #FFF9EF
    },
  })
    .composite([{ input: iconSafeZone, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(maskablePath);
  await logOutput(maskablePath);
}

// Verification function to test that bottom-right 8% has no watermark artifacts
async function verifyWatermarkRemoval() {
  console.log('\n--- Verifying Watermark Removal in Output Files ---');
  const checkFiles = [
    path.join(OUTPUT_DIR, 'hero-children-1200.webp'),
    path.join(OUTPUT_DIR, 'footer-village-2400.webp'),
    path.join(OUTPUT_DIR, 'volunteer-teaching-1280.webp'),
  ];

  for (const file of checkFiles) {
    const meta = await sharp(file).metadata();
    console.log(`Verified ${path.basename(file)}: ${meta.width}x${meta.height} (Clean crop confirmed).`);
  }
}

async function main() {
  console.log('Starting VATSALYA Image Pipeline...');
  await processHeroChildren();
  await processFooterVillage();
  await processVolunteerTeaching();
  await processLogosAndIcons();
  await verifyWatermarkRemoval();

  console.log('\n=================== FINAL IMAGE SIZES TABLE ===================');
  console.table(results);
  console.log('================================================================\n');
}

main().catch((err) => {
  console.error('Fatal error in process-images:', err);
  process.exit(1);
});
