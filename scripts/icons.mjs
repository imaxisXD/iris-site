// The tab, home-screen, and in-page app icons, from Iris's own app icon (assets/AppIcon.icns in $IRIS).
// scripts/assets.mjs runs this; run it alone with `node scripts/icons.mjs`.
//
// A macOS icon has 100 px of empty margin around its rounded square (out of 1024), so at tab size
// the flower would be a speck. Every icon here is cropped to the opaque squircle bounding box first,
// with zero-alpha RGB cleared beforehand so Lanczos downscaling never draws grey fringes round the
// corners. The iOS home-screen icon is composited over a split sky-top / paper-bottom backing so
// iOS's own squircle mask reveals seamless full-bleed sky and cotton paper with no corner triangles.
//
//   app-icon.png          256 px, transparent squircle (for anyone linking to it)
//   app/iris-icon.webp    192 px, the same, as the landing page's Install steps show it
//   favicon.png           96 px, transparent squircle (Google wants a multiple of 48)
//   favicon.ico           16, 32 and 48 px, for browsers and crawlers that only ask for /favicon.ico
//   apple-touch-icon.png  180 px, square and opaque for iOS home screens
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const iris = path.resolve(process.env.IRIS ?? path.join(root, '../grammly-alt'));
const out = (f) => path.join(root, 'public', f);

const tmp = mkdtempSync(path.join(tmpdir(), 'iris-icons-'));
const full = path.join(tmp, 'icon.png');
execFileSync('sips', ['-s', 'format', 'png', path.join(iris, 'assets/AppIcon.icns'), '--out', full], { stdio: 'ignore' });

const { data, info } = await sharp(full).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
rmSync(tmp, { recursive: true, force: true });

// Zero transparent pixels' RGB (alpha hygiene) and measure exact opaque alpha bounding box.
let minX = info.width;
let minY = info.height;
let maxX = 0;
let maxY = 0;
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4;
    const a = data[i + 3];
    if (a === 0) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
    } else if (a > 2) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
}

const boxW = maxX - minX + 1;
const boxH = maxY - minY + 1;
const square = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left: minX, top: minY, width: boxW, height: boxH })
  .png()
  .toBuffer();

const size = (px) => sharp(square).resize(px, px, { kernel: 'lanczos3' });

// Retina transparent squircle for in-page Finder/dialog illustrations, plus tab favicons.
await size(256).png({ compressionLevel: 9 }).toFile(out('app-icon.png'));
// What the landing page itself shows (at 40–58 CSS px): 192 px covers a 3x phone, as WebP it's
// ~11 KB against the PNG's ~140 KB, and /app/ is served straight from Cloudflare's asset cache
// (wrangler.jsonc) with a cache life (public/_headers).
await size(192).webp({ quality: 90, alphaQuality: 90, effort: 6 }).toFile(out('app/iris-icon.webp'));
await size(96).png({ compressionLevel: 9 }).toFile(out('favicon.png'));

// Split sky-top / paper-bottom opaque backing for iOS apple-touch-icon (180x180).
// Matches the icon's sky (#88B0DA) above the tear (~56% down) and cotton paper (#E5DFD6) below.
const touchPx = 180;
const splitY = Math.round(touchPx * 0.56);
const backing = Buffer.alloc(touchPx * touchPx * 4);
for (let y = 0; y < touchPx; y++) {
  const [r, g, b] = y < splitY ? [0x88, 0xb0, 0xda] : [0xe5, 0xdf, 0xd6];
  for (let x = 0; x < touchPx; x++) {
    const i = (y * touchPx + x) * 4;
    backing[i] = r;
    backing[i + 1] = g;
    backing[i + 2] = b;
    backing[i + 3] = 255;
  }
}
const touchFg = await size(touchPx).png().toBuffer();
await sharp(backing, { raw: { width: touchPx, height: touchPx, channels: 4 } })
  .composite([{ input: touchFg }])
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(out('apple-touch-icon.png'));

// An .ico that holds PNGs: a 6-byte header, a 16-byte entry per size, then the images.
const pngs = await Promise.all([16, 32, 48].map(async (px) => [px, await size(px).png().toBuffer()]));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach(([px, png], i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(px % 256, e);
  header.writeUInt8(px % 256, e + 1);
  header.writeUInt16LE(1, e + 4); // colour planes
  header.writeUInt16LE(32, e + 6); // bits per pixel
  header.writeUInt32LE(png.length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += png.length;
});
writeFileSync(out('favicon.ico'), Buffer.concat([header, ...pngs.map(([, png]) => png)]));

console.log('icons done: app-icon.png, app/iris-icon.webp, favicon.png, favicon.ico, apple-touch-icon.png');
