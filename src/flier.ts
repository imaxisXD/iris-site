// A butterfly that can be sent places (the sponsor's jar in thanks-client.ts, the computers in
// download-client.ts), and the few small tools both use.
export const OUT = 'cubic-bezier(.23,1,.32,1)';
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
export const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Runs once, when this much of it is on screen. */
export function whenSeen(el: Element, share: number, go: () => void) {
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      go();
    },
    { threshold: share },
  );
  io.observe(el);
}

/** Where a butterfly is, in its scene's own pixels, and how far it leans. */
export type Spot = { x: number; y: number; tilt?: number };
export type Flight = {
  ms: number;
  /** How far the path bows to one side. */
  bow?: number;
  /** How much it bobs on the way. */
  flutter?: number;
  /** Two points the path bends towards instead of bowing, to keep it in the open and off the words. */
  by?: [[number, number], [number, number]];
};

const FRAMES = 30;
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** While it's down it carries `data-landed`, which slows its wings (sections.css). */
export function flier(el: HTMLElement, at: Spot) {
  const put = (p: Spot) => {
    at = p;
    el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.tilt ?? 0}deg)`;
  };
  put(at);
  return {
    put,
    land: () => el.setAttribute('data-landed', ''),
    takeOff: () => el.removeAttribute('data-landed'),
    /** One flight: a curved path with a flutter in it, leaning into the way it goes. */
    async fly(to: Spot, { ms, bow = 0, flutter = 9, by }: Flight) {
      const from = at;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy) || 1;
      const frames: Keyframe[] = [];
      for (let i = 0; i <= FRAMES; i++) {
        const t = inOut(i / FRAMES);
        const u = 1 - t;
        const arch = Math.sin(Math.PI * t);
        const bob = Math.sin((i / FRAMES) * Math.PI * (ms / 170)) * flutter * arch;
        const lean = Math.max(-26, Math.min(26, (dx / ms) * 40)) * arch;
        const curve = (a: number, b: number, c: number, d: number) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
        const x = by ? curve(from.x, by[0][0], by[1][0], to.x) : from.x + dx * t - (dy / len) * bow * arch;
        const y = by ? curve(from.y, by[0][1], by[1][1], to.y) : from.y + dy * t + (dx / len) * bow * arch;
        frames.push({ transform: `translate(${x}px,${y + bob}px) rotate(${(from.tilt ?? 0) * u + (to.tilt ?? 0) * t + lean}deg)` });
      }
      const m = el.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards' });
      await m.finished;
      m.cancel();
      put(to);
    },
    /** Sent somewhere else on the way: it turns from wherever it has got to. */
    turn() {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      for (const a of el.getAnimations()) a.cancel();
      put({ x: m.e, y: m.f, tilt: (Math.atan2(m.b, m.a) * 180) / Math.PI });
    },
  };
}
