// The download page's script: the gold butterfly settles on your kind of computer, then on
// whichever one you point at. The page works without it.
import { flier, type Spot } from './flier';
import './send';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const picks = document.querySelector<HTMLElement>('[data-picks]');
if (picks && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const bug = picks.querySelector<HTMLElement>('[data-pick-visitor]')!;
  const computers = [...picks.querySelectorAll<HTMLElement>('[data-pick]')];
  /** Where it sits on each: across and down the drawing, and its lean. */
  const SEATS = [[0.8, 0.035, 14], [0.24, 0.205, -16], [0.42, 0.02, -10]];
  const seat = (i: number): Spot => {
    const p = picks.getBoundingClientRect();
    const r = computers[i].querySelector('[data-pick-rig]')!.getBoundingClientRect();
    const [x, y, tilt] = SEATS[i];
    return { x: r.left - p.left + r.width * x, y: r.top - p.top + r.height * y - 26, tilt };
  };
  const home = document.documentElement.dataset.os === 'windows' ? 1 : 0;
  let on = -1;
  const start = () => {
    const fly = flier(bug, still ? seat(home) : { x: -300, y: 40 });
    const go = (i: number, ms: number, bow: number) => {
      if (i === on) return;
      on = i;
      if (still) return fly.put(seat(i));
      fly.turn();
      fly.takeOff();
      // Sent somewhere else on the way, this flight is cancelled and the next one lands it.
      fly.fly(seat(i), { ms, bow, flutter: 7 }).then(fly.land, () => {});
    };
    go(home, 1500, -40);
    computers.forEach((c, i) => c.addEventListener('pointerenter', () => go(i, 420 + Math.abs(i - on) * 260, i > on ? -34 : 34)));
    addEventListener('resize', () => {
      fly.turn();
      fly.put(seat(on));
      fly.land();
    });
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
}
