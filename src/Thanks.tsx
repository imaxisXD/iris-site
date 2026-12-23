// Two ways to thank Iris, each on its own plate before the questions, with the garden along its foot:
// by day, then at night. Sponsor: a
// butterfly brings a coin to the mended jar an iris grows in, beside a note from the person who makes it.
// Star: a night sky with one star in it for everyone who starred Iris on GitHub. The words are in
// content.ts, the styles in sections.css and the motion in thanks-client.ts. Everything rests finished in
// the HTML, so without the script, or with Reduce Motion, nothing is missing.
import { links, sponsor, starring, stars } from './content';
import { Butterfly, Doodle, doodleSrc, GardenRow, Penned, scribble, starMasks, torn, vars } from './doodle';
import { flower, type FlowerPart } from './fableFlower';
import { BrushButton, PageTitle, Tape } from './parts';
import { markerMask, PenStar, Printed, rng } from './pen';

const n1 = (n: number) => n.toFixed(1);

// ── Sponsor ───────────────────────────────────────────────────────────────────────────
/** One part of the cover's flower (fableFlower.ts), its petals coloured in with marker here:
 *  the same sheet, twice the size (sections.css, .fund-head). */
function Petal({ part }: { part: FlowerPart }) {
  const p = flower.parts[part];
  const [x, y] = p.origin;
  return (
    <i
      style={{
        left: -x,
        top: -y,
        width: p.width,
        height: p.height,
        backgroundPosition: `-${p.sheet[0]}px -${p.sheet[1]}px`,
        transformOrigin: `${x}px ${y}px`,
        transform: `rotate(${p.angle}deg)`,
      }}
    />
  );
}
const PETALS: FlowerPart[] = ['back-1', 'back-2', 'heart', 'standard-2', 'standard-4', 'standard-1', 'standard-5', 'standard-3', 'fall-1', 'fall-3', 'fall-2', 'throat'];

/** Back to front: the far glass, the stem as it looks through glass, the coins it stands in, the
 *  near glass over it all, the tape that holds the cracks together, then the stem and the bloom
 *  above the rim as they are. */
function Jar() {
  return (
    <div className="fund-jar" data-fund-jar>
      <Doodle name="jar" className="fund-glass" />
      <Doodle name="stem-in" className="fund-stem-in" />
      <Doodle name="jar-coins" className="fund-glass" />
      <span className="fund-coins" data-fund-coins />
      <Doodle name="jar-veil" className="fund-glass" />
      <Doodle name="jar-tape" className="fund-glass" />
      <span className="fund-splash" data-fund-splash>
        <Doodle name="splash" />
      </span>
      <span className="fund-above">
        <Doodle name="stem-out" />
        <span className="fund-head">
          <span className="fund-nod">
            <span className="fund-bloom" data-fund-bloom>
              {PETALS.map((part, i) => (
                <span key={part} className="fund-breathe" style={vars({ '--i': i })}>
                  <Petal part={part} />
                </span>
              ))}
            </span>
          </span>
        </span>
      </span>
    </div>
  );
}

export function Sponsor() {
  const s = sponsor;
  return (
    <section id="sponsor" aria-labelledby="sponsor-title" className="doo doo-plate fund" data-fund>
      <GardenRow />
      <div className="doo-wrap fund-grid">
        <div className="fund-scene" aria-hidden data-fund-scene>
          <span className="fund-ground">
            <Printed mask={scribble(31, 'M4,50C10,8 90,6 97,48C92,96 12,96 4,50Z')} color="ink" />
          </span>
          <Jar />
          <span className="fund-flier" data-fund-flier data-landed="">
            <span className="fund-held" data-fund-held>
              <Doodle name="coin-1" />
            </span>
            <Butterfly kind="blue" />
          </span>
          {/* A coin on its way down: face on, turning, edge on. thanks-client.ts drops copies of it. */}
          <template data-fund-coin>
            <span className="fund-coin">
              {[1, 2, 3].map((k) => (
                <img key={k} src={doodleSrc(`coin-${k}`)} alt="" />
              ))}
            </span>
          </template>
        </div>
        <div className="fund-words">
          <PageTitle id="sponsor-title" lines={s.title} small />
          <div className="fund-note">
            <div className="fund-page" style={{ clipPath: torn(141, 5, 4) }}>
              <p className="fund-hello">{s.hello}</p>
              {s.note.map((line, i) => (
                <p key={line}>
                  <Penned text={line} seed={3 + i * 2} />
                </p>
              ))}
              <ul>
                {s.pays.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p>
                <Penned text={s.after} seed={8} />
              </p>
              <p className="fund-bye">{s.thanks}</p>
              <Doodle name="signature" className="fund-signed" alt={s.name} />
            </div>
            <Tape style={{ left: '40%', top: -15, width: 112, height: 32, rotate: '-4deg' }} />
          </div>
          <div className="fund-give" data-fund-give>
            <BrushButton href={s.github.href} data={{ 'data-sponsor': 'github' }}>
              {s.github.label}
            </BrushButton>
            <a className="doo-btn fund-coffee" href={s.coffee.href} rel="noopener" data-sponsor="coffee">
              <Printed mask={markerMask(8)} color="tan" style={{ backgroundColor: 'rgb(255 206 58)' }} />
              <Doodle name="coffee" className="fund-cup" />
              <span>{s.coffee.label}</span>
            </a>
          </div>
          <p className="fund-small">{s.small}</p>
        </div>
      </div>
    </section>
  );
}

// ── Star ──────────────────────────────────────────────────────────────────────────────
/** One place in the sky for everyone who starred Iris, each a fair way from the next. `clear` keeps
 *  them off the words; `wide` is how much wider than tall the sky is; `gap` how far apart they start,
 *  easing as it fills up; `low` where the garden begins, which no star shines in front of. */
function scatter(seed: number, clear: (x: number, y: number) => boolean, wide: number, gap: number, low: number) {
  const r = rng(seed);
  const places: { x: number; y: number; size: number }[] = [];
  for (let k = 0; places.length < stars && k < 90000; k++) {
    const x = 2 + r() * 96;
    const y = 3 + r() * (low - 3);
    if (!clear(x, y) || places.some((p) => Math.hypot((p.x - x) * wide, p.y - y) < gap - k / 9000)) continue;
    places.push({ x, y, size: 13 + r() * 21 });
  }
  return places;
}

export function Stars() {
  // A place on a wide screen, where the words stand in the middle, and one on a phone, where they fill it.
  const wide = scatter(77, (x, y) => !(x > 25 && x < 76 && y > 7), 1.6, 5.2, 82);
  const phone = scatter(78, (_, y) => !(y > 17 && y < 78), 0.42, 4.6, 88);
  const r = rng(5);
  return (
    <section id="stars" aria-labelledby="stars-title" className="doo doo-plate doo-night stars" data-stars={stars} data-held="">
      <div className="stars-milky" aria-hidden>
        <span className="stars-stream">
          <i className="stars-haze" />
          <i className="stars-dust stars-dust-1" />
          <i className="stars-dust stars-dust-2" />
        </span>
      </div>
      {wide.map(({ x, y, size }, i) => (
        <span
          key={i}
          aria-hidden
          data-star-one
          className={i % 4 === 1 ? 'stars-one stars-lit' : 'stars-one'}
          style={{
            ...vars({
              '--x': `${n1(x)}%`,
              '--y': `${n1(y)}%`,
              '--px': `${n1(phone[i]?.x ?? x)}%`,
              '--py': `${n1(phone[i]?.y ?? 2)}%`,
              '--s': `${n1(size)}px`,
              '--d': `${n1(r() * 8)}s`,
              '--t': `${n1(3.4 + r() * 4.4)}s`,
              '--lo': n1(0.3 + r() * 0.4),
            }),
            rotate: `${n1(r() * 70 - 35)}deg`,
          }}
        >
          <Printed mask={starMasks[i % 7]} color={i % 8 === 0 ? 'pink' : i % 5 === 0 ? 'crema' : 'paper'} />
        </span>
      ))}
      <div className="stars-falling" aria-hidden data-stars-falling />
      <GardenRow />
      <div className="stars-middle" data-stars-words>
        <Doodle name="star" className="stars-hero" />
        <div className="stars-tally">
          <span className="stars-count">
            <span aria-hidden data-stars-count>
              {stars}
            </span>
            <span className="doo-said">{stars}</span>
          </span>{' '}
          <PageTitle id="stars-title" lines={starring.title} small />
        </div>
        <p>{starring.intro}</p>
        <a className="doo-btn" href={links.code} rel="noopener" data-star>
          <Printed mask={markerMask(3)} color="paper" />
          <span>
            <PenStar size={20} /> {starring.button}
          </span>
        </a>
      </div>
    </section>
  );
}
