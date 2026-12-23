// Two ways to thank Iris, each on its own plate before the questions, first by day, then at night. Sponsor: a
// butterfly brings a coin to the mended jar a flower grows in, across from a note by the person who makes it.
// Star: a night sky with one star in it for everyone who starred Iris on GitHub. The words are in
// content.ts, the styles in sections.css and the motion in thanks-client.ts. Everything rests finished in
// the HTML, so without the script, or with Reduce Motion, nothing is missing.
import { links, sponsor, starring, stars, testimonials } from './content';
import { Butterfly, Doodle, doodleSrc, starMasks, torn, vars } from './doodle';
import { PageTitle } from './parts';
import { Pattern } from './Patterns';
import { Comment } from './Voices';
import { markerMask, PenStar, Printed, rng, slabMasks, slabStyle, svgUrl } from './pen';

const n1 = (n: number) => n.toFixed(1);

// ── Sponsor ───────────────────────────────────────────────────────────────────────────
// Drawn the way the app's About journal is: felt pen and watercolour that runs past the lines, words
// the ink dried and smeared on, thumbprints, and the facing page's ink come through backwards. The
// note is written into a picture (its words come from content.ts), so its smears are in the ink; the
// same words are there as text for whoever can't see it.

/** Back to front: the jar with its stem and its heap of coins, the coins that fall, the tape across
 *  it with the fund's name, then the flower above the rim. Every drawing fills the same box, so
 *  they fit each other wherever they're put. */
function Jar() {
  return (
    <div className="fund-jar" data-fund-jar>
      <Doodle name="ink-jar" />
      <span className="fund-coins" data-fund-coins />
      <span className="fund-splash" data-fund-splash>
        <Doodle name="ink-splash" />
      </span>
      <Doodle name="ink-label" />
      <Doodle name="fund-word" className="fund-word" />
      <span className="fund-sway">
        <span className="fund-bloom" data-fund-bloom>
          <Doodle name="ink-flower" />
        </span>
      </span>
    </div>
  );
}

/** The note's words, as they're written, without the pen's marks. */
const plain = (text: string) => text.replace(/\[(?:ring|line) ([^\]]+)\]/g, '$1');

/** The note, in silver gel pen on a black page torn out and laid in the journal. */
function Note() {
  const s = sponsor;
  return (
    <div className="fund-leaf fund-leaf-note">
      <Paper seed={97} />
      <picture>
        <source media="(max-width: 1020px)" srcSet={doodleSrc('note-silver-s')} />
        <Doodle name="note-silver" className="fund-written" />
      </picture>
      <div className="doo-said">
        <p>{s.hello}</p>
        {s.note.map((line) => (
          <p key={line}>{plain(line)}</p>
        ))}
        <ul>
          {s.pays.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{plain(s.after)}</p>
        <p>{s.thanks}</p>
        <p>{s.name}</p>
      </div>
    </div>
  );
}

/** A page's paper, on its own shadow. Torn all round when it's given a seed. */
const Paper = ({ seed }: { seed?: number }) => (
  <span className="fund-lift" aria-hidden>
    <span className="fund-paper" style={seed ? { clipPath: torn(seed, 5, 4) } : undefined} />
  </span>
);

// What's on the two buttons, and what comes out when you point at one: hearts from behind the cat,
// steam off the coffee.
/** GitHub's own mark, the cat in the circle, from its logo files. Its brand rules let a link to your
 *  page there carry it in black or white and nothing else: no tilt, no other colour, no redrawing. So
 *  the hand is all in the sticker it's printed on. */
const CAT = 'M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 0 48.9043 0C21.8203 0 0 22.1074 0 49.1914C0 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z';
/** Cut out with scissors: short straight snips, none quite the same. */
const snipped = (() => {
  const r = rng(31), cuts = 17;
  return `M${Array.from({ length: cuts }, (_, k) => {
    const a = ((k + r() * 0.5) / cuts) * Math.PI * 2, far = 63 + r() * 5;
    return `${n1(49 + Math.cos(a) * far)},${n1(48 + Math.sin(a) * far)}`;
  }).join('L')}Z`;
})();
const CatSticker = () => (
  <svg className="fund-cat" viewBox="-22 -23 142 142">
    <path d={snipped} fill="rgb(255 251 242)" stroke="rgb(42 26 22)" strokeWidth={5} strokeLinejoin="round" />
    <path d={CAT} fill="#000" />
  </svg>
);

const HEART = 'M12.3,20.4C8.3,17.2 2.2,13 1.9,7.5C1.8,3.7 4.5,1.5 7.2,1.7C9.7,1.9 11.2,3.5 12,5.8C13,3.2 14.8,1.3 17.6,1.6C20.7,1.9 22.5,4.6 22,8C21.3,13 16.1,16.8 12.3,20.4Z';
const heartMask = svgUrl('0 0 24 22', `<path d='${HEART}'/>`);
const Hearts = () => (
  <span className="fund-puff fund-hearts">
    {[0, 1, 2].map((k) => (
      <span key={k}>
        <Printed mask={heartMask} color="pink" />
        <svg viewBox="0 0 24 22">
          <path d={HEART} fill="none" stroke="rgb(42 26 22)" strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </span>
    ))}
  </span>
);

const STEAM = ['M5.4,25.6C1.7,21.4 8.6,17.8 5.6,13.2C3.7,10.2 5.2,7.4 6.9,5.6', 'M15.2,24.8C11.4,19.6 19.2,16 15.8,10.4C13.7,7 15,3.9 17.2,1.2', 'M25.1,25.9C22.2,22.3 28.3,18.9 25.7,14.6C24.3,12.2 25,10 26.6,8.1'];
const Steam = () => (
  <span className="fund-puff fund-steam">
    {STEAM.map((d) => (
      <svg key={d} viewBox="0 0 31 28">
        <path d={d} fill="none" stroke="rgb(42 26 22)" strokeWidth={2} strokeLinecap="round" />
      </svg>
    ))}
  </span>
);

export function Sponsor() {
  const s = sponsor;
  return (
    <section id="sponsor" aria-labelledby="sponsor-title" className="doo doo-plate fund" data-fund>
      <Pattern kind="loops" color="rgb(177 194 122)" seed={52} scale={1.15} count={9} />
      <div className="doo-wrap fund-grid">
        <div className="fund-title">
          <PageTitle id="sponsor-title" lines={s.title} small />
        </div>
        <div className="fund-book">
          <span className="fund-cover" aria-hidden />
          <Note />
          <div className="fund-leaf fund-leaf-jar" aria-hidden>
            <Paper />
            <div className="fund-scene" data-fund-scene>
              <Jar />
              <span className="fund-flier" data-fund-flier data-landed="">
                <span className="fund-held" data-fund-held>
                  <Doodle name="ink-coin-1" />
                </span>
                <Butterfly kind="ink" />
              </span>
              {/* A coin on its way down: face on, turning, edge on. thanks-client.ts drops copies of it. */}
              <template data-fund-coin>
                <span className="fund-coin">
                  {[1, 2, 3].map((k) => (
                    <img key={k} src={doodleSrc(`ink-coin-${k}`)} alt="" />
                  ))}
                </span>
              </template>
            </div>
          </div>
          <span className="fund-shade" aria-hidden />
        </div>
        <div className="fund-ask">
          <div className="fund-give" data-fund-give>
            <a className="doo-btn fund-go fund-github" href={s.github.href} rel="noopener" data-sponsor="github">
              <span className="fund-under" aria-hidden>
                <Printed mask={slabMasks.middle} color="rose" style={slabStyle(18, 36)} />
              </span>
              <Printed mask={slabMasks.middle} color="ink" style={slabStyle(18, 36)} />
              <span className="fund-prop" data-fund-prop aria-hidden>
                <Hearts />
                <CatSticker />
              </span>
              <span>{s.github.label}</span>
            </a>
            <a className="doo-btn fund-go fund-coffee" href={s.coffee.href} rel="noopener" data-sponsor="coffee">
              <span className="fund-under" aria-hidden>
                <Printed mask={markerMask(8)} color="tan" style={{ backgroundColor: 'rgb(133 82 50)' }} />
              </span>
              <Printed mask={markerMask(8)} color="tan" style={{ backgroundColor: 'rgb(255 206 58)' }} />
              <span className="fund-prop" data-fund-prop aria-hidden>
                <Steam />
                <Doodle name="ink-cup" className="fund-cup" />
              </span>
              <span>{s.coffee.label}</span>
            </a>
          </div>
          <p className="fund-small">{s.small}</p>
        </div>
        <div className="voices-scrap fund-reply">
          <Comment q={s.reply} i={testimonials.list.length} tag={false} />
        </div>
      </div>
    </section>
  );
}

// ── Star ──────────────────────────────────────────────────────────────────────────────
/** One place in the sky for everyone who starred Iris, each a fair way from the next. `clear` keeps
 *  them off the words; `wide` is how much wider than tall the sky is; `gap` how far apart they start,
 *  easing as it fills up; `low` how far down they go. */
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
  const wide = scatter(77, (x, y) => !(x > 25 && x < 76 && y > 7), 1.6, 5.2, 97);
  const phone = scatter(78, (_, y) => !(y > 17 && y < 78), 0.42, 4.6, 97);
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
          {i % 4 === 1 && <i className="stars-halo" />}
          <Printed mask={starMasks[i % 7]} color={i % 8 === 0 ? 'pink' : i % 5 === 0 ? 'crema' : 'paper'} />
        </span>
      ))}
      <div className="stars-falling" aria-hidden data-stars-falling />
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
