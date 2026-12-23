// The black thread on the testimonials' wall (voices-client.ts): one dry brushstroke across all the
// pages, whose end meets its beginning, so the last page turns to the first without a break. It's the
// brush the wall's other marks were printed with (public/art/doodles/mark-*), drawn here instead of kept as
// a picture, because its line has to pass between the title and the cards at every width. Each page
// has its own canvas and paints its own stretch of the one line.
export type Point = [x: number, y: number];
export type Line = {
  pts: Float32Array;
  /** Where each page's stretch starts, and where the last one ends. */
  starts: number[];
  page: number;
  thick: number;
};

const STEP = 3; // px from one point of the line to the next
const BRISTLES = 46;
const LAG = 18; // how far a bristle can trail behind the brush, in points

// The same scattered numbers every time, so the thread never changes between visits.
const jitter = (a: number, b: number) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x: number, y: number, seed: number) => {
  const i = Math.floor(x), j = Math.floor(y);
  let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const at = (a: number, b: number) => jitter(a + seed * 7919, b + seed);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
};

/** One smooth line through every page's points, each page's in its own px. It closes on itself: the
 *  first page's first point is where the last page ends. */
export function lineThrough(pages: Point[][], page: number, thick: number): Line {
  const all: Point[] = pages.flatMap((points, i) => points.map(([x, y]): Point => [x + i * page, y]));
  const n = all.length, round = pages.length * page;
  const at = (i: number): Point => {
    const k = ((i % n) + n) % n;
    return [all[k][0] + ((i - k) / n) * round, all[k][1]];
  };
  const pts: number[] = [], starts: number[] = [];
  let next = 0, turn = 0;
  for (let i = 0; i < n; i++) {
    if (i === next) {
      starts.push(pts.length / 2);
      next += pages[turn++]?.length ?? 0;
    }
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // Centripetal spacing, so close points don't make it swing out and a loop stays round.
    const gap = (p: Point, q: Point) => Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1])) ** 0.5;
    const t1 = gap(a, b), t2 = t1 + gap(b, c), t3 = t2 + gap(c, d);
    const steps = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
    for (let k = 0; k < steps; k++) {
      const t = t1 + ((t2 - t1) * k) / steps;
      for (const j of [0, 1] as const) {
        const A1 = (a[j] * (t1 - t) + b[j] * t) / t1;
        const A2 = (b[j] * (t2 - t) + c[j] * (t - t1)) / (t2 - t1);
        const A3 = (c[j] * (t3 - t) + d[j] * (t - t2)) / (t3 - t2);
        const B1 = (A1 * (t2 - t) + A2 * t) / t2;
        const B2 = (A2 * (t3 - t) + A3 * (t - t1)) / (t3 - t1);
        pts.push((B1 * (t2 - t) + B2 * (t - t1)) / (t2 - t1));
      }
    }
  }
  starts.push(pts.length / 2);
  return { pts: Float32Array.from(pts), starts, page, thick };
}

/** Paints one page's stretch, a bit more at a time. `back` starts it from its far end. */
export function painter(ctx: CanvasRenderingContext2D, line: Line, page: number, ink: CanvasPattern | string, back = false) {
  const { pts, starts, thick } = line;
  const n = pts.length / 2, from = starts[page] - LAG, to = starts[page + 1] + LAG, len = to - from;
  const round = (starts.length - 1) * line.page, left = page * line.page;
  const xy = (i: number): Point => {
    const k = ((i % n) + n) % n;
    return [pts[k * 2] + ((i - k) / n) * round - left, pts[k * 2 + 1]];
  };
  // Beside the line: every bristle keeps its own distance from its middle.
  const beside = (i: number, o: number): Point => {
    const [ax, ay] = xy(i - 3), [bx, by] = xy(i + 3), [x, y] = xy(i), l = Math.hypot(bx - ax, by - ay) || 1;
    const w = o * thick * (0.94 + 0.05 * Math.sin(i * 0.05) + 0.2 * (noise(i / 60, 0.5, 9) - 0.5) + 0.1);
    return [x - ((by - ay) / l) * w, y + ((bx - ax) / l) * w];
  };
  /** Wet at the edges of the page, so it meets the next one whole; running dry in the middle. */
  const dryness = (i: number) => 0.13 + 0.27 * Math.sin(Math.PI * Math.max(0, Math.min(1, (i - from) / len))) ** 1.4;
  const bristles = Array.from({ length: BRISTLES }, (_, k) => {
    const o = (k + jitter(k, 1)) / BRISTLES - 0.5;
    return { o, wide: (1.05 + jitter(k, 2)) * (thick / 40), alpha: 0.72 + jitter(k, 3) * 0.28, lag: jitter(k, 4) ** 2 * LAG, done: 0 };
  });
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  return (share: number) => {
    const head = share * (len + LAG);
    const hairs: number[][] = [];
    bristles.forEach((b, k) => {
      const upTo = Math.min(len, Math.floor(head - b.lag));
      if (upTo <= b.done) return;
      ctx.beginPath();
      let down = false;
      for (let u = Math.max(0, b.done - 2); u <= upTo; u += 2) {
        const i = back ? to - u : from + u;
        const wet = noise(i / 24, k / 2.2, 11) * 0.6 + noise(i / 84, k / 7, 15) * 0.4;
        if (wet < dryness(i) + 0.1 * Math.abs(b.o)) {
          down = false;
          continue;
        }
        const [x, y] = beside(i, b.o);
        if (down) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        down = true;
        // The paper's fibres draw a little ink sideways, more where a hand went over it.
        const rubbed = noise(i / 70, 3.5, 21) > 0.66;
        if (jitter(i, k + 60) < (rubbed ? 0.26 : 0.07)) hairs.push([x, y, (jitter(i, k + 90) - 0.5) * (rubbed ? 17 : 10) * (thick / 40)]);
      }
      ctx.globalAlpha = b.alpha;
      ctx.lineWidth = b.wide;
      ctx.stroke();
      b.done = upTo;
    });
    ctx.globalAlpha = 0.13;
    ctx.lineWidth = 1.3 * (thick / 40);
    ctx.beginPath();
    for (const [x, y, w] of hairs) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + w * 0.05);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
}
