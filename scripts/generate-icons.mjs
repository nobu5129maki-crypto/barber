/**
 * アイコン元画像から Expo / Web 用 PNG を一括生成
 * 実行: node scripts/generate-icons.mjs [ソース画像パス]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const defaultSource = path.join(root, 'assets', 'barber-app-icon-source.png');
const sourceArg = process.argv[2];
let source = sourceArg ? path.resolve(sourceArg) : defaultSource;

if (!fs.existsSync(source)) {
  const jpgFallback = path.join(root, 'assets', 'barber-app-icon-source.jpg');
  if (fs.existsSync(jpgFallback)) source = jpgFallback;
}

if (!fs.existsSync(source)) {
  console.error('ソース画像が見つかりません:', source);
  process.exit(1);
}

const assetsImages = path.join(root, 'assets', 'images');
const wwwIcons = path.join(root, 'www', 'icons');
fs.mkdirSync(assetsImages, { recursive: true });
fs.mkdirSync(wwwIcons, { recursive: true });

const BG = '#2D5F4F';
const SPLASH_BG = '#F4F1EC';

async function writePng(buffer, outPath, size) {
  await sharp(buffer)
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
  console.log('wrote', outPath);
}

const base = await sharp(source).ensureAlpha().toBuffer();

await writePng(base, path.join(assetsImages, 'icon.png'), 1024);
await writePng(base, path.join(assetsImages, 'android-icon-foreground.png'), 1024);

const bgBuffer = await sharp({
  create: { width: 1024, height: 1024, channels: 4, background: BG },
})
  .png()
  .toBuffer();
await fs.promises.writeFile(path.join(assetsImages, 'android-icon-background.png'), bgBuffer);
console.log('wrote', path.join(assetsImages, 'android-icon-background.png'));

const mono = await sharp(base).grayscale().normalize().png().toBuffer();
await writePng(mono, path.join(assetsImages, 'android-icon-monochrome.png'), 1024);
await writePng(base, path.join(assetsImages, 'splash-icon.png'), 512);
await writePng(base, path.join(assetsImages, 'favicon.png'), 48);

for (const size of [180, 192, 512]) {
  await writePng(base, path.join(wwwIcons, `icon-${size}.png`), size);
}

const splashPad = await sharp({
  create: { width: 1024, height: 1024, channels: 4, background: SPLASH_BG },
})
  .composite([
    {
      input: await sharp(base).resize(420, 420, { fit: 'contain' }).toBuffer(),
      gravity: 'centre',
    },
  ])
  .png()
  .toBuffer();
await fs.promises.writeFile(path.join(wwwIcons, 'splash-preview.png'), splashPad);
console.log('wrote', path.join(wwwIcons, 'splash-preview.png'));

console.log('Done.');