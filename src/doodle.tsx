// The hand-drawn pieces the testimonials, the sponsor's journal, the stars and the download page
// share: the drawings (public/art/doodles), paper torn by hand, a pen line that wanders, a
// highlighter and a butterfly. Everything is seeded, as pen.tsx's marks are, so it always
// looks the same. Their styles are in sections.css.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { CSSProperties } from 'react';
import { stamped } from './parts';
import { rng, svgUrl } from './pen';

type Point = [number, number];
const n1 = (n: number) => n.toFixed(1);

/** A doodle's address, stamped with its contents like every picture cached for a week. */
export const doodleSrc = (name: string) => stamped(`/art/doodles/${name}.webp`);
/** A WebP with an alpha channel says its own size in its first bytes, so the page can keep its place while it loads. */
function sizeOf(name: string) {
  const head = readFileSync(path.resolve(import.meta.dirname ?? '.', '../public/art/doodles', `${name}.webp`)).subarray(0, 30);
  if (head.toString('latin1', 12, 16) !== 'VP8X') throw new Error(`${name}.webp doesn't say its size where it should`);
  return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 };
}
/** One of the printed doodles. Decoration, unless it's given an `alt`. `now` is for the ones on the first screen;
 *  `sizes` for a big one that has a half-size copy (`<name>-s`) for phones. */
export function Doodle({ name, className, alt = '', now = false, sizes }: { name: string; className?: string; alt?: string; now?: boolean; sizes?: string }) {
  const size = sizeOf(name);
  const set = sizes && { srcSet: `${doodleSrc(`${name}-s`)} ${sizeOf(`${name}-s`).width}w, ${doodleSrc(name)} ${size.width}w`, sizes };
  return <img className={className} {...set} src={doodleSrc(name)} alt={alt} {...size} loading={now ? 'eager' : 'lazy'} decoding="async" />;
}

/** A sheet torn by hand on every side: `depth` is how far a tear runs in, `step` how often it turns. */
export function torn(seed: number, depth = 7, step = 5) {
  const r = rng(seed);
  const j = () => n1(r() * depth);
  const p: string[] = [];
  for (let i = 0; i <= 100; i += step) p.push(`${i}% ${j()}px`);
  for (let i = step; i <= 100; i += step * 1.6) p.push(`calc(100% - ${j()}px) ${n1(i)}%`);
  for (let i = 100; i >= 0; i -= step) p.push(`${i}% calc(100% - ${j()}px)`);
  for (let i = 100 - step; i > 0; i -= step * 1.6) p.push(`${j()}px ${n1(i)}%`);
  return `polygon(${p.join(',')})`;
}

/** A line between points that wanders the way a hand does: `amp` how far off, `every` how often. */
export function wander(seed: number, points: Point[], amp: number, every: number) {
  const r = rng(seed);
  const o: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / every));
    for (let k = 0; k < n; k++) {
      const e = k ? 1 : 0.35;
      o.push([x0 + ((x1 - x0) * k) / n + (r() - 0.5) * amp * e, y0 + ((y1 - y0) * k) / n + (r() - 0.5) * amp * e]);
    }
  }
  o.push(points[points.length - 1]);
  let d = `M${n1(o[0][0])},${n1(o[0][1])}`;
  for (let i = 1; i < o.length; i++) d += `Q${n1(o[i - 1][0])},${n1(o[i - 1][1])} ${n1((o[i - 1][0] + o[i][0]) / 2)},${n1((o[i - 1][1] + o[i][1]) / 2)}`;
  return `${d}L${n1(o[o.length - 1][0])},${n1(o[o.length - 1][1])}`;
}

/** The highlighter run along a line of words, gone over three times. */
export function highlighter(seed: number) {
  const r = rng(seed);
  let o = '';
  for (let k = 0; k < 3; k++) {
    const y = 26 + k * 24;
    o += `<path d='M${n1(-1 + r() * 3)},${n1(y + r() * 7)}Q${n1(30 + r() * 30)},${n1(y - 5 + r() * 10)} ${n1(97 + r() * 4)},${n1(y + r() * 7)}' stroke='rgb(255,190,46)' stroke-opacity='${n1(0.5 + r() * 0.3)}' stroke-width='${n1(27 + r() * 5)}' fill='none'/>`;
  }
  return svgUrl('0 0 100 100', o);
}

/** The butterfly: gold in marker, or blue in the journal's pen and watercolour. Its wings beat while it
 *  flies and open and close slowly once it has landed (`data-landed` on its flier). */
export function Butterfly({ kind }: { kind: 'ink' | 'gold' }) {
  const [wings, body] = kind === 'ink' ? ['ink-wings', 'ink-body'] : ['butterfly-gold', 'butterfly-body'];
  return (
    <span className="doo-fly">
      <Doodle name={wings} className="doo-wings" now />
      <Doodle name={body} now />
    </span>
  );
}

/** Seven stars drawn by hand: four in one unbroken line, three filled in. */
export const starMasks = Array.from({ length: 7 }, (_, k) => {
  const r = rng(300 + k);
  const line: Point[] = [0, 2, 4, 1, 3, 0].map((i) => {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2 + (r() - 0.5) * 0.35;
    const d = 8.6 + (r() - 0.5) * 4;
    return [12 + Math.cos(a) * d, 12 + Math.sin(a) * d];
  });
  const rim: Point[] = Array.from({ length: 11 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + (r() - 0.5) * 0.25;
    const d = (i % 2 ? 4.6 : 9.6) + (r() - 0.5) * 2.6;
    return [12 + Math.cos(a) * d, 12 + Math.sin(a) * d];
  });
  return svgUrl(
    '0 0 24 24',
    k < 4 ? `<path d='${wander(k + 1, line, 1.1, 5)}' fill='none' stroke='black' stroke-width='${1.5 + (k % 2) * 0.5}' stroke-linecap='round'/>` : `<path d='${wander(k + 1, rim, 0.9, 5)}Z'/>`,
  );
});

/** CSS custom properties, which React's types don't know. */
export const vars = (v: Record<`--${string}`, string | number>) => v as CSSProperties;
