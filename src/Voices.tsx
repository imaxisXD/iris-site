// Testimonials: real Reddit comments, cut out and taped to a yellow wall, each one a link to the
// original. Set in the system's own sans, as Reddit sets them, so they read as somebody else's
// words and not Iris's. The wall is two pages long, four comments to a page, and a black thread
// runs along it from one page to the next and back to the first (voices-client.ts turns it and
// paints the thread). The words are in content.ts; the styles in sections.css.
import { testimonials, type Testimonial } from './content';
import { Doodle, doodleSrc, highlighter, vars, wander } from './doodle';
import { PageTitle, Tape } from './parts';
import { markerMask, Printed } from './pen';

const t = testimonials;
// How each scrap lies: its tilt, how far along its top the tape is, and how it was cut out. No side
// is straight and no corner square, as on the slips of "Your words stay on your Mac" (Page.tsx).
const LIES = [
  { tilt: -1.4, tape: 42, cut: 'polygon(.5% 4.2%, 29% .8%, 61% 3%, 99.6% 0, 100% 47%, 98.6% 97.4%, 64% 100%, 31% 97.8%, 0 99.4%, 1.2% 52%)' },
  { tilt: 1.2, tape: 60, cut: 'polygon(1.8% .6%, 36% 2.8%, 70% 0, 98.8% 3.4%, 99.6% 51%, 100% 99.2%, 67% 97.4%, 35% 100%, .8% 97%, 0 46%)' },
  { tilt: 0.8, tape: 30, cut: 'polygon(0 2.6%, 33% 0, 66% 2.4%, 99% .4%, 98.2% 49%, 99.8% 98%, 62% 100%, 30% 98%, 1.6% 100%, .6% 55%)' },
  { tilt: -1.8, tape: 52, cut: 'polygon(1% 0, 40% 2.6%, 73% .6%, 100% 3.8%, 98.8% 45%, 99.4% 96.6%, 70% 98.8%, 37% 96.8%, 0 100%, 1.8% 50%)' },
  { tilt: 1.5, tape: 38, cut: 'polygon(.4% 3.6%, 27% 1%, 58% 3.2%, 98.4% 0, 100% 53%, 98.8% 100%, 60% 97.6%, 33% 99.6%, 1.8% 97.2%, 0 44%)' },
  { tilt: -1.1, tape: 57, cut: 'polygon(1.4% 1.2%, 34% 3.4%, 66% .4%, 100% 2.6%, 98.4% 52%, 99.8% 97.2%, 69% 100%, 38% 97.6%, .4% 99.2%, 0 50%)' },
  { tilt: 1.3, tape: 45, cut: 'polygon(0 .8%, 31% 3.2%, 63% .2%, 99.4% 2.8%, 98.4% 48%, 100% 98.6%, 66% 97%, 32% 99.8%, 1.4% 97.8%, 1.8% 53%)' },
  { tilt: -1.6, tape: 34, cut: 'polygon(1.6% 3.8%, 35% .4%, 69% 2.8%, 98.6% .2%, 100% 50%, 98.8% 99%, 61% 97.2%, 29% 100%, 0 96.8%, .8% 45%)' },
];

/** Which comment on each page is the big one. */
const LEADS = [0, 3];
const EACH = 4;
const PAGES = Array.from({ length: Math.ceil(t.list.length / EACH) }, (_, k) => t.list.slice(k * EACH, (k + 1) * EACH));

/** An editor's marks, brushed on the wall huge: which are on each page, and where (sections.css). */
const MARKS = [['swap', 'yes'], ['caret', 'swap']];
const TANS: Record<string, string> = { swap: 'rgb(231 172 58)', yes: 'rgb(231 172 58)', caret: 'rgb(238 184 74)' };

/** Where it's from, as a scrap of orange marker with the arrow people press there. */
const RedditTag = () => (
  <span className="voices-tag">
    <Printed mask={markerMask(7)} color="tan" style={{ backgroundColor: 'rgb(255 128 74)' }} />
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d={wander(9, [[12, 2.5], [21, 12], [15.5, 12.3], [15.2, 21], [8.8, 21.3], [8.5, 12.2], [3, 12], [12, 2.5]], 1, 6)} />
    </svg>
    reddit
  </span>
);

/** The comment, with the marker over the words worth reading first. Where it was cut short, the dots stay
 *  with the last word. */
function Said({ q, seed }: { q: Testimonial; seed: number }) {
  const [before, after] = q.text.split(q.lit);
  return (
    <span className="voices-said">
      “{before}
      <mark style={{ backgroundImage: highlighter(seed) }}>{q.lit}</mark>
      {after.replace(/ …$/, '\u00a0…')}”
    </span>
  );
}

/** One comment on its scrap, taped up, and a link to where it was written. `i` picks how it's cut and
 *  taped, and is what the counts know it by. `tag`: Reddit's orange, left off where there's pink. */
export function Comment({ q, i, tag = true }: { q: Testimonial; i: number; tag?: boolean }) {
  const { cut, tape } = LIES[i % LIES.length];
  return (
    <a href={q.url} rel="noopener" data-quote={i + 1} draggable={false}>
      <span className="voices-paper" style={vars({ '--cut': cut })}>
        <span className="voices-top">
          <span className="voices-face" style={{ rotate: `${(i % 5) * 2 - 4}deg` }}>
            <Doodle name={q.face} />
          </span>
          <span className="voices-who">
            <b>u/{q.who}</b>
            <small>
              {t.where} • <span>{q.date}</span>
            </small>
          </span>
          {tag && <RedditTag />}
        </span>
        <Said q={q} seed={7 + i} />
        <span className="voices-read">
          Read it on Reddit <span aria-hidden>↗</span>
        </span>
      </span>
      <Tape style={{ left: `${tape}%`, top: -15, width: 96, height: 30, rotate: `${i % 2 ? 4 : -5}deg` }} />
    </a>
  );
}

/** The scrap you turn the page with. */
const Turn = ({ by, label }: { by: 1 | -1; label: string }) => (
  <button type="button" data-voices-turn={by} aria-label={label} className="voices-turn" style={{ rotate: `${by * 1.6}deg` }}>
    <span className="voices-turn-paper" style={vars({ '--cut': by > 0 ? 'polygon(2% 5%, 52% 0, 99% 6%, 100% 52%, 97% 97%, 46% 100%, 0 94%, 3% 47%)' : 'polygon(0 3%, 46% 6%, 97% 0, 98% 50%, 100% 96%, 53% 95%, 3% 100%, 1% 52%)' })}>
      <svg viewBox="0 0 40 28" width="40" height="28" aria-hidden style={{ scale: `${by} 1` }}>
        <path d={wander(by + 4, [[4, 15], [20, 13], [35, 14]], 1.5, 6)} />
        <path d={wander(by + 8, [[24, 4], [35.5, 14], [25, 24.5]], 1.4, 6)} />
      </svg>
    </span>
  </button>
);

export function Voices() {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" aria-roledescription="carousel" className="doo doo-plate voices" data-voices data-held="">
      <div className="voices-wall" aria-hidden>
        {PAGES.map((_, i) => (
          <div key={i} className="voices-sheet" data-voices-sheet>
            {MARKS[i].map((name) => (
              <span key={name} className={`voices-mark voices-mark-${name}`}>
                <Printed mask={`url(${doodleSrc(`mark-${name}`)})`} color="tan" style={{ backgroundColor: TANS[name] }} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="doo-wrap voices-title" data-voices-title>
        <PageTitle id="testimonials-title" lines={t.title} small />
      </div>
      <div className="voices-stage" data-voices-stage>
        {PAGES.map((quotes, p) => (
          <div key={p} className="voices-page" role="group" aria-roledescription="page" aria-label={`${p + 1} of ${PAGES.length}`} data-voices-page>
            <ul className={`doo-wrap voices-board voices-board-${p + 1}`}>
              {quotes.map((q, k) => {
                const i = p * EACH + k;
                return (
                  <li key={q.who} className={k === LEADS[p] ? 'voices-scrap voices-lead' : 'voices-scrap'} style={{ rotate: `${LIES[i].tilt}deg` }}>
                    <Comment q={q} i={i} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="doo-wrap voices-turns" role="group" aria-label="More comments">
        <Turn by={-1} label="Previous comments" />
        <p aria-live="polite">
          <span data-voices-now>1</span> of {PAGES.length}
        </p>
        <Turn by={1} label="Next comments" />
      </div>
    </section>
  );
}
