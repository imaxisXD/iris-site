// Prints Iris's "True Iris Riso Print" footer (v3.5): 100% native procedural risograph print engine
// matching the Iris desktop app (`grammly-alt/gpui/src/riso.rs`, `pages/about.rs`, `setup_sky.rs`)
// and the site's own riso printers (`scripts/clouds.mjs`, `scripts/fable-flower.mjs`, `scripts/sprites.mjs`).
//
// Zero AI smoothness, zero gradients, zero resampling:
//   - Printed at exact 1 dot per CSS px (`image-rendering: pixelated`), one bucket per viewport width
//   - Every ink surface passes through Iris's `screen_on` (3px printing grid + dry-drum paper specks)
//   - Saddle filler ridge rises >= 14px above card bottom (zero exposed card edge or shadow in saddle)
//   - Sculpted twin dunes with bowed organic knife ridges (>= 22px bow toward light), unified saddle
//     cast + core shadow (zero sawtooth notch), lower-30% Bayer dissolve & continuous outer flanks
//   - Meadow boundary pen drawn ONLY right of path, crossing the Iris stem >= 24px below petals
//   - Bottom-left lens leaves removed (clean room for giant animated `IRIS` wordmark); right leaf kept
//   - Dedicated front-grass tuft plates (`footer-v3-<id>-<state>-tuft.webp`) plant `IRIS` in grass
//   - Native fixed-tier riso butterflies (monarch / rose / white × open/closed × day/night)
//   - Emits `src/footerScene.ts` & `src/footerBuckets.css` with exact px geometry (`--iris-path`,
//     `--iris-cap`, `--ring-max`, tuft height, summits & fireflies).
//
//   node scripts/footer-art.mjs
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const OUT = path.join(root, 'public/art');
const DIAG = '/tmp/iris-footer-v3';
mkdirSync(OUT, { recursive: true });
mkdirSync(DIAG, { recursive: true });

// ── Exact Iris Inks (from art.mjs, meadow_kit.rs, about.rs, clouds.mjs, fable-flower.mjs) ──
const DAY = {
  sky: [120, 162, 220],
  skyBeam: [192, 214, 244],
  skyGhost: [150, 184, 230], // RINGS.ink
  hazeHill: [114, 185, 137], // #72B989 — saddle ridge (one step lighter than paleGreen!)
  farRange: [116, 177, 166],
  paleGreen: [86, 172, 116], // #56AC74
  plateGreen: [48, 146, 88], // #309258
  deepGreen: [28, 104, 60], // #1C683C
  leafDark: [22, 70, 46],
  leafMid: [40, 112, 70],
  espresso: [42, 26, 22],
  penDark: [38, 24, 22],
  tan: [196, 157, 122],
  crema: [226, 200, 185],
  soilDeep: [100, 56, 46],
  pink: [240, 134, 176],
  platePink: [236, 110, 176],
  blush: [250, 196, 218],
  hot: [233, 107, 192],
  magenta: [208, 64, 150],
  raspberry: [142, 36, 83],
  lilac: [200, 160, 226],
  roseLeaf: [170, 102, 124],
  orange: [255, 116, 60],
  sunflower: [255, 190, 40],
  paper: [255, 252, 249],
  cloudRamp: [
    [132, 150, 222],
    [204, 222, 244],
    [255, 252, 249],
  ],
};

const mixRgb = (a, b, t) => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

const NIGHT_SKY = [38, 44, 96];
const NIGHT_PAPER = [70, 78, 130];
const NIGHT = {
  sky: NIGHT_SKY,
  skyBeam: [56, 64, 118],
  hazeHill: [64, 110, 106], // One step lighter than moonlit paleGreen (52, 98, 92)
  farRange: [36, 52, 86],
  paleGreen: [52, 98, 92],
  plateGreen: [30, 72, 64],
  deepGreen: [22, 52, 48],
  leafDark: [18, 40, 44],
  leafMid: [26, 62, 58],
  espresso: [24, 18, 34],
  penDark: [24, 18, 34],
  tan: [64, 62, 82],
  crema: [84, 84, 112],
  soilDeep: [44, 38, 56],
  pink: mixRgb(DAY.pink, NIGHT_SKY, 0.35), // (169, 103, 148)
  platePink: mixRgb(DAY.platePink, NIGHT_SKY, 0.35), // (167, 87, 148)
  blush: mixRgb(DAY.blush, NIGHT_SKY, 0.42),
  hot: mixRgb(DAY.hot, NIGHT_SKY, 0.35),
  magenta: mixRgb(DAY.magenta, NIGHT_SKY, 0.35),
  raspberry: mixRgb(DAY.raspberry, NIGHT_SKY, 0.35),
  lilac: mixRgb(DAY.lilac, NIGHT_SKY, 0.4),
  roseLeaf: mixRgb(DAY.roseLeaf, NIGHT_SKY, 0.45),
  orange: mixRgb(DAY.orange, NIGHT_SKY, 0.5),
  sunflower: [255, 190, 40],
  paper: NIGHT_PAPER,
  brightPaper: [255, 252, 249],
  cloudRamp: [
    [46, 54, 110],
    [58, 66, 124],
    [78, 86, 142],
  ],
};

// ── Buckets: 1 dot per CSS px, compact meadow with sculpted rolling hills so card shines & sticky pull fits laptops ──
const BUCKETS = [
  { id: 'm390', mode: 'mobile', tier: 'mobile', maxW: 390, w: 390, h: 348, overlap: 52, tuftH: 26, tuftBand: 16, irisCap: 106 },
  { id: 'm430', mode: 'mobile', tier: 'mobile', maxW: 430, w: 430, h: 364, overlap: 54, tuftH: 26, tuftBand: 16, irisCap: 116 },
  { id: 'm760', mode: 'mobile', tier: 'tablet', maxW: 760, w: 760, h: 400, overlap: 60, tuftH: 32, tuftBand: 20, irisCap: 148 },
  { id: 'd1024', mode: 'desktop', tier: 'tablet', maxW: 1024, w: 1024, h: 432, overlap: 68, tuftH: 34, tuftBand: 22, irisCap: 184 },
  { id: 'd1280', mode: 'desktop', tier: 'desktop', maxW: 1280, w: 1280, h: 462, overlap: 74, tuftH: 40, tuftBand: 26, irisCap: 204 },
  { id: 'd1440', mode: 'desktop', tier: 'desktop', maxW: 1440, w: 1440, h: 486, overlap: 78, tuftH: 40, tuftBand: 26, irisCap: 218 },
  { id: 'd1680', mode: 'desktop', tier: 'desktop', maxW: 1680, w: 1680, h: 510, overlap: 82, tuftH: 40, tuftBand: 26, irisCap: 232 },
  { id: 'd1920', mode: 'desktop', tier: 'desktop', maxW: 1920, w: 1920, h: 532, overlap: 86, tuftH: 40, tuftBand: 26, irisCap: 246 },
  { id: 'd2240', mode: 'desktop', tier: 'desktop', maxW: 2240, w: 2240, h: 540, overlap: 88, tuftH: 40, tuftBand: 26, irisCap: 252 },
  { id: 'd2560', mode: 'desktop', tier: 'desktop', maxW: null, w: 2560, h: 548, overlap: 90, tuftH: 40, tuftBand: 26, irisCap: 258 },
];

// ── Deterministic PRNG & Bayer Screens ───────────────────────────────────────
function makeRng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashNoise(i) {
  let n = Math.imul(i | 0, 1597334677) ^ Math.imul((i | 0) + 17, 3812015801);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1;
}

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const BAYER8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => (v + 0.5) / 64));

const bayer4_2px = (x, y) => BAYER4[(y >> 1) & 3][(x >> 1) & 3];
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (t) => t * t * (3 - 2 * t);

// ── Iris's `riso::screen_on` (exact port of gpui/src/riso.rs:173-223) ────────
function makeValueNoise(cell, w, h, rng, periodic = false) {
  const gw = periodic ? Math.round(w / cell) : Math.floor(w / cell) + 2;
  const gh = periodic ? Math.round(h / cell) : Math.floor(h / cell) + 2;
  const lat = new Float32Array(gw * gh);
  for (let i = 0; i < lat.length; i++) lat[i] = rng();
  return (x, y) => {
    const gx = Math.floor(x / cell);
    const gy = Math.floor(y / cell);
    const fx = smoothstep((x % cell) / cell);
    const fy = smoothstep((y % cell) / cell);
    const ix0 = periodic ? ((gx % gw) + gw) % gw : gx;
    const ix1 = periodic ? (ix0 + 1) % gw : gx + 1;
    const iy0 = periodic ? ((gy % gh) + gh) % gh : gy;
    const iy1 = periodic ? (iy0 + 1) % gh : gy + 1;
    const a = lat[iy0 * gw + ix0];
    const b = lat[iy0 * gw + ix1];
    const c = lat[iy1 * gw + ix0];
    const d = lat[iy1 * gw + ix1];
    const top = a + (b - a) * fx;
    return top + (c + (d - c) * fx - top) * fy;
  };
}

function screenOn(w, h, rgb, seed, grid, specks, paperBase = DAY.paper, { periodic = false, toneCell = 46, drumTile = true } = {}) {
  const tw = drumTile ? 210 : w;
  const th = drumTile ? 210 : h;
  const isPer = drumTile ? true : periodic;
  const tc = drumTile ? 42 : toneCell;
  const rng = makeRng(seed);
  const dry = makeValueNoise(70, tw, th, rng, isPer);
  const tone = makeValueNoise(tc, tw, th, rng, isPer);
  const tile = new Uint8Array(tw * th * 3);
  const speck = new Uint8Array(tw * th);
  const [r0, g0, b0] = rgb;
  const [pr, pg, pb] = paperBase;
  for (let y = 0; y < th; y++) {
    const yGrid = y % 3 === 0 ? 0.1 : 0;
    for (let x = 0; x < tw; x++) {
      const o = y * tw + x;
      const o3 = o * 3;
      const chance = (0.004 + 0.085 * Math.max(0, dry(x, y) - 0.58)) * specks;
      if (rng() < chance || (x > 0 && speck[o - 1] && rng() < 0.35 * specks)) {
        const k = specks < 1.0 ? 0.45 : 1.0;
        tile[o3] = Math.round(r0 + (pr - r0) * k);
        tile[o3 + 1] = Math.round(g0 + (pg - g0) * k);
        tile[o3 + 2] = Math.round(b0 + (pb - b0) * k);
        speck[o] = 1;
        continue;
      }
      const tVal = (tone(x, y) - 0.5) * 2;
      const drift = (Math.abs(tVal) > bayer4_2px(x, y) ? Math.sign(tVal) : 0) * 0.025;
      let lift = (yGrid + (x % 3 === 0 ? 0.07 : 0)) * grid + drift;
      lift = clamp(Math.round(lift * 40) / 40, 0, 0.3);
      tile[o3] = Math.round(r0 + (pr - r0) * lift);
      tile[o3 + 1] = Math.round(g0 + (pg - g0) * lift);
      tile[o3 + 2] = Math.round(b0 + (pb - b0) * lift);
    }
  }
  return { tw, th, data: tile };
}

function copyPlatePx(rgba, w, x, y, plate) {
  const tx = ((x % plate.tw) + plate.tw) % plate.tw;
  const ty = ((y % plate.th) + plate.th) % plate.th;
  const o3 = (ty * plate.tw + tx) * 3;
  const o4 = (y * w + x) * 4;
  rgba[o4] = plate.data[o3];
  rgba[o4 + 1] = plate.data[o3 + 1];
  rgba[o4 + 2] = plate.data[o3 + 2];
  rgba[o4 + 3] = 255;
}

// ── Crisp Raster Drawing Helpers (1:1 CSS px, zero blurry anti-aliasing) ─────
function setPx(rgba, w, h, x, y, r, g, b, a = 255) {
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  const o = (y * w + x) * 4;
  if (a >= 255 || rgba[o + 3] === 0) {
    rgba[o] = r;
    rgba[o + 1] = g;
    rgba[o + 2] = b;
    rgba[o + 3] = a;
  } else {
    const k = a / 255;
    rgba[o] = Math.round(r * k + rgba[o] * (1 - k));
    rgba[o + 1] = Math.round(g * k + rgba[o + 1] * (1 - k));
    rgba[o + 2] = Math.round(b * k + rgba[o + 2] * (1 - k));
    rgba[o + 3] = Math.min(255, Math.round(a + rgba[o + 3] * (1 - k)));
  }
}

function stampDisc(rgba, w, h, cx, cy, rad, col, alpha) {
  const r2 = rad * rad;
  const x0 = Math.max(0, Math.floor(cx - rad - 0.5));
  const x1 = Math.min(w - 1, Math.ceil(cx + rad + 0.5));
  const y0 = Math.max(0, Math.floor(cy - rad - 0.5));
  const y1 = Math.min(h - 1, Math.ceil(cy + rad + 0.5));
  const [cr, cg, cb] = col;
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      if (dx * dx + dy * dy <= r2) {
        if (alpha >= 0.98) {
          setPx(rgba, w, h, x, y, cr, cg, cb, 255);
        } else {
          const o = (y * w + x) * 4;
          if (rgba[o + 3] > 0) setPx(rgba, w, h, x, y, cr, cg, cb, Math.round(alpha * 255));
          else setPx(rgba, w, h, x, y, cr, cg, cb, 255);
        }
      }
    }
  }
}

function drawWobblyPen(
  rgba,
  w,
  h,
  pts,
  { width = 1.6, widthEnd = width, alpha = 0.85, color = DAY.espresso, seed = 7, wobble = 0.7, stepPx = 18, minYFn = null } = {},
) {
  if (pts.length < 2) return;
  const rng = makeRng(seed);
  const dense = [pts[0]];
  let driftX = 0;
  let driftY = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.round(dist / stepPx));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      driftX = driftX * 0.5 + (rng() - 0.5) * wobble * 2;
      driftY = driftY * 0.5 + (rng() - 0.5) * wobble * 2;
      const damp = (i === 1 && s === 1) || (i === pts.length - 1 && s === steps) ? 0 : 1;
      const px = x0 + (x1 - x0) * t + driftX * damp;
      let py = y0 + (y1 - y0) * t + driftY * damp;
      if (minYFn) py = Math.max(py, minYFn(px));
      dense.push([px, py]);
    }
  }
  const totalSegs = dense.length - 1;
  for (let i = 0; i < totalSegs; i++) {
    const [x0, y0] = dense[i];
    const [x1, y1] = dense[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(len * 1.6));
    for (let k = 0; k <= n; k++) {
      const f = (i + k / n) / totalSegs;
      const cx = x0 + ((x1 - x0) * k) / n;
      let cy = y0 + ((y1 - y0) * k) / n;
      if (minYFn) cy = Math.max(cy, minYFn(cx));
      const curW = width + (widthEnd - width) * f;
      if (curW < 0.35) continue;
      stampDisc(rgba, w, h, cx, cy, curW * 0.5, color, alpha);
    }
  }
}

function fillPoly(rgba, w, h, pts, color, plate = null) {
  let minY = h;
  let maxY = -1;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][1] < minY) minY = pts[i][1];
    if (pts[i][1] > maxY) maxY = pts[i][1];
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(h - 1, Math.ceil(maxY));
  const xs = [];
  const n = pts.length;
  for (let y = y0; y <= y1; y++) {
    xs.length = 0;
    const py = y + 0.5;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > py) !== (yj > py)) xs.push(xi + ((py - yi) * (xj - xi)) / (yj - yi));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xStart = Math.max(0, Math.floor(xs[k]));
      const xEnd = Math.min(w - 1, Math.ceil(xs[k + 1]));
      for (let x = xStart; x <= xEnd; x++) {
        if (plate) copyPlatePx(rgba, w, x, y, plate);
        else setPx(rgba, w, h, x, y, color[0], color[1], color[2], 255);
      }
    }
  }
}

function strokePoly(rgba, w, h, pts, width, color, alpha = 0.85) {
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(len * 1.5));
    for (let k = 0; k <= n; k++) {
      stampDisc(rgba, w, h, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, width * 0.5, color, alpha);
    }
  }
}

function fillOval(rgba, w, h, cx, cy, rx, ry, color, rot = 0, outline = null, outlineW = 0.7) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const bound = Math.ceil(Math.max(rx, ry) + outlineW + 2);
  const x0 = Math.max(0, Math.floor(cx - bound));
  const x1 = Math.min(w - 1, Math.ceil(cx + bound));
  const y0 = Math.max(0, Math.floor(cy - bound));
  const y1 = Math.min(h - 1, Math.ceil(cy + bound));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry);
      if (d <= 1) setPx(rgba, w, h, x, y, color[0], color[1], color[2], 255);
      else if (outline) {
        const rox = rx + outlineW;
        const roy = ry + outlineW;
        if ((lx * lx) / (rox * rox) + (ly * ly) / (roy * roy) <= 1) setPx(rgba, w, h, x, y, outline[0], outline[1], outline[2], 255);
      }
    }
  }
}

// ── Clouds: exact port of scripts/clouds.mjs (fractal cumulus, 8×8 Bayer @ 2px/dot) ──
const D2R = Math.PI / 180;
function billow(out, r, x, y, rad, depth, a0, a1, level = 0) {
  out.push([x, y, rad, level]);
  if (depth === 0 || rad < 2.2) return;
  const n = 3 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const a = (a0 + ((k + 0.25 + r() * 0.5) / n) * (a1 - a0)) * D2R;
    const cr = rad * (0.34 + r() * 0.2);
    const dist = rad * (0.72 + r() * 0.16);
    const spread = (a1 - a0) * 0.35;
    billow(out, r, x + Math.cos(a) * dist, y + Math.sin(a) * dist, cr, depth - 1, a / D2R - spread, a / D2R + spread, level + 1);
  }
}

function growCloudBank(W, H, { towers, floor, seed }) {
  const r = makeRng(seed);
  const puffs = [];
  const env = (u) =>
    Math.max(
      floor * (0.85 + 0.15 * Math.sin(u * 14 + 1)),
      ...towers.map(([at, th, tw]) => th * Math.exp(-((u - at) ** 2) / (2 * tw * tw))),
    );
  const step = H * 0.13;
  for (let x = -step; x < W + step; x += step * (0.62 + r() * 0.45)) {
    const top = H - env(x / W) * H;
    billow(puffs, r, x, top + step * (0.7 + r() * 0.5), step * (0.7 + r() * 0.65), 3, -170, -10);
  }
  for (let k = 0; k < (W / step) * 4; k++) {
    const x = r() * W;
    const top = H - env(x / W) * H;
    const y = top + step * 1.4 + r() * (H - top);
    puffs.push([x, y, step * (1 + r() * 1.15), 0]);
  }
  return lightField(W, H, puffs);
}

function boxBlur(src, W, H, rad, passes = 2) {
  let a = Float32Array.from(src);
  let b = new Float32Array(W * H);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) {
      let s = 0;
      for (let x = -rad; x <= rad; x++) s += a[y * W + clamp(x, 0, W - 1)];
      for (let x = 0; x < W; x++) {
        b[y * W + x] = s / (2 * rad + 1);
        s += a[y * W + Math.min(W - 1, x + rad + 1)] - a[y * W + Math.max(0, x - rad)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -rad; y <= rad; y++) s += b[clamp(y, 0, H - 1) * W + x];
      for (let y = 0; y < H; y++) {
        a[y * W + x] = s / (2 * rad + 1);
        s += b[Math.min(H - 1, y + rad + 1) * W + x] - b[Math.max(0, y - rad) * W + x];
      }
    }
  }
  return a;
}

function lightField(W, H, puffs, L = [0.45, -0.6, 0.66]) {
  const n = Math.hypot(...L);
  const l = L.map((v) => v / n);
  const z = new Float32Array(W * H).fill(-1e9);
  let minY = H;
  let maxY = 0;
  for (const [, y, r] of puffs) {
    minY = Math.min(minY, y - r);
    maxY = Math.max(maxY, y + r);
  }
  for (const [cx, cy, r] of puffs) {
    const front = cy * 0.25;
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(H - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(W - 1, Math.ceil(cx + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const v = front + Math.sqrt(1 - d2) * r;
        const k = y * W + x;
        if (v > z[k]) z[k] = v;
      }
    }
  }
  let lo = 1e9;
  for (const v of z) if (v > -1e8) lo = Math.min(lo, v);
  const field = z.map((v) => (v > -1e8 ? v : lo - 6));
  const smooth = boxBlur(field, W, H, 2, 2);
  const around = boxBlur(field, W, H, Math.max(4, Math.round(Math.min(W, H) * 0.045)), 2);
  const t = new Float32Array(W * H).fill(-1);
  const top = Math.max(0, minY);
  const span = Math.max(1, Math.min(H, maxY) - top);
  const reach = Math.round(Math.min(W, H) * 0.22);
  const lxy = Math.hypot(l[0], l[1]);
  const sx = l[0] / lxy;
  const sy = l[1] / lxy;
  const rise = (l[2] / lxy) * 0.55;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (z[k] < -1e8) continue;
      const gx = (smooth[k + 1] - smooth[k - 1]) / 2;
      const gy = (smooth[k + W] - smooth[k - W]) / 2;
      const nn = Math.hypot(gx, gy, 1);
      const lum = (-gx * l[0] - gy * l[1] + l[2]) / nn;
      let shade = 0;
      for (let st = 2; st < reach; st += 2) {
        const X = Math.round(x + sx * st);
        const Y = Math.round(y + sy * st);
        if (X < 0 || Y < 0 || X >= W || Y >= H) break;
        const over = field[Y * W + X] - (field[k] + st * rise);
        if (over > 0) {
          shade = Math.max(shade, Math.min(1, over / 6));
          if (shade >= 1) break;
        }
      }
      const crevice = clamp(0.85 + (field[k] - around[k]) / 14, 0, 1);
      const high = 1 - clamp((y - top) / span, 0, 1);
      const lambert = clamp((lum + 0.05) / 0.95, 0, 1);
      t[k] = Math.min(1, (0.25 + 0.75 * lambert) * (1 - 0.7 * shade) * crevice * (0.6 + 0.4 * high) * 1.15);
    }
  }
  return { W, H, t };
}

function stampCloud(rgba, w, h, cloud, ox, oy, ramp, { haze = 0.25, open = { l: 1, r: 1, t: 1 }, seed = 15, cloudPts = null } = {}) {
  const { W, H, t } = cloud;
  const rn = makeRng(seed);
  let maxY = 0;
  for (let k = 0; k < W * H; k++) if (t[k] >= 0) maxY = Math.max(maxY, Math.floor(k / W));
  const hz = Math.max(1, haze * H);
  const inside = (x, y) => {
    if (x < 0) return !open.l && inside(0, y);
    if (x >= W) return !open.r && inside(W - 1, y);
    if (y < 0) return !open.t && inside(x, 0);
    if (y >= H) return !open.b && inside(x, H - 1);
    return t[y * W + x] >= 0;
  };
  const rampEdge = (d, n) => clamp(d / n, 0, 1);
  const fl = W * 0.14;
  const ft = H * 0.12;
  const ax = Math.floor(ox / 2) * 2;
  const ay = Math.floor(oy / 2) * 2;
  for (let cy = 0; cy < H; cy++) {
    for (let cx = 0; cx < W; cx++) {
      const k = cy * W + cx;
      const v = t[k];
      if (v < 0) continue;
      const th = BAYER8[cy & 7][cx & 7];
      const j = (rn() - 0.5) * 0.12;
      const sideFade =
        (open.l ? rampEdge(cx, fl) : 1) *
        (open.r ? rampEdge(W - 1 - cx, fl) : 1) *
        (open.t ? rampEdge(cy, ft) : 1) *
        (open.b ? rampEdge(H - 1 - cy, ft) : 1);
      let a = Math.min(1, (maxY - cy) / hz + 0.05) * sideFade;
      if (!inside(cx + 1, cy) || !inside(cx - 1, cy) || !inside(cx, cy + 1) || !inside(cx, cy - 1)) a *= 0.5;
      if (a < th + j) continue;
      const p = v * 2;
      const lo = Math.min(1, Math.floor(p));
      const f = p - lo;
      const col = ramp[f > th + j ? lo + 1 : lo] ?? ramp[2];
      const px = ax + cx * 2;
      const py = ay + cy * 2;
      if (cloudPts && (cx & 3) === 0 && (cy & 3) === 0 && px >= 0 && px < w && py >= 0 && py < h) {
        cloudPts.push([px, py]);
      }
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) setPx(rgba, w, h, px + dx, py + dy, col[0], col[1], col[2], 255);
      }
    }
  }
}

// ── Native Fixed-Tier Riso Butterflies (exact 1:1 px for card-bay half-tucked `IRIS`) ──
const BUTTERFLY_TIERS = {
  desktop: { dotPitch: 1, sizes: { monarch: 28, rose: 24, white: 22 } },
  tablet: { dotPitch: 1, sizes: { monarch: 24, rose: 22, white: 20 } },
  mobile: { dotPitch: 1, sizes: { monarch: 22, rose: 20, white: 18 } },
};

const wingSvg = (pts, mirror) => {
  const p = pts.map(([x, y]) => [mirror ? 80 - x : x, y]);
  return `M${p[0]}Q${p[1]} ${p[2]}Q${p[3]} ${p[4]}Z`;
};
const mirrorPath = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${80 - Number(x)},${y}`);

const BUTTERFLY_SHAPES = {
  monarch: {
    seed: 51,
    fore: [[40, 36], [10, 8], [8, 30], [12, 46], [40, 44]],
    hind: [[40, 44], [12, 50], [18, 68], [32, 70], [40, 54]],
    marks: 'M40,40L18,22M40,42L14,36M40,48L22,60',
  },
  rose: {
    seed: 52,
    fore: [[40, 38], [14, 12], [10, 32], [16, 46], [40, 45]],
    hind: [[40, 45], [16, 52], [22, 68], [34, 66], [40, 54]],
    marks: 'M40,41L20,26M40,48L24,58',
  },
  white: {
    seed: 53,
    fore: [[40, 36], [11, 10], [9, 32], [14, 46], [40, 45]],
    hind: [[40, 45], [14, 52], [20, 68], [34, 67], [40, 54]],
    marks: 'M40,42L22,28',
  },
};

async function printNativeButterflies() {
  for (const [tierName, tier] of Object.entries(BUTTERFLY_TIERS)) {
    const pitch = tier.dotPitch;
    for (const [kind, size] of Object.entries(tier.sizes)) {
      const dots = Math.round(size / pitch);
      const spec = BUTTERFLY_SHAPES[kind];
      for (const pose of ['open', 'closed']) {
        // Closed pose folds wings inward gracefully mid-flap (0.52) so colored wings stay crisp & legible!
        const sx = pose === 'open' ? 1.0 : 0.52;
        const tr = `translate(40 0) scale(${sx} 1) translate(-40 0)`;
        const foreL = wingSvg(spec.fore, false);
        const foreR = wingSvg(spec.fore, true);
        const hindL = wingSvg(spec.hind, false);
        const hindR = wingSvg(spec.hind, true);
        const wingsFill = `<g transform="${tr}"><path d="${foreL}" fill="#fff"/><path d="${foreR}" fill="#fff"/><path d="${hindL}" fill="#fff"/><path d="${hindR}" fill="#fff"/><rect x="36" y="34" width="8" height="22" fill="#fff"/></g>`;
        const raster = async (svgBody) => {
          const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${dots}" height="${dots}" viewBox="0 0 80 80"><rect width="80" height="80" fill="#000"/>${svgBody}</svg>`;
          return sharp(Buffer.from(doc)).greyscale().raw().toBuffer();
        };
        const fillM = await raster(wingsFill);
        const mid = Math.floor(dots / 2);

        for (const state of ['day', 'night']) {
          const isNight = state === 'night';
          const pal = isNight ? NIGHT : DAY;
          const baseInk =
            kind === 'monarch'
              ? isNight ? mixRgb(DAY.orange, NIGHT_SKY, 0.48) : DAY.orange
              : kind === 'rose'
                ? pal.platePink
                : isNight ? [156, 166, 200] : DAY.paper;
          const offInk =
            kind === 'monarch'
              ? pal.platePink
              : kind === 'rose'
                ? pal.pink
                : isNight ? pal.pink : DAY.crema;
          const lineInk = pal.espresso;
          const paperRef = isNight ? NIGHT.paper : DAY.paper;
          const plate = screenOn(dots, dots, baseInk, spec.seed + (isNight ? 90 : 0), 0.55, 0.45, paperRef, { drumTile: false });
          const offPlate = screenOn(dots, dots, offInk, spec.seed + 33, 0.45, 0.35, paperRef, { drumTile: false });

          const small = new Uint8Array(dots * dots * 4);
          const hasFill = (x, y) => x >= 0 && x < dots && y >= 0 && y < dots && fillM[y * dots + x] >= 120;

          // 1. One-dot off-register pink/crema plate (+2, +1 dot so it peeks cleanly past the 1-dot outline)
          for (let y = 0; y < dots; y++) {
            for (let x = 0; x < dots; x++) {
              if (hasFill(x - 2, y - 1) && !hasFill(x, y)) copyPlatePx(small, dots, x, y, offPlate);
            }
          }
          // 2. Luminous screened wing plate fills (kept 100% open & bright — never eaten by interior stroke!)
          for (let y = 0; y < dots; y++) {
            for (let x = 0; x < dots; x++) {
              if (hasFill(x, y)) copyPlatePx(small, dots, x, y, plate);
            }
          }
          // 3. EXACT 1-dot crisp exterior morphological espresso outline + 1-dot body & antennae
          for (let y = 0; y < dots; y++) {
            for (let x = 0; x < dots; x++) {
              if (hasFill(x, y)) continue;
              const touchesFill = hasFill(x - 1, y) || hasFill(x + 1, y) || hasFill(x, y - 1) || hasFill(x, y + 1);
              if (touchesFill) setPx(small, dots, dots, x, y, lineInk[0], lineInk[1], lineInk[2], 255);
            }
          }
          // Crisp 1-dot vertical body + delicate V antennae
          const bodyTop = Math.round(dots * 0.32);
          const bodyBot = Math.round(dots * 0.72);
          for (let y = bodyTop; y <= bodyBot; y++) setPx(small, dots, dots, mid, y, lineInk[0], lineInk[1], lineInk[2], 255);
          const antLen = Math.max(2, Math.round(dots * 0.16));
          for (let k = 1; k <= antLen; k++) {
            setPx(small, dots, dots, mid - k, bodyTop - k, lineInk[0], lineInk[1], lineInk[2], 255);
            setPx(small, dots, dots, mid + k, bodyTop - k, lineInk[0], lineInk[1], lineInk[2], 255);
          }

          const outName = `footer-bf-${kind}-${tierName}-${pose}-${state}.png`;
          await sharp(small, { raw: { width: dots, height: dots, channels: 4 } })
            .resize(size, size, { kernel: 'nearest' })
            .png({ compressionLevel: 9 })
            .toFile(path.join(OUT, outName));
        }
      }
    }
  }
  console.log('[footer-art] printed 36 native fixed-tier riso butterflies (3 kinds × 3 tiers × open/closed × day/night)');
}

// ── Sculpted Dune Geometry & Scene Layout for One Bucket ─────────────────────
function buildGeometry(b) {
  const { w, h, mode, overlap, tuftH } = b;
  const cx = w / 2;
  const isMobile = mode === 'mobile';
  const span = isMobile ? w : Math.min(w, 1520);

  // Summits: Expressive sculpted twin rolling hills dipping into a natural V-valley that stays
  // >= 14px ABOVE the card bottom (`pull`) with ZERO pale horizontal filler strip!
  const xL = isMobile ? cx - 0.23 * w : cx - 0.255 * span;
  const yL = Math.round((isMobile ? 0.285 : 0.275) * h);
  const xR = isMobile ? cx + 0.36 * w : cx + 0.235 * span;
  const yR = Math.round((isMobile ? 0.332 : 0.334) * h);
  const xSaddle = isMobile ? cx + 0.08 * w : cx + 0.035 * span;
  const ySaddle = Math.round((isMobile ? 0.382 : 0.398) * h);

  // Sculpted rolling Left Dune profile — sweeps gracefully off the left edge
  const leftDuneY = (x) => {
    const dx = (x - xL) / span;
    const sigma = dx < 0 ? (isMobile ? 0.48 : 0.31) : isMobile ? 0.24 : 0.165;
    const baseOuter = dx < 0 ? ySaddle - 0.012 * h : ySaddle + 0.018 * h;
    const rise = (baseOuter - yL) * Math.exp(-Math.pow(Math.abs(dx) / sigma, 1.72) * 0.5);
    const outerRoll = dx < -0.24 ? -0.022 * h * Math.sin(clamp(-(dx + 0.24) * 2.2, 0, Math.PI)) : 0;
    return baseOuter - rise + outerRoll;
  };

  // Sculpted rolling Right Dune profile — sweeps gracefully off the right edge at 1920/2240/2560
  const rightDuneY = (x) => {
    const dx = (x - xR) / span;
    const sigma = dx < 0 ? (isMobile ? 0.23 : 0.165) : isMobile ? 0.42 : 0.33;
    const baseOuter = dx > 0 ? ySaddle - 0.014 * h : ySaddle + 0.016 * h;
    const rise = (baseOuter - yR) * Math.exp(-Math.pow(Math.abs(dx) / sigma, 1.72) * 0.5);
    const outerRoll = dx > 0.24 ? -0.020 * h * Math.sin(clamp((dx - 0.24) * 1.9, 0, Math.PI)) : 0;
    return baseOuter - rise + outerRoll;
  };

  // Bowed organic ridge S-curves (gentle sunlit contour, no harsh black lines!)
  const leftKnifeX = (y) => {
    const t = clamp((y - yL) / (h * 0.38), 0, 1.6);
    const bowPx = Math.max(24, span * 0.026) * Math.sin(clamp(t, 0, 1) * Math.PI);
    const sweep = span * (0.048 * Math.pow(t, 1.45));
    return xL + bowPx + sweep;
  };
  const rightKnifeX = (y) => {
    const t = clamp((y - yR) / (h * 0.34), 0, 1.6);
    const bowPx = Math.max(22, span * 0.024) * Math.sin(clamp(t, 0, 1) * Math.PI);
    const sweep = -span * (0.056 * Math.pow(t, 1.4));
    return xR + bowPx + sweep;
  };

  let topLeftY = h;
  let topLeftX = Math.round(xL);
  for (let x = Math.max(0, Math.round(xL - 60)); x <= Math.min(w - 1, Math.round(xL + 60)); x++) {
    const y = Math.min(leftDuneY(x), rightDuneY(x));
    if (y < topLeftY) {
      topLeftY = y;
      topLeftX = x;
    }
  }

  // Exact natural V-valley where the two real green dunes meet (ZERO synthetic pale filler strip!)
  let saddleCrestX = xSaddle;
  let saddleCrestY = 0;
  for (let x = Math.round(xL + 20); x <= Math.round(Math.min(w - 1, xR - 10)); x++) {
    const y = Math.min(leftDuneY(x), rightDuneY(x));
    if (y > saddleCrestY) {
      saddleCrestY = y;
      saddleCrestX = x;
    }
  }
  const saddleRidgeY = () => saddleCrestY;
  // Path crests cleanly out of the natural valley saddle junction
  const pathTopY = Math.floor(saddleCrestY) + 1;

  // Winding S-curve path cresting from the saddle down to the foreground
  const pathInfo = (y) => {
    const t = clamp((y - pathTopY) / (h - pathTopY), 0, 1);
    const s = t * t * (3 - 2 * t);
    const sway = isMobile
      ? -0.095 * span * Math.sin(t * Math.PI * 1.12) - 0.055 * span * s
      : -0.064 * span * Math.sin(t * Math.PI * 1.18) + 0.048 * span * s;
    const center = saddleCrestX + sway;
    const halfW = (isMobile ? 2.4 : 3.2) + (isMobile ? 25 : 54) * Math.pow(t, 1.72);
    return { center, left: center - halfW, right: center + halfW, halfW, t };
  };

  const tuftTopY = h - tuftH;

  // Soft depth transition band between lens-blurred distant hills and sharp in-focus foreground meadow
  const nearMeadowY = (x) => {
    const u = (x - cx) / span;
    const base = saddleCrestY + (h - saddleCrestY) * (isMobile ? 0.34 : 0.32);
    const roll = 0.018 * h * Math.sin(u * 4.6 + 0.4);
    return base + roll;
  };

  let topRightY = h;
  let topRightX = Math.round(xR);
  for (let x = Math.max(0, Math.round(xR - 60)); x <= Math.min(w - 1, Math.round(xR + 60)); x++) {
    const y = rightDuneY(x);
    if (y < topRightY) {
      topRightY = y;
      topRightX = x;
    }
  }

  // 9 night fireflies drifting naturally across the open right meadow & valley slopes
  const meadowSpanY = h - saddleCrestY;
  const ffCoords = [
    [0.09, 0.38],
    [0.16, 0.56],
    [0.22, 0.32],
    [0.29, 0.48],
    [0.36, 0.36],
    [0.42, 0.62],
    [0.31, 0.72],
    [0.14, 0.76],
    [0.25, 0.64],
  ];
  const fireflies = ffCoords.map(([fx, fy]) => {
    const y = Math.round(clamp(saddleCrestY + fy * meadowSpanY, saddleCrestY + 26, tuftTopY - 18));
    const pAt = pathInfo(y);
    const x = Math.round(clamp(pAt.right + fx * span * (isMobile ? 0.92 : 0.95), pAt.right + 18, w - 24));
    return [x, y];
  });

  // Measure `--iris-path`: minimum left edge of the path over the vertical band the giant IRIS letters cover!
  const irisCap = b.irisCap;
  const irisCrop = isMobile ? 0.12 : 0.14;
  const maxLetterTopY = Math.max(pathTopY, Math.floor(h - irisCap * 0.94 * (1 - irisCrop)));
  let minIrisPathX = w;
  for (let y = maxLetterTopY; y < h; y++) {
    const p = pathInfo(y);
    if (p.left < minIrisPathX) minIrisPathX = p.left;
  }
  const irisPath = Math.floor(minIrisPathX);

  return {
    w,
    h,
    cx,
    span,
    isMobile,
    overlap,
    irisCap,
    tuftH,
    tuftBand: b.tuftBand,
    tuftTopY,
    xL,
    yL,
    xR,
    yR,
    xSaddle: saddleCrestX,
    ySaddle: saddleCrestY,
    saddleRidgeY,
    leftDuneY,
    rightDuneY,
    leftKnifeX,
    rightKnifeX,
    nearMeadowY,
    pathTopY,
    pathInfo,
    topLeftX,
    topLeftY: Math.round(topLeftY),
    topRightX,
    topRightY: Math.round(topRightY),
    fireflies,
    irisPath,
  };
}

// ── Lush Clustered Meadow Grass Tufts & Wildflower Patches (spread evenly across the ENTIRE ground!) ──
function generateBlades(geo) {
  const { w, h, isMobile, leftDuneY, rightDuneY, pathTopY, pathInfo } = geo;
  const meadowArea = w * (h * 0.56);
  const clusterCount = Math.round(clamp((meadowArea / 52000) * 145, isMobile ? 180 : 320, 820));
  const out = [];
  const sizeK = isMobile ? 0.9 : clamp(w / 1280, 0.92, 1.2);

  let id = 0;
  for (let c = 0; c < clusterCount; c++) {
    const cn1 = hashNoise(c * 11 + 3);
    const cn2 = hashNoise(c * 17 + 7);
    const cn3 = hashNoise(c * 29 + 13);
    const cn4 = hashNoise(c * 43 + 19);
    const cx0 = (hashNoise(c * 59 + 23) * 0.5 + 0.5) * (w + 40) - 20;
    const yCrest = Math.min(leftDuneY(cx0), rightDuneY(cx0));
    const top = yCrest + (isMobile ? 16 : 22);
    const u = Math.abs(cn2);
    const near = Math.pow(u, 0.88);
    const cy0 = top + near * (h - top - 6);

    if (cy0 > pathTopY + 4) {
      const p = pathInfo(cy0);
      if (Math.abs(cx0 - p.center) < Math.max(4, p.halfW - 2)) continue;
    }

    const bladesInTuft = near < 0.26 ? 2 + (c % 2) : 3 + (c % 3);
    const patchType = c % 9 === 0 ? 0 : c % 13 === 0 ? 1 : c % 15 === 0 ? 2 : -1;

    for (let j = 0; j < bladesInTuft; j++) {
      id++;
      const n1 = hashNoise(id * 7 + 1);
      const n3 = hashNoise(id * 29 + 9);
      const n4 = hashNoise(id * 41 + 3);
      const spread = (j - (bladesInTuft - 1) / 2) * (3.2 + 4.5 * near);
      const x = cx0 + spread + n1 * 2.4;
      const rootY = cy0 + n4 * 3.5;
      if (rootY > pathTopY + 4) {
        const p = pathInfo(rootY);
        if (Math.abs(x - p.center) < Math.max(3, p.halfW - 3)) continue;
      }
      const tall = j === Math.floor(bladesInTuft / 2) ? 1.28 : 0.84 + Math.abs(n3) * 0.32;
      const length = (9.5 + 7.2 * Math.abs(cn3)) * (0.42 + 1.65 * near) * tall * sizeK;
      const width = (0.85 + Math.abs(n4) * 0.82) * (0.45 + 1.5 * near) * sizeK;
      const fanBend = (j - (bladesInTuft - 1) / 2) * 0.16 + cn1 * 0.18 + n1 * 0.12;
      const bloom = patchType >= 0 && (j === 0 || (j === 2 && Math.abs(cn4) > 0.35)) ? patchType : -1;
      out.push({ id, x, y: rootY, length, width, bend: fanBend, kink: n4 * 0.42, ink: Math.abs(n3), bloom, near });
    }
  }
  out.sort((a, b) => a.y - b.y);
  return out;
}

/** Delicate, clustered wind-swept grass wisps breaking the overlapping dune crests. */
function generateCrestWisps(geo) {
  const { w, leftDuneY, rightDuneY, leftKnifeX, rightKnifeX, isMobile, topLeftX } = geo;
  const out = [];
  const step = isMobile ? 3.4 : 4.0;
  for (let i = 0; i * step < w; i++) {
    const x = i * step + hashNoise(i * 19 + 3) * 1.8;
    const cluster = Math.sin(x * 0.042 + 0.5) + 0.55 * Math.cos(x * 0.11 - 1.2);
    if (cluster < -0.15) continue;
    const yL = leftDuneY(x);
    const yR = rightDuneY(x);
    const isLeft = yL <= yR;
    const y = isLeft ? yL : yR;
    const kx = isLeft ? leftKnifeX(y) : rightKnifeX(y);
    const sunlit = x >= kx;
    const nearPeak = Math.abs(x - topLeftX) < 30;
    const n1 = hashNoise(i * 31 + 7);
    const n2 = hashNoise(i * 47 + 13);
    if (Math.abs(n1) < 0.28) continue;
    const len = (nearPeak ? 5.0 : 6.5) + Math.abs(n2) * (nearPeak ? 5.0 : 9.5) * (0.6 + 0.4 * clamp(cluster, 0, 1));
    const lean = 0.28 + n1 * 0.48;
    out.push({
      x,
      y: y + 1.5,
      len,
      width: 0.95 + Math.abs(n1) * 0.55,
      lean,
      bend: 0.25 + n2 * 0.3,
      tone: sunlit ? 'pale' : Math.abs(x - kx) < 42 ? 'deep' : 'plate',
    });
  }
  return out;
}

function drawBladeList(rgba, w, h, blades, pal, isNight, yMin, yMax) {
  const windAt = (x) => (2.4 + 1.8 * Math.sin(x * 0.011 + 0.6)) * (Math.PI / 180);
  for (const b of blades) {
    if (b.y < yMin || b.y >= yMax) continue;
    const steps = 6;
    const spine = [[b.x, b.y]];
    const sway = 0.45 + 0.75 * b.near;
    const seg = b.length / steps;
    for (let k = 1; k <= steps; k++) {
      const f = k / steps;
      const wRad = windAt(b.x);
      const angle = b.bend + (wRad * 1.4 * sway + b.kink * 0.6) * Math.pow(f, 1.5);
      const prev = spine[spine.length - 1];
      spine.push([prev[0] + Math.sin(angle) * seg, prev[1] - Math.cos(angle) * seg]);
    }
    const left = [];
    const right = [];
    for (let k = 0; k <= steps; k++) {
      const half = (b.width / 2) * (1 - k / steps) + 0.15;
      left.push([spine[k][0] - half, spine[k][1]]);
      right.push([spine[k][0] + half, spine[k][1]]);
    }
    const poly = [...left, spine[steps], ...right.reverse()];

    if (b.id % 29 === 0 && b.near > 0.38) {
      const shifted = poly.map(([px, py]) => [px + 1.6, py + 1.2]);
      fillPoly(rgba, w, h, shifted, pal.pink);
      strokePoly(rgba, w, h, poly, 0.85, pal.espresso, 0.8);
    } else {
      const far = 1 - b.near;
      const col = far > 0.72 ? pal.hazeHill : b.ink > 0.45 ? pal.deepGreen : pal.paleGreen;
      fillPoly(rgba, w, h, poly, col);
    }

    if (b.bloom >= 0) {
      const [tx, ty] = spine[steps];
      const sc = 0.48 + 0.88 * b.near;
      const daisyPaper = isNight ? [146, 154, 188] : pal.paper;
      const sunCol = isNight ? [184, 150, 74] : pal.sunflower;
      if (b.bloom === 0) {
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3 + (b.id % 5) * 0.2;
          fillOval(rgba, w, h, tx + Math.cos(ang) * 3.1 * sc, ty + Math.sin(ang) * 3.1 * sc, 2.3 * sc, 1.35 * sc, daisyPaper, ang, pal.espresso, 0.65);
        }
        fillOval(rgba, w, h, tx, ty, 1.85 * sc, 1.85 * sc, sunCol);
      } else if (b.bloom === 1) {
        fillOval(rgba, w, h, tx, ty, 3.2 * sc, 3.2 * sc, pal.platePink);
        fillOval(rgba, w, h, tx, ty, 1.15 * sc, 1.15 * sc, daisyPaper);
      } else {
        fillOval(rgba, w, h, tx, ty, 2.6 * sc, 2.6 * sc, sunCol);
      }
    }
  }
}

// ── Dedicated Front-Grass Tuft Plate (airy natural clumps over `IRIS` so letters breathe!) ──
function renderTuftPlate(geo, pal) {
  const { w, h, tuftH, tuftBand, pathInfo, irisPath } = geo;
  const rgba = new Uint8Array(w * tuftH * 4);
  const pBot = pathInfo(h - 4);
  const blades = [];
  const step = 7;
  const count = Math.ceil(w / step);
  for (let i = 0; i < count; i++) {
    const n1 = hashNoise(i * 17 + 101);
    const n2 = hashNoise(i * 23 + 203);
    const n3 = hashNoise(i * 37 + 307);
    const n4 = hashNoise(i * 53 + 401);
    const x = i * step + n1 * 2.6;
    if (Math.abs(x - pBot.center) < Math.max(5, pBot.halfW - 5)) continue;
    const overIris = x < irisPath;
    if (overIris) {
      const wave = Math.sin(x * 0.048 + 0.9) + 0.45 * Math.cos(x * 0.115 - 0.5);
      if (wave < 0.08) continue;
    } else if (Math.abs(n1) < 0.22) {
      continue;
    }
    const rootY = tuftH + 3 - Math.abs(n2) * 6;
    const heightScale = overIris ? 0.78 : 0.94;
    const maxLen = (tuftBand * 0.68 + Math.abs(n3) * (tuftH - tuftBand * 0.52)) * heightScale;
    const len = clamp(maxLen, tuftBand * 0.36, tuftH - 2);
    const width = (1.45 + Math.abs(n4) * 1.35) * (tuftH / 54);
    blades.push({
      id: i,
      x,
      rootY,
      len,
      width: Math.max(1.0, width),
      bend: n1 * 0.36,
      kink: n4 * 0.38,
      pink: i % 10 === 0,
      dark: n3 > -0.1,
    });
  }

  for (const b of blades) {
    const steps = 6;
    const spine = [[b.x, b.rootY]];
    const seg = b.len / steps;
    for (let k = 1; k <= steps; k++) {
      const f = k / steps;
      const ang = b.bend + (0.06 + b.kink * 0.5) * Math.pow(f, 1.5);
      const prev = spine[spine.length - 1];
      spine.push([prev[0] + Math.sin(ang) * seg, prev[1] - Math.cos(ang) * seg]);
    }
    const left = [], right = [];
    for (let k = 0; k <= steps; k++) {
      const half = (b.width / 2) * (1 - k / steps) + 0.14;
      left.push([spine[k][0] - half, spine[k][1]]);
      right.push([spine[k][0] + half, spine[k][1]]);
    }
    const poly = [...left, spine[steps], ...right.reverse()];
    if (b.pink) {
      const shifted = poly.map(([px, py]) => [px + 1.4, py + 1.0]);
      fillPoly(rgba, w, tuftH, shifted, pal.pink);
      strokePoly(rgba, w, tuftH, poly, 0.8, pal.espresso, 0.78);
    } else {
      fillPoly(rgba, w, tuftH, poly, b.dark ? pal.deepGreen : pal.paleGreen);
    }
  }
  return rgba;
}

// ── Delicate Front-of-Lens Optical Bokeh Framing (matches Atmosphere.tsx `Lens`: blur + subtle riso grain!) ──
async function compositeFrontLensBokeh(fg, w, h, pal, isMobile, isNight) {
  const s = isMobile ? 0.42 : clamp(w / 1440, 0.62, 0.86);
  const front = new Uint8Array(w * h * 4);
  const leafDark = isNight ? [20, 44, 48] : [30, 96, 62];
  const leafMid = isNight ? [32, 64, 62] : [56, 138, 86];
  const petalPink = pal.pink;

  const shapes = [
    { rx: w + 8 * s, ry: h + 18 * s, len: 148 * s, wid: 20 * s, lean: -0.26, col: leafDark, alpha: 0.78 },
    { rx: w - 18 * s, ry: h + 24 * s, len: 112 * s, wid: 16 * s, lean: -0.52, col: leafMid, alpha: 0.72 },
    { rx: w + 2 * s, ry: h - 38 * s, len: 68 * s, wid: 16 * s, lean: -0.78, col: petalPink, alpha: 0.75 },
    ...(!isMobile
      ? [
          { rx: -6 * s, ry: h + 16 * s, len: 118 * s, wid: 17 * s, lean: 0.24, col: leafDark, alpha: 0.72 },
          { rx: 10 * s, ry: h + 22 * s, len: 82 * s, wid: 13 * s, lean: 0.44, col: petalPink, alpha: 0.68 },
        ]
      : []),
  ];

  for (const sh of shapes) {
    const tx = sh.rx + Math.sin(sh.lean) * sh.len;
    const ty = sh.ry - Math.cos(sh.lean) * sh.len;
    const mx = (sh.rx + tx) / 2, my = (sh.ry + ty) / 2;
    const nx = Math.cos(sh.lean) * sh.wid, ny = Math.sin(sh.lean) * sh.wid;
    const poly = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, omt = 1 - t;
      poly.push([omt * omt * sh.rx + 2 * omt * t * (mx - nx) + t * t * tx, omt * omt * sh.ry + 2 * omt * t * (my - ny) + t * t * ty]);
    }
    for (let k = 1; k < 10; k++) {
      const t = k / 10, omt = 1 - t;
      poly.push([omt * omt * tx + 2 * omt * t * (mx + nx) + t * t * sh.rx, omt * omt * ty + 2 * omt * t * (my + ny) + t * t * sh.ry]);
    }
    fillPoly(front, w, h, poly, sh.col);
  }

  const sigma = isMobile ? 3.8 : 5.2;
  const blurred = await sharp(front, { raw: { width: w, height: h, channels: 4 } }).blur(sigma).raw().toBuffer();

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const sa = (blurred[idx + 3] / 255) * 0.72;
      if (sa <= 0.01) continue;
      const gMod = x % 3 === 0 || y % 3 === 0 ? -7 : 3;
      const nMod = Math.round(hashNoise(x * 73 + y * 139) * 8);
      const sr = clamp(blurred[idx] + gMod + nMod, 0, 255);
      const sg = clamp(blurred[idx + 1] + gMod + nMod, 0, 255);
      const sb = clamp(blurred[idx + 2] + gMod + nMod, 0, 255);
      const da = fg[idx + 3] / 255;
      const outA = sa + da * (1 - sa);
      if (outA > 0) {
        fg[idx] = Math.round((sr * sa + fg[idx] * da * (1 - sa)) / outA);
        fg[idx + 1] = Math.round((sg * sa + fg[idx + 1] * da * (1 - sa)) / outA);
        fg[idx + 2] = Math.round((sb * sa + fg[idx + 2] * da * (1 - sa)) / outA);
        fg[idx + 3] = Math.round(outA * 255);
      }
    }
  }
}

// ── Bayer-Dithered Diagonal Sunbeams in Sky ──────────────────────────────────
function drawSkyBayerBeams(rgba, w, h, sunX, sunY, beamCol, nightSkyPlate = null) {
  const beams = [
    { angle: 2.24, spread: 0.068, cov: 0.16 },
    { angle: 2.44, spread: 0.046, cov: 0.13 },
    { angle: 2.63, spread: 0.072, cov: 0.15 },
    { angle: 2.83, spread: 0.042, cov: 0.12 },
  ];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] > 0) continue;
      const dx = x - sunX, dy = y - sunY;
      if (dy < 0) continue;
      const dist = Math.hypot(dx, dy);
      if (dist < 24) continue;
      const ang = Math.atan2(dy, dx);
      let cov = 0;
      for (const bm of beams) {
        const d = Math.abs(ang - bm.angle);
        if (d < bm.spread) {
          const edge = 1 - Math.pow(d / bm.spread, 2);
          const falloff = clamp(1 - dist / (w * 1.1), 0.2, 1);
          cov = Math.max(cov, bm.cov * edge * falloff);
        }
      }
      if (cov > 0.02 && cov > bayer4_2px(x, y)) {
        if (nightSkyPlate) copyPlatePx(rgba, w, x, y, nightSkyPlate);
        else setPx(rgba, w, h, x, y, beamCol[0], beamCol[1], beamCol[2], 255);
      }
    }
  }
}

// ── Render Day + Night (bg + fg + tuft) for One Bucket ───────────────────────
async function renderBucket(b) {
  const geo = buildGeometry(b);
  const { w, h, cx, span, isMobile } = geo;

  const blades = generateBlades(geo);
  const crestWisps = generateCrestWisps(geo);

  const leftCrestPts = [];
  const rightCrestPts = [];
  const nearRightPts = [];
  for (let x = -4; x <= w + 4; x += 6) {
    leftCrestPts.push([x, geo.leftDuneY(x)]);
    rightCrestPts.push([x, geo.rightDuneY(x)]);
    // Fix A3(b): Draw meadow boundary pen line ONLY to the right of the path!
    const my = geo.nearMeadowY(x);
    const pAt = geo.pathInfo(my);
    if (x >= pAt.right + 4) nearRightPts.push([x, my]);
  }

  // Bowed knife-ridge upper 60% pen polylines (clamped strictly inside each hill!)
  const leftKnifePts = [];
  const rightKnifePts = [];
  for (let i = 0; i <= 24; i++) {
    const f = i / 24;
    const y1 = geo.yL + 4 + f * (h * 0.22);
    const x1 = geo.leftKnifeX(y1);
    leftKnifePts.push([x1, Math.max(y1, geo.leftDuneY(x1) + 2)]);
    const y2 = geo.yR + 4 + f * (h * 0.17);
    const x2 = geo.rightKnifeX(y2);
    rightKnifePts.push([x2, Math.max(y2, geo.rightDuneY(x2) + 2)]);
  }

  const results = {};

  for (const state of ['day', 'night']) {
    const isNight = state === 'night';
    const pal = isNight ? NIGHT : DAY;
    const paperBase = pal.paper;
    const hillGrid = isNight ? 0.9 : 0.78;
    const hillSpecks = isNight ? 0.72 : 0.65;
    const deepGrid = isNight ? 0.85 : 0.42;
    const deepSpecks = isNight ? 0.65 : 0.45;

    const plates = {
      skyNight: isNight ? screenOn(210, 210, NIGHT.sky, 11, 1.0, 1.0, NIGHT.paper, { periodic: true, toneCell: 42, drumTile: true }) : null,
      paleGreen: screenOn(w, h, pal.paleGreen, 21, hillGrid, hillSpecks, paperBase),
      plateGreen: screenOn(w, h, pal.plateGreen, 22, hillGrid, hillSpecks, paperBase),
      deepGreen: screenOn(w, h, pal.deepGreen, 23, deepGrid, deepSpecks, paperBase),
      softShadow: screenOn(w, h, mixRgb(pal.plateGreen, pal.deepGreen, 0.22), 28, hillGrid, hillSpecks, paperBase),
      tan: screenOn(w, h, pal.tan, 24, isNight ? 0.85 : 0.6, isNight ? 0.6 : 0.62, paperBase),
      crema: screenOn(w, h, pal.crema, 25, isNight ? 0.85 : 0.55, isNight ? 0.6 : 0.58, paperBase),
      leafDark: screenOn(w, h, pal.leafDark, 26, isNight ? 0.8 : 0.35, 0.45, paperBase),
      leafMid: screenOn(w, h, pal.leafMid, 27, isNight ? 0.8 : 0.55, 0.55, paperBase),
      pink: screenOn(w, h, pal.pink, 29, 0.55, 0.55, paperBase),
    };

    // ── 1. BG PRINT (Bayer diagonal sky sunbeams; clouds now print as standalone drifting L→R layers!) ──
    const bg = new Uint8Array(w * h * 4);
    const sunX = isMobile ? w - 42 : Math.min(w - 60, Math.round(cx + 0.44 * span));
    const sunY = Math.round(-0.08 * h);
    if (!isNight) drawSkyBayerBeams(bg, w, h, sunX, sunY, pal.skyBeam);
    else drawSkyBayerBeams(bg, w, h, sunX, sunY, pal.skyBeam, plates.skyNight);

    // ── 2. FG PRINT — 3-PLANE OPTICAL DEPTH OF FIELD (Back Soft-Focus Rolling Hills → Sharp Focal Meadow → Front Lens Bokeh) ──
    // Rolling-hill illumination follows the actual smooth hill contour & sun angle across a 220–360px feather
    // with <= 10% tonal roll (ZERO vertical facet seam, ZERO crisp shadow edge at 1440 / 1920 / 2560!).
    const backRaw = new Uint8Array(w * h * 4);
    const yShadowEnd = geo.ySaddle + (h - geo.ySaddle) * (isMobile ? 0.34 : 0.32);
    const softRoll = (duneFn, xPeak) => {
      for (let x = 0; x < w; x++) {
        const yTop = Math.floor(duneFn(x));
        // Real tangent slope of the rolling hill (positive = facing right toward the upper-right sun!)
        const slope = (duneFn(x + 28) - duneFn(x - 28)) / 56;
        // Broad smooth directional roll across 260px+ (never a narrow vertical edge!)
        const sunSide = clamp((x - xPeak) / (span * 0.24) + slope * 1.4, -1, 1);
        for (let y = Math.max(0, yTop); y < h; y++) {
          const depthFromCrest = y - yTop;
          const foldH = Math.max(48, yShadowEnd - yTop);
          const fRaw = clamp((yShadowEnd - y) / foldH, 0, 1);
          const foldFade = fRaw * fRaw * (3 - 2 * fRaw);

          let plate = plates.plateGreen;
          if (foldFade > 0.01) {
            // Sunlit crest glow curves organically along the upper sunlit hill crown
            const crestRibbon = clamp(1 - depthFromCrest / (foldH * 0.85), 0, 1);
            const litVal = clamp(0.18 + 0.34 * Math.max(0, sunSide), 0, 0.52) * crestRibbon * foldFade;
            // Subtle lower-hollow shaded roll curving smoothly along the shadowed flank (<= 10% luma step!)
            const hollowBand = clamp(depthFromCrest / (foldH * 0.45), 0, 1) * foldFade;
            const shadeVal = clamp(0.46 * Math.max(0, -sunSide), 0, 0.48) * hollowBand;
            if (litVal > shadeVal && litVal > bayer4_2px(x, y)) plate = plates.paleGreen;
            else if (shadeVal > litVal && shadeVal > bayer4_2px(x, y)) plate = plates.softShadow;
          }
          copyPlatePx(backRaw, w, x, y, plate);
        }
      }
    };
    softRoll(geo.rightDuneY, geo.xR);
    // Left rolling dune overlapping cleanly in front of the valley toe with the same soft contour roll!
    const leftCutoffX = geo.xSaddle + span * (isMobile ? 0.16 : 0.13);
    for (let x = 0; x < Math.min(w, Math.ceil(leftCutoffX)); x++) {
      const yTop = Math.floor(geo.leftDuneY(x));
      const toeT = clamp((x - geo.xSaddle) / Math.max(1, leftCutoffX - geo.xSaddle), 0, 1);
      const yEff = Math.floor(yTop + Math.pow(toeT, 1.45) * (yShadowEnd + 16 - yTop));
      const slope = (geo.leftDuneY(x + 28) - geo.leftDuneY(x - 28)) / 56;
      const sunSide = clamp((x - geo.xL) / (span * 0.24) + slope * 1.4, -1, 1);
      for (let y = Math.max(0, yEff); y < h; y++) {
        if (x > geo.xSaddle && y < yEff) continue;
        const depthFromCrest = y - yTop;
        const foldH = Math.max(48, yShadowEnd - yTop);
        const fRaw = clamp((yShadowEnd - y) / foldH, 0, 1);
        const foldFade = fRaw * fRaw * (3 - 2 * fRaw);

        let plate = plates.plateGreen;
        if (foldFade > 0.01) {
          const crestRibbon = clamp(1 - depthFromCrest / (foldH * 0.85), 0, 1);
          const litVal = clamp(0.18 + 0.34 * Math.max(0, sunSide), 0, 0.52) * crestRibbon * foldFade;
          const hollowBand = clamp(depthFromCrest / (foldH * 0.45), 0, 1) * foldFade;
          const shadeVal = clamp(0.46 * Math.max(0, -sunSide), 0, 0.48) * hollowBand;
          if (litVal > shadeVal && litVal > bayer4_2px(x, y)) plate = plates.paleGreen;
          else if (shadeVal > litVal && shadeVal > bayer4_2px(x, y)) plate = plates.softShadow;
        }
        copyPlatePx(backRaw, w, x, y, plate);
      }
    }

    // Soft wispy crest grass along the hill silhouettes (lens-blurred gently with the hills!)
    for (const cw of crestWisps) {
      const steps = 4;
      const seg = cw.len / steps;
      const spine = [[cw.x, cw.y]];
      for (let k = 1; k <= steps; k++) {
        const f = k / steps;
        const ang = cw.lean + cw.bend * f * f;
        const prev = spine[spine.length - 1];
        spine.push([prev[0] + Math.sin(ang) * seg, prev[1] - Math.cos(ang) * seg]);
      }
      const left = [], right = [];
      for (let k = 0; k <= steps; k++) {
        const hw = cw.width * 0.5 * (1 - k / steps) + 0.1;
        left.push([spine[k][0] - hw, spine[k][1]]);
        right.push([spine[k][0] + hw, spine[k][1]]);
      }
      const bladePoly = [...left, spine[steps], ...right.reverse()];
      const col = cw.tone === 'pale' ? pal.paleGreen : cw.tone === 'deep' ? mixRgb(pal.plateGreen, pal.deepGreen, 0.54) : pal.plateGreen;
      fillPoly(backRaw, w, h, bladePoly, col);
    }

    const stampPath = (target, withInkEdges) => {
      const pathLeftPts = [];
      const pathRightPts = [];
      for (let y = geo.pathTopY; y < h; y++) {
        const p = geo.pathInfo(y);
        const fray = 3 + 10 * p.t;
        const x0 = Math.max(0, Math.floor(p.left - fray));
        const x1 = Math.min(w - 1, Math.ceil(p.right + fray));
        for (let x = x0; x <= x1; x++) {
          if (y < Math.min(geo.leftDuneY(x), geo.rightDuneY(x)) + 1) continue;
          const distFromCenter = Math.abs(x - p.center);
          const insideEdge = p.halfW - distFromCenter;
          let showPath = false;
          if (insideEdge >= 1.5) showPath = true;
          else {
            const wobble = 0.14 * Math.sin(y * 0.14 + x * 0.08) + 0.08 * Math.cos(y * 0.31);
            const frac = clamp((insideEdge + fray) / (fray + 1.5) + wobble, 0, 1);
            showPath = frac > bayer4_2px(x, y);
          }
          if (!showPath) continue;
          const fromRight = p.right - x;
          const cremaBand = 3 + 18 * p.t;
          let useCrema = false;
          if (fromRight >= 0 && fromRight < cremaBand) {
            useCrema = (1 - fromRight / cremaBand) * 0.9 > bayer4_2px(x, y);
          }
          copyPlatePx(target, w, x, y, useCrema ? plates.crema : plates.tan);
        }
        if (withInkEdges && p.t >= 0.28 && (y - geo.pathTopY) % 6 === 0) {
          pathLeftPts.push([p.left, y, p.t]);
          pathRightPts.push([p.right, y, p.t]);
        }
      }
      if (!withInkEdges) return;
      const drawBrokenPathEdge = (pts, seedOffset) => {
        let seg = [], accum = 0, lifting = false, limit = 95;
        const rBreak = makeRng(61 + seedOffset);
        for (let i = 0; i < pts.length; i++) {
          const pt = pts[i];
          if (i > 0) accum += Math.hypot(pt[0] - pts[i - 1][0], pt[1] - pts[i - 1][1]);
          if (accum > limit) {
            if (!lifting && seg.length >= 2) {
              const t0 = seg[0][2], t1 = seg[seg.length - 1][2];
              drawWobblyPen(target, w, h, seg.map(([x, y]) => [x, y]), {
                width: 0.75 + 0.55 * t0,
                widthEnd: 0.75 + 0.55 * t1,
                alpha: 0.55,
                color: pal.espresso,
                seed: 70 + seedOffset + i,
                wobble: 0.5,
                stepPx: 14,
              });
            }
            seg = []; accum = 0; lifting = !lifting;
            limit = lifting ? 16 + rBreak() * 18 : 80 + rBreak() * 60;
          }
          if (!lifting) seg.push(pt);
        }
        if (!lifting && seg.length >= 2) {
          const t0 = seg[0][2], t1 = seg[seg.length - 1][2];
          drawWobblyPen(target, w, h, seg.map(([x, y]) => [x, y]), {
            width: 0.75 + 0.55 * t0,
            widthEnd: 0.75 + 0.55 * t1,
            alpha: 0.55,
            color: pal.espresso,
            seed: 99 + seedOffset,
            wobble: 0.5,
            stepPx: 14,
          });
        }
      };
      drawBrokenPathEdge(pathLeftPts, 0);
      drawBrokenPathEdge(pathRightPts, 17);
    };

    // Build clean sharp foreground meadow (`sharpMid`) purely from `plates.plateGreen` (NEVER copying sharp shadow polygons!)
    const sharpMid = new Uint8Array(w * h * 4);
    for (let x = 0; x < w; x++) {
      const yTop = Math.floor(Math.min(geo.leftDuneY(x), geo.rightDuneY(x)));
      for (let y = Math.max(0, yTop); y < h; y++) {
        copyPlatePx(sharpMid, w, x, y, plates.plateGreen);
      }
    }
    stampPath(backRaw, false);
    // Smooth organic focus horizon (rolling sine + per-tuft jitter so sharp blades never start on a straight horizontal line!)
    const focusLineAt = (x) =>
      geo.ySaddle + (h - geo.ySaddle) * (isMobile ? 0.32 : 0.30) + Math.sin(x * 0.009 + 0.8) * (h * 0.045);
    const backBlades = [];
    const midBlades = [];
    const nearBlades = [];
    for (const bl of blades) {
      const fy = focusLineAt(bl.x) + hashNoise(bl.id * 31 + 17) * (h * 0.065);
      if (bl.y < fy - 18) backBlades.push(bl);
      else if (bl.y < fy + 32) midBlades.push(bl);
      else nearBlades.push(bl);
    }
    drawBladeList(backRaw, w, h, backBlades, pal, isNight, -100, h + 100);

    const backSigma = isMobile ? 2.1 : 3.0;
    const backBlurred = await sharp(backRaw, { raw: { width: w, height: h, channels: 4 } }).blur(backSigma).raw().toBuffer();

    const fg = new Uint8Array(w * h * 4);
    const focusStartY = geo.ySaddle + (h - geo.ySaddle) * (isMobile ? 0.10 : 0.08);
    const focusFullY = geo.ySaddle + (h - geo.ySaddle) * (isMobile ? 0.36 : 0.34);
    for (let y = 0; y < h; y++) {
      const rawT = clamp((y - focusStartY) / Math.max(1, focusFullY - focusStartY), 0, 1);
      const sharpAmt = rawT * rawT * (3 - 2 * rawT);
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const ba = backBlurred[idx + 3];
        const sa = sharpMid[idx + 3];
        if (ba === 0 && sa === 0) continue;
        // Overlay Iris's crisp 3px riso screen & subtle paper specks over the blurred back hills (grain over blur!)
        const gridLine = x % 3 === 0 || y % 3 === 0 ? (isNight ? -4 : -7) : (isNight ? 2 : 3);
        const speck = hashNoise(x * 37 + y * 97) > 0.965 ? (isNight ? 10 : 18) : 0;
        const br = clamp(backBlurred[idx] + gridLine + speck, 0, 255);
        const bgC = clamp(backBlurred[idx + 1] + gridLine + speck, 0, 255);
        const bb = clamp(backBlurred[idx + 2] + gridLine + speck, 0, 255);

        if (sharpAmt <= 0.001 || sa === 0) {
          fg[idx] = br; fg[idx + 1] = bgC; fg[idx + 2] = bb; fg[idx + 3] = ba;
        } else if (sharpAmt >= 0.999) {
          fg[idx] = sharpMid[idx]; fg[idx + 1] = sharpMid[idx + 1]; fg[idx + 2] = sharpMid[idx + 2]; fg[idx + 3] = sa;
        } else {
          const inv = 1 - sharpAmt;
          fg[idx] = Math.round(br * inv + sharpMid[idx] * sharpAmt);
          fg[idx + 1] = Math.round(bgC * inv + sharpMid[idx + 1] * sharpAmt);
          fg[idx + 2] = Math.round(bb * inv + sharpMid[idx + 2] * sharpAmt);
          fg[idx + 3] = Math.round(ba * inv + sa * sharpAmt);
        }
      }
    }

    // Soft-focus mid-transition grass tufts (1.05px optical feather bridging blurred hills into crisp foreground!)
    const midGrassBuf = new Uint8Array(w * h * 4);
    drawBladeList(midGrassBuf, w, h, midBlades, pal, isNight, -100, h + 100);
    const midGrassSoft = await sharp(midGrassBuf, { raw: { width: w, height: h, channels: 4 } }).blur(isMobile ? 0.85 : 1.15).raw().toBuffer();
    for (let i = 0; i < w * h * 4; i += 4) {
      const sa = midGrassSoft[i + 3] / 255;
      if (sa <= 0.01) continue;
      const inv = 1 - sa;
      fg[i] = Math.round(fg[i] * inv + midGrassSoft[i] * sa);
      fg[i + 1] = Math.round(fg[i + 1] * inv + midGrassSoft[i + 1] * sa);
      fg[i + 2] = Math.round(fg[i + 2] * inv + midGrassSoft[i + 2] * sa);
      fg[i + 3] = Math.max(fg[i + 3], midGrassSoft[i + 3]);
    }

    // Stamp sharp near foreground section of winding path smoothly over the focal plane!
    const pathSharpOverlay = new Uint8Array(w * h * 4);
    stampPath(pathSharpOverlay, true);
    for (let y = Math.floor(focusStartY); y < h; y++) {
      const p = geo.pathInfo(y);
      const tBlend = clamp((p.t - 0.14) / 0.22, 0, 1);
      if (tBlend <= 0) continue;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const pa = pathSharpOverlay[idx + 3];
        if (pa === 0) continue;
        const a = (pa / 255) * tBlend;
        const inv = 1 - a;
        fg[idx] = Math.round(fg[idx] * inv + pathSharpOverlay[idx] * a);
        fg[idx + 1] = Math.round(fg[idx + 1] * inv + pathSharpOverlay[idx + 1] * a);
        fg[idx + 2] = Math.round(fg[idx + 2] * inv + pathSharpOverlay[idx + 2] * a);
        fg[idx + 3] = Math.max(fg[idx + 3], pa);
      }
    }

    // Foreground sharp grass tufts & tiny meadow wildflowers across the focal meadow ground
    drawBladeList(fg, w, h, nearBlades, pal, isNight, -100, h + 100);

    // 2j. Delicate front-of-lens optical bokeh leaves & pink petal whisper at outer bottom corners!
    await compositeFrontLensBokeh(fg, w, h, pal, isMobile, isNight);

    // 3. Airy Front-Grass Tuft Plate (`footer-v3-<id>-<state>-tuft.webp`) over `IRIS` base!
    const tuft = renderTuftPlate(geo, pal);

    // Measure exact topmost solid pixels of both summits (threshold > 180 over soft optical blur edge)
    if (!isNight) {
      let trueLeftY = h, trueLeftX = geo.topLeftX;
      for (let x = Math.max(0, geo.topLeftX - 40); x <= Math.min(w - 1, geo.topLeftX + 40); x++) {
        for (let y = 0; y < h; y++) {
          if (fg[(y * w + x) * 4 + 3] > 180) {
            if (y < trueLeftY) { trueLeftY = y; trueLeftX = x; }
            break;
          }
        }
      }
      let trueRightY = h, trueRightX = geo.topRightX;
      for (let x = Math.max(0, geo.topRightX - 40); x <= Math.min(w - 1, geo.topRightX + 40); x++) {
        for (let y = 0; y < h; y++) {
          if (fg[(y * w + x) * 4 + 3] > 180) {
            if (y < trueRightY) { trueRightY = y; trueRightX = x; }
            break;
          }
        }
      }
      geo.measuredLeftSummit = { x: trueLeftX, y: trueLeftY };
      geo.measuredRightSummit = { x: trueRightX, y: trueRightY };
    }

    // Encode bg & tuft lossless; encode depth-of-field `fg` high-fidelity 94% WebP (sharp 1:1 riso + creamy bokeh under 450 KB!)
    for (const [layer, buf, lw, lh] of [['bg', bg, w, h], ['fg', fg, w, h], ['tuft', tuft, w, geo.tuftH]]) {
      const name = `footer-v3-${b.id}-${state}-${layer}.webp`;
      const outPath = path.join(OUT, name);
      const webpOpts =
        layer === 'fg'
          ? { quality: w >= 2240 ? 84 : w >= 1920 ? 88 : 92, alphaQuality: 100, smartSubsample: false, effort: 5 }
          : { lossless: true, effort: 6 };
      await sharp(buf, { raw: { width: lw, height: lh, channels: 4 } })
        .webp(webpOpts)
        .toFile(outPath);
      results[`${state}_${layer}`] = statSync(outPath).size;
      if (b.id === 'd1440' || b.id === 'm390' || b.id === 'd2560') {
        await sharp(buf, { raw: { width: lw, height: lh, channels: 4 } })
          .png({ compressionLevel: 9 })
          .toFile(path.join(DIAG, `${b.id}-${state}-${layer}.png`));
      }
    }
  }

  const pull = geo.measuredLeftSummit.y + b.overlap;

  // Verify natural V-saddle covers the card bottom (>= 12px above `pull`) with ZERO pale filler strip!
  const saddleAtMid = geo.ySaddle;
  if (saddleAtMid > pull - 12) {
    throw new Error(`[footer-art] ${b.id}: natural saddle (${saddleAtMid.toFixed(1)}) must be <= pull-12 (${pull - 12})`);
  }

  const ringMax = isMobile ? 120 : w <= 1024 ? 142 : w <= 1280 ? 119 : 112;

  const dayKB = ((results.day_bg + results.day_fg + results.day_tuft) / 1024).toFixed(1);
  const nightKB = ((results.night_bg + results.night_fg + results.night_tuft) / 1024).toFixed(1);
  console.log(
    `[footer-art] ${b.id.padEnd(5)} ${w}×${h} pull=${pull} saddle=${Math.round(saddleAtMid)} (clear=${Math.round(pull - saddleAtMid)}px) irisPath=${geo.irisPath} ringMax=${ringMax} tuft=${(results.day_tuft / 1024).toFixed(1)}KB day=${dayKB}KB night=${nightKB}KB`,
  );

  return {
    id: b.id,
    mode: b.mode,
    tier: b.tier,
    maxW: b.maxW,
    w,
    h,
    overlap: b.overlap,
    pull,
    saddleRidgeY: Math.round(saddleAtMid),
    tuftH: geo.tuftH,
    irisCap: geo.irisCap,
    irisPath: geo.irisPath,
    ringMax,
    leftSummit: geo.measuredLeftSummit,
    rightSummit: geo.measuredRightSummit,
    fireflies: geo.fireflies,
  };
}

// ── Shared Sky Tiles (210×210 exact 3px grid + dry-drum specks), Moon & Firefly Sprites ──
async function printSharedSprites() {
  const skyDay = screenOn(210, 210, DAY.sky, 11, 1.0, 1.0, DAY.paper, { periodic: true, toneCell: 42, drumTile: true });
  const skyDayRgba = new Uint8Array(210 * 210 * 4);
  for (let i = 0; i < 210 * 210; i++) {
    skyDayRgba[i * 4] = skyDay.data[i * 3];
    skyDayRgba[i * 4 + 1] = skyDay.data[i * 3 + 1];
    skyDayRgba[i * 4 + 2] = skyDay.data[i * 3 + 2];
    skyDayRgba[i * 4 + 3] = 255;
  }
  await sharp(skyDayRgba, { raw: { width: 210, height: 210, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'footer-sky-day.png'));

  const skyNight = screenOn(210, 210, NIGHT.sky, 11, 1.0, 1.0, NIGHT.paper, { periodic: true, toneCell: 42, drumTile: true });
  const skyNightRgba = new Uint8Array(210 * 210 * 4);
  for (let i = 0; i < 210 * 210; i++) {
    skyNightRgba[i * 4] = skyNight.data[i * 3];
    skyNightRgba[i * 4 + 1] = skyNight.data[i * 3 + 1];
    skyNightRgba[i * 4 + 2] = skyNight.data[i * 3 + 2];
    skyNightRgba[i * 4 + 3] = 255;
  }
  await sharp(skyNightRgba, { raw: { width: 210, height: 210, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'footer-sky-night.png'));

  // Night moon sprite: 112×112 CSS px, paper disc + 3 stepped 2×2 Bayer halo rings
  const mw = 112, mh = 112, mc = 56;
  const moon = new Uint8Array(mw * mh * 4);
  const haloStep1 = mixRgb(NIGHT.sky, DAY.paper, 0.55);
  const haloStep2 = mixRgb(NIGHT.sky, DAY.paper, 0.28);
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const cx = (x & ~1) + 1, cy = (y & ~1) + 1;
      const d = Math.hypot(cx - mc, cy - mc);
      if (d <= 15) {
        if (d <= 13 || 0.72 > bayer4_2px(x, y)) setPx(moon, mw, mh, x, y, DAY.paper[0], DAY.paper[1], DAY.paper[2], 255);
      } else if (d <= 29) {
        if (clamp(1 - (d - 15) / 14, 0, 1) * 0.65 > bayer4_2px(x, y)) setPx(moon, mw, mh, x, y, haloStep1[0], haloStep1[1], haloStep1[2], 255);
      } else if (d <= 48) {
        if (clamp(1 - (d - 29) / 19, 0, 1) * 0.42 > bayer4_2px(x, y)) setPx(moon, mw, mh, x, y, haloStep2[0], haloStep2[1], haloStep2[2], 255);
      }
    }
  }
  await sharp(moon, { raw: { width: mw, height: mh, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'footer-moon.png'));

  // Symmetric 16×16 firefly sprite: bright 2×2 sunflower core + crisp diagonal 1-ring 2×2 Bayer halo
  const fw = 16, fh = 16;
  const ff = new Uint8Array(fw * fh * 4);
  const haloCol = mixRgb(DAY.sunflower, NIGHT.plateGreen, 0.32);
  const stamp2x2 = (cx, cy, col) => {
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) setPx(ff, fw, fh, cx + dx, cy + dy, col[0], col[1], col[2], 255);
  };
  stamp2x2(6, 6, DAY.sunflower);
  stamp2x2(4, 4, haloCol);
  stamp2x2(8, 4, haloCol);
  stamp2x2(4, 8, haloCol);
  stamp2x2(8, 8, haloCol);
  await sharp(ff, { raw: { width: fw, height: fh, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'footer-firefly.png'));

  // Standalone drifting riso clouds (day & night): free-floating 2px Bayer cumulus towers for smooth L→R sky motion!
  const driftingClouds = [
    { kind: 1, w: 420, h: 160, towers: [[0.32, 0.80, 0.14], [0.64, 0.72, 0.13]], floor: 0.28, seed: 81 },
    { kind: 2, w: 340, h: 140, towers: [[0.40, 0.82, 0.14], [0.70, 0.64, 0.13]], floor: 0.28, seed: 94 },
    { kind: 3, w: 260, h: 108, towers: [[0.46, 0.78, 0.15]], floor: 0.26, seed: 109 },
  ];
  for (const spec of driftingClouds) {
    const bank = growCloudBank(Math.round(spec.w / 2), Math.round(spec.h / 2), {
      towers: spec.towers,
      floor: spec.floor,
      seed: spec.seed,
    });
    for (const [state, ramp] of [['day', DAY.cloudRamp], ['night', NIGHT.cloudRamp]]) {
      const buf = new Uint8Array(spec.w * spec.h * 4);
      stampCloud(buf, spec.w, spec.h, bank, 0, 0, ramp, {
        haze: 0.26,
        open: { l: 1, r: 1, t: 1, b: 1 },
        seed: spec.seed + 7,
      });
      await sharp(buf, { raw: { width: spec.w, height: spec.h, channels: 4 } })
        .png({ compressionLevel: 9 })
        .toFile(path.join(OUT, `footer-cloud-${spec.kind}-${state}.png`));
    }
  }
  console.log('[footer-art] printed 6 standalone drifting Bayer riso clouds (3 shapes × day/night)');

  await printNativeButterflies();
}

for (const f of readdirSync(OUT)) {
  if (f.startsWith('footer-meadow-') || f.startsWith('footer-v3-') || f.startsWith('footer-bf-') || f.startsWith('footer-cloud-') || f === 'footer-iris-bloom.png') {
    rmSync(path.join(OUT, f), { force: true });
  }
}

await printSharedSprites();

const emitted = [];
for (const b of BUCKETS) emitted.push(await renderBucket(b));

const ts = `// Generated by scripts/footer-art.mjs — do not hand-edit.
// Exact 1:1 CSS-px riso print bucket dimensions, measured crest summits, pull/overlap geometry,
// --iris-path clearance, --iris-cap, --ring-max, tuft height and firefly anchors.

export type FooterBucket = {
  readonly id: string;
  readonly mode: 'mobile' | 'desktop';
  readonly tier: 'mobile' | 'tablet' | 'desktop';
  readonly maxW: number | null;
  readonly w: number;
  readonly h: number;
  readonly overlap: number;
  readonly pull: number;
  readonly saddleRidgeY: number;
  readonly tuftH: number;
  readonly irisCap: number;
  readonly irisPath: number;
  readonly ringMax: number;
  readonly leftSummit: { readonly x: number; readonly y: number };
  readonly rightSummit: { readonly x: number; readonly y: number };
  readonly fireflies: readonly (readonly [number, number])[];
};

export const FOOTER_BUCKETS: readonly FooterBucket[] = ${JSON.stringify(emitted, null, 2)} as const;
`;
writeFileSync(path.join(root, 'src/footerScene.ts'), ts);

// ── Emit src/footerBuckets.css (single source of truth for 1:1 fixed-pitch CSS vars!) ──
const bucketVars = (b) => {
  const ffs = b.fireflies.map(([x, y], i) => `  --ff-${i}-x: ${x}px; --ff-${i}-y: ${y}px;`).join('\n');
  return [
    `  --scene-w: ${b.w}px;`,
    `  --scene-h: ${b.h}px;`,
    `  --scene-overlap: ${b.overlap}px;`,
    `  --scene-pull: ${b.pull}px;`,
    `  --tuft-h: ${b.tuftH}px;`,
    `  --iris-cap: ${b.irisCap}px;`,
    `  --iris-path: ${b.irisPath}px;`,
    `  --ring-max: ${b.ringMax}px;`,
    ffs,
  ].join('\n');
};
const largest = emitted.find((b) => b.maxW === null);
const descending = emitted.filter((b) => b.maxW !== null).sort((a, b) => b.maxW - a.maxW);
const bucketCss = [
  '/* Generated by scripts/footer-art.mjs — do not hand-edit. */',
  `[data-foot-stage] {\n${bucketVars(largest)}\n}`,
  ...descending.map((b) => `@media (max-width: ${b.maxW}px) {\n  [data-foot-stage] {\n${bucketVars(b)}\n  }\n}`),
  '',
].join('\n');
writeFileSync(path.join(root, 'src/footerBuckets.css'), bucketCss);
console.log('[footer-art] wrote src/footerScene.ts & src/footerBuckets.css');
