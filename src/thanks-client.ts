// The motion of the sponsor's jar and the night sky (Thanks.tsx). Everything rests finished in the
// HTML, so without this, or with Reduce Motion, nothing is missing.
import { flier, OUT, rand, wait, whenSeen, type Flight, type Spot } from './flier';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const span = (className: string, css = '') => {
  const el = document.createElement('span');
  el.className = className;
  el.style.cssText = css;
  return el;
};

/** Nothing moves while it's off the screen (sections.css, [data-resting]). */
function restOffScreen(el: HTMLElement) {
  const seen = { now: false };
  new IntersectionObserver(
    ([e]) => {
      seen.now = e.isIntersecting;
      el.toggleAttribute('data-resting', !seen.now);
    },
    { threshold: 0.02 },
  ).observe(el);
  return seen;
}

/* ─────────────────────────────────────────────────────────
 * SPONSOR: a butterfly brings a coin to the mended jar a flower grows in
 *
 * When the jar is nearly half on screen, once:
 *     0ms   it flies in from the right with a coin, up and over
 *  1700ms   it's over the jar; the coin lets go 130ms later
 *  +620ms   the coin tumbles in past the leaf, behind the tape, lands on the heap and bounces; the
 *           heap splashes, the jar gives a little and the flower starts
 *           meanwhile the butterfly crosses in front of the stem and settles on the jar's shoulder
 *
 * Pointing at a button: it comes for a coin from that button, the cat or the cup on it hops as it
 * takes one, and it does it all again. (The hearts and the steam are sections.css, .fund-puff.)
 * ───────────────────────────────────────────────────────── */
for (const fund of still ? [] : document.querySelectorAll<HTMLElement>('[data-fund]')) {
  const get = <T extends HTMLElement>(name: string) => fund.querySelector<T>(`[data-fund-${name}]`)!;
  const scene = get('scene'), held = get('held'), coins = get('coins'), jar = get('jar'), bloom = get('bloom'), splash = get('splash');
  const coin = get<HTMLTemplateElement>('coin').content.firstElementChild!;
  // In the scene's own 340 × 665 (sections.css, .fund-scene).
  const PERCH: Spot = { x: 98, y: 306, tilt: -14 };
  const OVER: Spot = { x: 262, y: 196 };
  /** Where each coin comes to rest: along the heap, and how high on it. */
  const RESTS = [[232, -8], [176, 0], [262, 2], [206, -13], [152, 3], [238, -17]];
  const FLOOR = 583, RIM = 318;
  const FALL_MS = 620;
  const bug = flier(get('flier'), { x: 640, y: 40 });
  let busy = false, dropped = 0;
  const hold = (on: boolean) => { held.style.opacity = on ? '1' : '0'; };

  const drop = async () => {
    const [rx, ry] = RESTS[dropped++ % RESTS.length];
    const c = coin.cloneNode(true) as HTMLElement;
    const faces = [...c.children] as HTMLElement[];
    const show = (k: number) => faces.forEach((f, i) => { f.style.opacity = i === k ? '1' : '0'; });
    if (coins.children.length >= RESTS.length) coins.firstElementChild!.remove();
    coins.append(c);
    hold(false);
    // From the butterfly's feet down to the heap; once it's in the jar it's seen through the glass.
    const x0 = OVER.x, y0 = OVER.y + 47, floor = FLOOR + ry, turn = rand(76, 104), t0 = performance.now();
    show(0);
    await new Promise<void>((done) => {
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / FALL_MS), y = y0 + (floor - y0) * t * t;
        show([0, 1, 2, 1][Math.floor(t * 9) % 4]);
        if (y > RIM) c.style.opacity = '.82';
        c.style.transform = `translate(${x0 + (rx - x0) * t}px,${y}px) rotate(${t * t * turn}deg)`;
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
    show(2);
    const lie = (y: number, r: number) => `translate(${rx}px,${floor + y}px) rotate(${r}deg)`;
    c.style.transform = lie(0, turn);
    c.animate([lie(0, turn), lie(-16, turn - 16), lie(0, turn), lie(-4, turn + 5), lie(0, turn)].map((transform) => ({ transform })), { duration: 420, easing: 'ease-out' });
    splash.style.left = `${rx}px`;
    splash.animate([{ opacity: 1, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.55 }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 380, easing: OUT });
    jar.animate([{ transform: 'none' }, { transform: 'scale(1.018,.982)' }, { transform: 'scale(.994,1.008)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    bloom.animate([{ transform: 'none' }, { transform: 'scale(1.045) rotate(3deg)', offset: 0.32 }, { transform: 'scale(.99) rotate(-1deg)', offset: 0.68 }, { transform: 'none' }], { duration: 760, delay: 90, easing: 'ease-out' });
  };

  const deliver = async (way: Flight, fetch?: () => Promise<void>) => {
    if (busy) return;
    busy = true;
    bug.takeOff();
    await fetch?.();
    await bug.fly({ ...OVER, tilt: -4 }, way);
    await wait(130);
    drop();
    await bug.fly({ x: OVER.x + 18, y: OVER.y - 34, tilt: 6 }, { ms: 260, flutter: 0 });
    await bug.fly(PERCH, { ms: 760, bow: 40, flutter: 6 });
    bug.land();
    busy = false;
  };

  bug.takeOff();
  hold(true);
  restOffScreen(fund);
  whenSeen(scene, 0.45, () => {
    // The turning coin's other two faces, so they're here before the first one falls.
    for (const f of coin.querySelectorAll('img')) new Image().src = f.src;
    deliver({ ms: 1700, by: [[520, -90], [330, -40]] });
  });
  if (pointer)
    for (const a of get('give').querySelectorAll('a'))
      a.addEventListener('pointerenter', () => {
        // Up the page's open right side to the buttons and back. Where they're under the jar's page
        // or across the note from it, it stays put, off the words.
        const s = scene.getBoundingClientRect(), b = a.getBoundingClientRect(), k = s.width / scene.offsetWidth;
        if (b.bottom > s.top || b.right < s.left) return;
        const at = { x: (b.left + b.width / 2 - s.left) / k, y: (b.bottom - s.top) / k + 26 };
        deliver({ ms: 900, by: [[at.x + 20, at.y + 90], [330, 60]] }, async () => {
          await bug.fly(at, { ms: 900, by: [[330, 330], [370, 60]] });
          hold(true);
          a.querySelector('[data-fund-prop]')!.animate([{ translate: '0 0' }, { translate: '0 -6px', easing: 'ease-in' }, { translate: '0 0' }], { duration: 300, easing: OUT });
          held.animate([{ transform: 'translateY(-26px) scale(.8)' }, { transform: 'none' }], { duration: 200, easing: OUT });
          await wait(180);
        });
      });
}

/* ─────────────────────────────────────────────────────────
 * STARS
 *
 * When 40% of the sky is on screen, once: it's dark; the Milky Way comes up and the number climbs
 * from 0 as the stars come out, one for each, over 2700ms. Then they glimmer, each at its own pace,
 * the galaxy drifts, and every 2 to 5 seconds one of the stars you're looking at brightens (520ms),
 * slips away and burns out; a few seconds later it's back in its place, so the sky still holds one
 * per person. They all go one way, the way the galaxy drifts: down and to the right, and none
 * crosses the words. Pointing at the button lets six go, one after another.
 * ───────────────────────────────────────────────────────── */
const sky = document.querySelector<HTMLElement>('[data-stars]');
// The Milky Way's pictures and the marks behind the testimonials, sent for once they're a couple of
// screens away (sections.css, [data-held]).
const near = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    near.unobserve(e.target);
    delete (e.target as HTMLElement).dataset.held;
  }
}, { rootMargin: '1600px 0px' });
for (const el of document.querySelectorAll('.doo[data-held]')) near.observe(el);
if (sky && !still) {
  const COUNT_MS = 2700;
  const WAY = 28; // degrees below level
  const total = Number(sky.dataset.stars);
  const all = [...sky.querySelectorAll<HTMLElement>('[data-star-one]')];
  const dotOf = (s: HTMLElement) => s.lastElementChild as HTMLElement; // a bright one's halo comes first
  const count = sky.querySelector<HTMLElement>('[data-stars-count]')!;
  const falling = sky.querySelector<HTMLElement>('[data-stars-falling]')!;
  const words = [...sky.querySelector('[data-stars-words]')!.children].flatMap((el) => (el.childElementCount > 1 ? [...el.children] : [el]));
  const away = new Set<HTMLElement>();

  /** How far a star at x, y can go before it meets the words. */
  let box: number[] | null = null;
  addEventListener('resize', () => { box = null; });
  const room = (x: number, y: number, deg: number, most: number) => {
    if (!box) {
      const o = sky.getBoundingClientRect(), k = words.map((e) => e.getBoundingClientRect()), clear = 22;
      box = [Math.min(...k.map((r) => r.left)) - o.left - clear, Math.min(...k.map((r) => r.top)) - o.top - clear, Math.max(...k.map((r) => r.right)) - o.left + clear, Math.max(...k.map((r) => r.bottom)) - o.top + clear];
    }
    const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
    for (let t = 0; t <= most; t += 8) {
      const a = x + c * t, b = y + s * t;
      if (a > box[0] && a < box[2] && b > box[1] && b < box[3]) return t - 8;
    }
    return most;
  };

  /** One that has a clear way down, picked at random. */
  const pick = () => {
    const W = sky.clientWidth, H = sky.clientHeight, phone = W < 700;
    const could = all.flatMap((s) => {
      if (away.has(s)) return [];
      const x = s.offsetLeft, y = s.offsetTop, deg = WAY + rand(-3, 3), far = room(x, y, deg, phone ? 230 : rand(380, 600));
      return x > 0 && x < W * 0.84 && y > H * 0.02 && y < H * 0.9 && far >= (phone ? 110 : 230) ? [{ s, x, y, deg, far }] : [];
    });
    return could[Math.floor(Math.random() * could.length)];
  };

  const fall = async () => {
    const one = pick();
    if (!one) return;
    const { s, x, y, deg, far } = one, dot = dotOf(s), size = s.offsetWidth, ms = 520 + far * rand(1, 1.35);
    away.add(s);
    const run = span('stars-run', `left:${x}px;top:${y}px;transform:rotate(${deg}deg);color:${getComputedStyle(dot).backgroundColor}`);
    const inner = span('stars-run-in');
    const tail = span('stars-tail', `width:${far * rand(0.5, 0.66)}px;opacity:0`);
    const spark = span('stars-spark', `width:${size}px;height:${size}px`);
    const glow = span('stars-glow');
    const twin = dot.cloneNode(true) as HTMLElement;
    twin.style.opacity = '1';
    twin.style.rotate = `${parseFloat(s.style.rotate) - deg}deg`;
    spark.append(glow, twin);
    inner.append(tail, spark);
    run.append(inner);
    falling.append(run);
    dot.style.opacity = '0';
    s.classList.add('stars-away');
    // It brightens where it is, then goes: the tail draws out behind it and thins away as it burns.
    await glow.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-in-out', fill: 'both' }).finished;
    inner.animate([{ transform: 'none' }, { transform: `translateX(${far}px)` }], { duration: ms, fill: 'both', easing: 'cubic-bezier(.4,.05,.6,.85)' });
    spark.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.72)', opacity: 1, offset: 0.55 }, { transform: 'scale(.25)', opacity: 0 }], { duration: ms, fill: 'both' });
    await tail.animate(
      [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(.7)', opacity: 0.85, offset: 0.4 }, { transform: 'scaleX(1)', opacity: 0.7, offset: 0.7 }, { transform: 'scaleX(.8)', opacity: 0 }],
      { duration: ms + 220, fill: 'both' },
    ).finished;
    run.remove();
    await wait(rand(1800, 3600));
    dot.style.opacity = '1';
    away.delete(s);
    s.classList.remove('stars-away');
    dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-in-out' });
  };

  const countUp = async () => {
    sky.setAttribute('data-waking', '');
    // They come out all over the sky, in an order that never changes.
    const order = all.map((s, i) => ({ s, k: (i * 7919) % 1009 })).sort((a, b) => a.k - b.k).map(({ s }) => s);
    const t0 = performance.now();
    let out = 0;
    await new Promise<void>((done) => {
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / COUNT_MS), n = Math.round(total * (1 - (1 - t) ** 2.4));
        for (; out < Math.min(n, order.length); out++) {
          const dot = dotOf(order[out]);
          dot.style.opacity = '1';
          order[out].setAttribute('data-out', '');
          dot.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: OUT });
        }
        count.textContent = String(n);
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
    sky.removeAttribute('data-dark');
    count.parentElement!.animate([{ transform: 'none' }, { transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  };

  sky.setAttribute('data-dark', '');
  count.textContent = '0';
  whenSeen(sky, 0.4, countUp);
  const seen = restOffScreen(sky);
  (async () => {
    for (;;) {
      await wait(rand(2200, 4800));
      if (seen.now && !document.hidden && !sky.hasAttribute('data-dark')) fall();
    }
  })();
  if (pointer)
    sky.querySelector('[data-star]')!.addEventListener('pointerenter', () => {
      if (away.size > 4) return;
      for (let i = 0; i < 6; i++) setTimeout(fall, i * 210 + Math.random() * 120);
    });
}
