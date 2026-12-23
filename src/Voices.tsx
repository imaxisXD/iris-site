// Testimonials: real Reddit comments, cut out and taped to a yellow plate, each one a link to the
// original. Set in the system's own sans, as Reddit sets them, so they read as somebody else's
// words and not Iris's. The words are in content.ts; the styles in sections.css.
import { testimonials, type Testimonial } from './content';
import { Doodle, GardenRow, highlighter, wander } from './doodle';
import { PageTitle, Tape } from './parts';
import { markerMask, Printed } from './pen';

const t = testimonials;
// How each scrap lies: its tilt, and how far along its top the tape is.
const LIES = [
  { tilt: -1.4, tape: 42 },
  { tilt: 1.2, tape: 60 },
  { tilt: 0.8, tape: 30 },
  { tilt: -1.8, tape: 52 },
  { tilt: 1.5, tape: 38 },
];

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

/** The comment, with the marker over the words worth reading first. */
function Said({ q, seed }: { q: Testimonial; seed: number }) {
  const [before, after] = q.text.split(q.lit);
  return (
    <span className="voices-said">
      “{before}
      <mark style={{ backgroundImage: highlighter(seed) }}>{q.lit}</mark>
      {after}”
    </span>
  );
}

export function Voices() {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="doo doo-plate voices">
      {/* A garden along the foot, and a clump of irises tall enough to look over the first comment. */}
      <GardenRow />
      <Doodle name="irises" className="voices-irises" sizes="(max-width: 760px) 330px, 800px" />
      <div className="doo-wrap">
        <div className="voices-head">
          <PageTitle id="testimonials-title" lines={t.title} small />
          <div>
            <p className="voices-label">{t.label}</p>
            <p>{t.intro}</p>
          </div>
        </div>
        <Doodle name="quote-marks" className="voices-marks" />
        <ul className="voices-board">
          {t.list.map((q, i) => (
            <li key={q.who} className={`voices-scrap voices-scrap-${i + 1}`} style={{ rotate: `${LIES[i].tilt}deg` }}>
              <a href={q.url} rel="noopener" data-quote={i + 1}>
                <span className="voices-paper">
                  <span className="voices-top">
                    <span className="voices-face" style={{ rotate: `${(i % 5) * 2 - 4}deg` }}>
                      <Doodle name={q.face} />
                    </span>
                    <span className="voices-who">
                      <b>u/{q.who}</b>
                      <small>
                        {t.where} • {q.date}
                      </small>
                    </span>
                    <RedditTag />
                  </span>
                  <Said q={q} seed={7 + i} />
                  <span className="voices-read">
                    Read it on Reddit <span aria-hidden>↗</span>
                  </span>
                </span>
                <Tape style={{ left: `${LIES[i].tape}%`, top: -15, width: 96, height: 30, rotate: `${i % 2 ? 4 : -5}deg` }} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
