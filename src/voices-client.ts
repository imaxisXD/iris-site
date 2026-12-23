// The testimonials turn like pages on one long wall (Voices.tsx), and a black thread runs along it from page to page
// (thread.ts). Without this, every card is there one under another (sections.css, .voices).
import { swipes } from './swipes';
import { whenSeen } from './flier';
import { lineThrough, painter, type Line, type Point } from './thread';

/* ─────────────────────────────────────────────────────────
 * TURNING A PAGE (an arrow, ← →, a swipe, or a sideways scroll)
 *     0ms   the wall starts to slide, cards and thread together, on a spring that can be caught
 *           and turned round at any moment
 *     0ms   the brush carries on from the edge into the page coming in, and paints its stretch
 *  ~600ms   the page is there
 *  1300ms   the thread has reached the page's far edge
 * The last page's thread ends where the first one's starts, so it goes round and round.
 * The first page's is painted when the section is first seen. Reduce Motion: no slide, no painting.
 * ───────────────────────────────────────────────────────── */
const SPRING = 8.6; // how hard the wall is pulled to its place
const PAINT = { first: 1700, next: 1300 };
const INK = 'rgb(42 26 22)';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const section = document.querySelector<HTMLElement>('[data-voices]');
if (section) {
  const $$ = <T extends HTMLElement>(sel: string) => [...section.querySelectorAll<T>(sel)];
  const pages = $$('[data-voices-page]');
  const sheets = $$('[data-voices-sheet]');
  const stage = section.querySelector<HTMLElement>('[data-voices-stage]')!;
  const now = section.querySelector<HTMLElement>('[data-voices-now]')!;
  const N = pages.length;
  const wrap = (i: number) => ((i % N) + N) % N;

  // ── Where the thread goes ──
  type Box = { l: number; t: number; r: number; b: number };
  const box = (el: HTMLElement): Box => {
    let l = 0, t = 0;
    for (let e: HTMLElement | null = el; e && e !== section; e = e.offsetParent as HTMLElement | null) (l += e.offsetLeft), (t += e.offsetTop);
    return { l, t, r: l + el.offsetWidth, b: t + el.offsetHeight };
  };
  /** Round part of an oval, from one angle to another (0 is its right, 90 its foot), leaning by `tilt`; `grow` widens it on the way. */
  const loop = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, tilt = 0, grow = 0): Point[] => {
    const n = Math.round(Math.abs(to - from) / 36), lean = (tilt * Math.PI) / 180;
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = ((from + ((to - from) * i) / n) * Math.PI) / 180, wide = 1 + (grow * i) / n, x = Math.cos(t) * rx * wide, y = Math.sin(t) * ry * wide;
      return [cx + x * Math.cos(lean) - y * Math.sin(lean), cy + x * Math.sin(lean) + y * Math.cos(lean)];
    });
  };
  /** The way through each page, from its left edge: round the title, behind the cards, a loop where there's room. */
  function route(W: number): Point[][] {
    const heading = section!.querySelector<HTMLElement>('[data-voices-title] > *')!;
    const title = box(heading);
    title.r = title.l + Math.max(...[...heading.children].map((c) => { const r = document.createRange(); r.selectNodeContents(c); return r.getBoundingClientRect().right - heading.getBoundingClientRect().left; }));
    const [[a, b], [c, d], [g, h], [e]] = pages.map((p) => [...p.querySelectorAll<HTMLElement>('li')].map(box));
    const arrows = box(section!.querySelector<HTMLElement>('[data-voices-turn]')!).t;
    const top = Math.max(26, title.t * 0.46); // where it comes in, over the title, and goes out again
    if (W <= 760) {
      const r = Math.max(23, Math.min(56, (W - title.r) * 0.3)), cx = W - r - Math.max(20, W * 0.055), mid = (a.b + b.t) / 2, low = (c.b + d.t) / 2, gap = (g.b + h.t) / 2, up = title.t + (title.b - title.t) * 0.3;
      const hr = Math.max(22, Math.min(r * 0.86, (arrows - h.b) * 0.42)), hx = W - hr - Math.max(24, W * 0.07); // page 3: a loop hung from its second card, beside the arrows
      return [
        [[0, top], [W * 0.2, top - 7], [W * 0.44, top + 3], ...loop(cx, top + r * 0.78, r, r * 0.86, 112, -200), [cx - r * 0.5, top + r * 2.3], [cx, a.t + 46], [W * 0.74, (a.t + a.b) / 2], [W * 0.7, a.b - 22], [W * 0.84, mid + 5]],
        [[0, mid], [W * 0.14, mid + 6], [W * 0.32, c.b - 34], [W * 0.55, (c.t + c.b) / 2], [cx - r * 0.7, c.t + 12], ...loop(cx, up, r * 0.86, r * 1.05, 44, -222), [cx + r * 0.72, c.t + 6], [W * 0.88, (c.t + c.b) / 2], [W * 0.7, c.b - 34], [W * 0.82, low + 4]],
        [[0, low], [W * 0.13, low + 5], [W * 0.33, h.t + 40], [W * 0.56, (h.t + h.b) / 2], [hx - hr * 0.86, h.b - 14], ...loop(hx, h.b + hr * 1.12 + 14, hr, hr * 0.94, -44, 222), [hx + hr * 0.8, h.b - 14], [W * 0.86, (h.t + h.b) / 2], [W * 0.82, h.t + 34], [W * 0.9, gap + 3]],
        [[0, gap], [W * 0.16, gap - 4], [W * 0.34, e.b - 40], [W * 0.54, (e.t + e.b) / 2], [cx - r * 1.25, e.t + 24], ...loop(cx - r * 0.3, up + r * 0.1, r * 0.9, r * 0.8, 180, 590, 0, 0.3)],
      ];
    }
    // `k` shrinks a loop with the room beside the title.
    const k = Math.max(0.52, Math.min(1.15, (W - title.r) / 780));
    const out = top + 386 * k;
    const mid = (title.b + d.t) / 2, s = Math.min(1, c.l / 520); // page 2: left of its first card, under the title
    const low = Math.min(c.b + 92, d.b - 30);
    const q = Math.min(1.12, (W - g.r) / 690), foot = h.t - 62 * q; // page 3: two loops, as if it were writing, in the room beside its first card
    // Then down past the second card's side, or behind it where the edge of the page is too near.
    const past: Point[] = W - h.r > 120 ? [[h.r + (W - h.r) * 0.3, h.t + 26], [h.r + (W - h.r) * 0.62, (h.t + low) / 2 + 20]] : [[h.r - 84, h.t + 44], [h.r - 62, (h.t + low) / 2 + 18], [h.r - 14, low - 8]];
    const R = 88 * k, X = Math.max(e.r + R * 1.5, W - 440 * k), Y = top + 146 * k; // page 4: over its second card
    return [
      [[0, top], [title.l + 20, top - 9], [(title.l + title.r) / 2, top + 3], [title.r - 10, top + 20], [W - 470 * k, top + 98 * k], [W - 300 * k, top + 134 * k], ...loop(W - 152 * k, top + 64 * k, 98 * k, 64 * k, 92, -176, -22), [W - 232 * k, top + 178 * k], [W - 172 * k, top + 270 * k], [W - 76 * k, top + 344 * k]],
      [[0, out], [90 * s, mid + 74 * s], ...loop(250 * s, mid - 14 * s, 96 * s, 74 * s, 78, -196, -16), [212 * s, mid + 118 * s], [330 * s, d.t + 40], [d.r - 60, d.t + 90], [d.r + (W - d.r) * 0.2, low + 28], [d.r + (W - d.r) * 0.46, low - 6], [d.r + (W - d.r) * 0.74, low + 22]],
      [[0, low + 6], [W * 0.09, low + 26], [W * 0.21, low - 4], [g.r - 150, g.b - 70], [g.r + 20, foot + 8], [g.r + 150 * q, foot + 16 * q], ...loop(g.r + 262 * q, foot - 112 * q, 104 * q, 128 * q, 74, -232, 14), [g.r + 318 * q, foot + 6 * q], [g.r + 420 * q, foot + 14 * q], ...loop(g.r + 500 * q, foot - 58 * q, 66 * q, 74 * q, 66, -226, 12), [g.r + 560 * q, foot + 10 * q], ...past],
      [[0, low + 6], [W * 0.08, low + 14], [W * 0.2, e.b + 74], [W * 0.31, e.b + 26], [e.r - 60, e.b - 60], [e.r + 16, Y + R * 1.7], ...loop(X, Y, R, R * 0.92, 112, -262, -8), [X + R * 1.75, Y + R * 0.62], [W - 78 * k, top + 34 * k]],
    ];
  }

  // ── Painting it ──
  type Sheet = { paint?: (share: number) => void; at: number; ms: number; back: boolean; share: number };
  const painted: Sheet[] = pages.map(() => ({ at: 0, ms: PAINT.next, back: false, share: -1 }));
  let line: Line | null = null, W = 0, H = 0, ink: HTMLCanvasElement | string = INK;
  /** The dark ink's own tile, so the thread is printed like everything else on the page. */
  const tile = new Image();
  tile.src = '/tex/ink-dark.png';
  const inked = tile.decode().then(() => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!;
    c.width = c.height = 210;
    g.fillStyle = INK;
    g.fillRect(0, 0, 210, 210);
    g.drawImage(tile, 0, 0, 210, 210);
    ink = c;
  }, () => {});
  const ready = (i: number, back: boolean) => {
    const canvas = sheets[i].querySelector('canvas') ?? sheets[i].appendChild(document.createElement('canvas'));
    const dpr = Math.min(devicePixelRatio || 1, W <= 760 ? 2 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const g = canvas.getContext('2d')!;
    g.scale(dpr, dpr);
    painted[i].paint = painter(g, line!, i, typeof ink === 'string' ? ink : g.createPattern(ink, 'repeat')!, back);
    painted[i].back = back;
  };
  const start = (i: number, back: boolean, ms: number) => {
    if (!line || painted[i].share >= 0) return;
    ready(i, back);
    Object.assign(painted[i], { at: performance.now(), ms, share: 0 });
    run();
  };
  const measure = () => {
    if (section.clientWidth === W && section.clientHeight === H) return;
    W = section.clientWidth;
    H = section.clientHeight;
    line = lineThrough(route(W), W, W <= 760 ? Math.max(24, W * 0.054) : Math.max(30, Math.min(42, W * 0.029)));
    painted.forEach((p, i) => {
      if (p.share < 0) return;
      ready(i, p.back);
      p.paint!(p.share);
    });
    place();
  };

  // ── Turning ──
  // `pos` counts pages and never stops counting: 4 is the first page again, reached from the last.
  let pos = 0, vel = 0, goal = 0, held = false, frame = 0, last = 0, seen = false;
  const place = () => {
    for (let i = 0; i < N; i++) {
      const off = wrap(i - pos + N / 2) - N / 2, on = Math.abs(off) < 0.999;
      for (const el of [pages[i], sheets[i]]) {
        el.style.transform = off ? `translate3d(${off * W}px,0,0)` : 'none';
        el.style.visibility = on ? '' : 'hidden';
      }
      if (on && seen) start(i, off < 0, PAINT.next);
    }
  };
  const tick = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    let busy = false;
    if (!held && (pos !== goal || vel)) {
      for (let k = 0; k < 4; k++) {
        vel += (SPRING * SPRING * (goal - pos) - 2 * SPRING * vel) * (dt / 4);
        pos += vel * (dt / 4);
      }
      if (Math.abs(goal - pos) < 0.0004 && Math.abs(vel) < 0.01) (pos = goal), (vel = 0);
      else busy = true;
      place();
    }
    for (const p of painted) {
      if (p.share < 0 || p.share >= 1) continue;
      const u = Math.max(0, Math.min(1, (t - p.at) / p.ms)); // a frame's clock can be a little behind the one it was started by
      p.share = u < 1 ? 1 - (1 - u) ** 1.9 : 1;
      p.paint!(p.share);
      busy ||= p.share < 1;
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  };
  function run() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  const settle = () => {
    const shown = wrap(goal);
    pages.forEach((p, i) => { p.inert = i !== shown; });
    if (now.textContent !== String(shown + 1)) now.textContent = String(shown + 1);
  };
  const turn = (to: number) => {
    goal = to;
    settle();
    if (!still) return run();
    pos = goal;
    place();
  };
  for (const b of $$('[data-voices-turn]')) b.addEventListener('click', () => turn(goal + Number(b.dataset.voicesTurn)));
  section.addEventListener('keydown', (e) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    turn(goal + by);
  });

  // Dragged by a finger or the pointer: the wall stays under it, and a flick is enough to turn.
  let drag: { id: number; x: number; y: number; from: number; on: boolean; track: [number, number][] } | null = null, dragged = false;
  stage.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.button || !e.isPrimary) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, on: false, track: [] };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.on = held = dragged = true;
      drag.x = e.clientX;
      drag.from = pos;
      vel = 0;
      stage.setPointerCapture(e.pointerId);
      stage.toggleAttribute('data-dragging', true);
      return;
    }
    drag.track.push([e.timeStamp, e.clientX]);
    pos = Math.max(goal - 1, Math.min(goal + 1, drag.from - dx / W));
    if (!still) place();
  });
  const drop = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { on, track } = drag;
    drag = null;
    if (!on) return;
    held = false;
    stage.toggleAttribute('data-dragging', false);
    const recent = track.filter(([t]) => e.timeStamp - t < 90), [t0, x0] = recent[0] ?? [e.timeStamp, e.clientX];
    vel = e.timeStamp - t0 > 8 ? Math.max(-6, Math.min(6, (-(e.clientX - x0) / W / (e.timeStamp - t0)) * 1000)) : 0;
    const moved = pos - goal;
    turn(goal + (e.type !== 'pointercancel' && (Math.abs(moved) > 0.3 || (Math.abs(vel) > 0.35 && vel * moved > 0)) ? Math.sign(moved) : 0));
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  // The card under a drag isn't opened by it, nor picked up as a link.
  stage.addEventListener('click', (e) => { if (dragged) e.preventDefault(), e.stopPropagation(), (dragged = false); }, true);
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  // Two fingers sideways on a trackpad: one page a swipe, however long it goes on gliding.
  const swiped = swipes();
  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const by = swiped(e.deltaX, e.timeStamp);
    if (by) turn(goal + by);
  }, { passive: false });

  settle();
  measure();
  new ResizeObserver(measure).observe(section);
  void Promise.all([inked, document.fonts.ready]).then(() => {
    W = 0;
    measure();
    if (still) {
      pages.forEach((_, i) => { ready(i, false); painted[i].share = 1; painted[i].paint!(1); });
      seen = true;
    } else whenSeen(section, 0.25, () => { start(0, false, PAINT.first); seen = true; place(); });
  });
}
