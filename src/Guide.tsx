// A guide: one page that answers one question someone asks before they find Iris
// (offline grammar checking, Iris vs Grammarly, Hinglish into English). The words are data
// (guides.ts); this is the sheet they're printed on.
//
// Set like the landing page's chapters, from its own pieces: a cover with the answer on the left
// and one of the landing's drawings on a torn collage at the right, a pale ghost word behind it;
// then each section as a spread, its running head over it, its brush title (and a drawing) on
// the left and the words on the right. The privacy chapter prints on the landing's pink plate,
// the questions on its green one, and the sources end the page on a taped paper slip. No flower
// past the title's ✻: a guide is for reading. No script either: everything reads as it is, and
// every drawing is decoration (the words beside it say the same thing).
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { FactStage } from './Backdrop';
import { links } from './content';
import { checked, guides, type Art, type Block, type Guide } from './guides';
import { FactArt, Needs, PrivacyStickers } from './Page';
import { panel } from './Panel';
import { GetIris, GhostWord, KeyRow, PageTitle, PenLink, Platforms, RunningHead, Tape, Wordmark } from './parts';
import { HandTick, PenArrow, PenRule, penLine, seedOf } from './pen';
import { font, ink, tex } from './tokens.stylex';

const MOBILE = '@media (max-width: 760px)';
const NARROW = '@media (max-width: 1000px)';

const g = stylex.create({
  sheet: {
    position: 'relative',
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    boxShadow: '0 2px 2px rgb(42 26 22 / 0.1), 0 18px 30px -6px rgb(42 26 22 / 0.28), 0 46px 70px -10px rgb(42 26 22 / 0.3)',
    overflow: 'clip',
  },
  wrap: { position: 'relative', width: '100%', maxWidth: 1280, marginInline: 'auto', paddingInline: 'clamp(20px, 5vw, 72px)' },
  masthead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: { default: 24, [MOBILE]: 18 }, zIndex: 2 },
  home: { display: 'inline-flex', color: ink.i12, textDecoration: 'none' },
  nav: { display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.4vw, 28px)' },

  // ── The cover: the answer on the left, the drawing on the right, the ghost behind it.
  cover: { position: 'relative', isolation: 'isolate', paddingTop: { default: 'clamp(40px, 6vw, 80px)', [MOBILE]: 28 }, paddingBottom: { default: 'clamp(56px, 7vw, 104px)', [MOBILE]: 44 } },
  coverGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 7fr) minmax(0, 5fr)',
    gap: { default: 'clamp(28px, 4vw, 64px)', [MOBILE]: 28 },
    alignItems: 'center',
    marginTop: { default: 28, [MOBILE]: 20 },
    [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  coverText: { display: 'flex', flexDirection: 'column', gap: { default: 28, [MOBILE]: 20 }, position: 'relative', zIndex: 1 },
  ghost: { display: { default: 'contents', [MOBILE]: 'none' } },
  answer: { display: 'flex', flexDirection: 'column', gap: 12, maxWidth: '58ch' },
  lede: { fontSize: { default: 'clamp(15.5px, 1.4vw, 17.5px)', [MOBILE]: 15 }, lineHeight: 1.6, color: ink.i12, margin: 0 },
  cta: { display: 'flex', flexWrap: 'wrap', alignItems: { default: 'center', [MOBILE]: 'flex-start' }, flexDirection: { default: 'row', [MOBILE]: 'column' }, gap: { default: '18px 24px', [MOBILE]: 10 } },
  ctaMeta: { display: 'flex', flexDirection: 'column', gap: 3, fontSize: { default: 12.5, [MOBILE]: 11.5 }, lineHeight: 1.4, color: ink.i12 },
  coverArt: { position: 'relative', zIndex: 1, width: '100%', maxWidth: { default: 520, [NARROW]: 560 }, justifySelf: { default: 'end', [NARROW]: 'center' } },
  stickerArt: { display: 'grid', justifyItems: 'center', width: 'min(100%, 440px)' },
  // The panel drawing is laid out at its own width and zoomed (0.58); the landing page fits it to
  // its tile with a script, and a guide has none, so on a phone it's zoomed down here instead.
  panelFit: { zoom: { default: 1, [MOBILE]: 0.64, '@media (max-width: 370px)': 0.56 }, width: '100%' },

  // ── A section: its running head, then the brush title (and drawing) left, the words right.
  spread: { position: 'relative', paddingBlock: { default: 'clamp(48px, 6vw, 88px)', [MOBILE]: 40 } },
  plate: {
    isolation: 'isolate',
    // The landing's Private plate: a light pink printed through the screen, ink on it.
    backgroundColor: 'rgb(246 172 207)',
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
  },
  stack: { display: 'flex', flexDirection: 'column', gap: { default: 'clamp(24px, 3vw, 40px)', [MOBILE]: 20 } },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)',
    gap: { default: 'clamp(28px, 5vw, 80px)', [MOBILE]: 22 },
    alignItems: 'start',
    [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  wide: { gridTemplateColumns: 'minmax(0, 1fr)' },
  side: { display: 'flex', flexDirection: 'column', gap: { default: 'clamp(22px, 3vw, 36px)', [MOBILE]: 18 } },
  title: { fontFamily: font.brush, fontWeight: 400, fontSize: { default: 'clamp(30px, 3.4vw, 46px)', [MOBILE]: 28 }, lineHeight: 1.05, margin: 0, color: ink.i12, maxWidth: '16ch', textWrap: 'balance' },
  // The drawing under the title; on a narrow page, after the words.
  sideArt: { display: 'grid', justifyItems: 'center', [NARROW]: { order: 3 } },
  body: { display: 'flex', flexDirection: 'column', gap: { default: 18, [MOBILE]: 14 }, minWidth: 0 },
  p: { fontSize: { default: 15, [MOBILE]: 14 }, lineHeight: { default: 1.75, [MOBILE]: 1.65 }, color: ink.i11, margin: 0, maxWidth: '62ch' },
  onPlate: { color: ink.i12 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: '62ch' },
  item: { display: 'flex', alignItems: 'baseline', gap: 12, fontSize: { default: 15, [MOBILE]: 14 }, lineHeight: { default: 1.7, [MOBILE]: 1.65 }, color: ink.i11 },
  tick: { flex: 'none', transform: 'translateY(2px)' },
  // On the pink plate, a list is paper slips stuck on it, as the landing's stickers are.
  slips: { listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: { default: 'repeat(2, minmax(0, 1fr))', [MOBILE]: 'minmax(0, 1fr)' }, gap: { default: 'clamp(12px, 1.6vw, 18px)', [MOBILE]: 10 } },
  slip: {
    position: 'relative',
    display: 'flex',
    alignItems: 'baseline',
    gap: 12,
    padding: { default: '16px 18px', [MOBILE]: '12px 14px' },
    rotate: { default: 'var(--tilt, 0deg)', [MOBILE]: '0deg' },
    fontSize: { default: 14.5, [MOBILE]: 13.5 },
    lineHeight: 1.6,
    color: ink.i12,
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    boxShadow: '0 1px 1px rgb(42 26 22 / 0.08), 0 10px 18px -10px rgb(42 26 22 / 0.45)',
    clipPath: 'polygon(0.8% 2%, 30% 0.4%, 62% 1.8%, 99.2% 0.6%, 100% 50%, 99% 98.4%, 66% 100%, 34% 98.6%, 0.4% 99.6%, 1.4% 48%)',
  },
  // The comparison: a printed table, rows ruled by the pen, the row names quieter. On a phone
  // each row stacks: its name, then each side under its brush name.
  table: { width: '100%', borderCollapse: 'collapse', fontSize: { default: 14, [MOBILE]: 13 }, lineHeight: 1.6, color: ink.i11, display: { default: 'table', [MOBILE]: 'block' } },
  thead: { display: { default: 'table-header-group', [MOBILE]: 'none' } },
  tbody: { display: { default: 'table-row-group', [MOBILE]: 'block' } },
  th: { textAlign: 'left', verticalAlign: 'bottom', paddingBlock: '0 12px', paddingInline: '0 24px', fontFamily: font.brush, fontWeight: 400, fontSize: 28, lineHeight: 1.1, color: ink.i12 },
  row: { backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 6px' },
  tr: { display: { default: 'table-row', [MOBILE]: 'grid' }, gap: { default: 0, [MOBILE]: 8 }, paddingBlock: { default: 0, [MOBILE]: 14 } },
  rowHead: { textAlign: 'left', verticalAlign: 'top', paddingBlock: { default: 16, [MOBILE]: 0 }, paddingInline: '0 24px', fontSize: { default: 11.5, [MOBILE]: 11 }, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 400, color: ink.i10, width: { default: '20%', [MOBILE]: 'auto' } },
  cell: {
    verticalAlign: 'top',
    paddingBlock: { default: 16, [MOBILE]: 0 },
    paddingInline: '0 24px',
    width: { default: '40%', [MOBILE]: 'auto' },
    '::before': { content: { default: 'none', [MOBILE]: 'attr(data-label)' }, display: 'block', fontFamily: font.brush, fontSize: 19, lineHeight: 1.2, color: ink.i12 },
  },
  ours: { color: ink.i12 },
  keys: { display: 'inline-flex', verticalAlign: 'middle', marginBlock: -4 },
  // A message before and after: two paper slips, the pen arrow between.
  example: { display: 'grid', gridTemplateColumns: { default: 'minmax(0, 1fr) auto minmax(0, 1fr)', [MOBILE]: 'minmax(0, 1fr)' }, alignItems: 'center', gap: { default: 18, [MOBILE]: 10 } },
  exSlip: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, padding: { default: '20px 22px', [MOBILE]: '16px 16px' }, margin: 0 },
  exLabel: { position: 'relative', fontFamily: font.brush, fontSize: { default: 22, [MOBILE]: 20 }, lineHeight: 1, color: ink.i12 },
  exText: { position: 'relative', fontSize: { default: 15, [MOBILE]: 14 }, lineHeight: 1.6, color: ink.i12 },
  exFrom: { color: ink.i10 },
  arrow: { display: 'flex', justifyContent: 'center', rotate: { default: '0deg', [MOBILE]: '90deg' } },

  // ── Questions, on the landing's green plate: the stair title left, the questions numbered right.
  green: {
    isolation: 'isolate',
    backgroundColor: 'rgb(178 216 186)',
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
  },
  qaGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 4fr) minmax(0, 8fr)',
    gap: { default: 'clamp(32px, 5vw, 80px)', [MOBILE]: 24 },
    alignItems: 'start',
    [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  qaList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' },
  qaItem: { display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: { default: 14, [MOBILE]: 10 }, rowGap: 8, paddingBlock: { default: 20, [MOBILE]: 16 }, backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 6px' },
  qaNo: { minWidth: '2.2ch', fontSize: 12, letterSpacing: '0.08em', lineHeight: 1.9, color: ink.pinkText },
  q: { margin: 0, fontSize: { default: 'clamp(15px, 1.4vw, 17px)', [MOBILE]: 14.5 }, fontWeight: 560, lineHeight: 1.45, color: ink.i12 },
  a: { gridColumn: 2, margin: 0, fontSize: { default: 14.5, [MOBILE]: 13.5 }, lineHeight: { default: 1.7, [MOBILE]: 1.65 }, color: ink.i12, maxWidth: '60ch' },

  // ── The end: the sources on a taped slip, more guides beside it.
  end: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: { default: 'clamp(40px, 6vw, 96px)', [MOBILE]: 36 }, alignItems: 'start', [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' } },
  sourceSlip: { padding: { default: 'clamp(24px, 3vw, 34px)', [MOBILE]: '22px 18px' }, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, rotate: { default: '-0.6deg', [MOBILE]: '0deg' } },
  slipTitle: { position: 'relative', margin: 0, fontFamily: font.brush, fontWeight: 400, fontSize: { default: 30, [MOBILE]: 26 }, lineHeight: 1, color: ink.i12 },
  slipText: { position: 'relative', margin: 0, fontSize: 13.5, lineHeight: 1.6, color: ink.i10 },
  sources: { position: 'relative', listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, lineHeight: 1.5 },
  more: { display: 'flex', flexDirection: 'column', gap: 18 },
  moreList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' },
  moreItem: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, paddingBlock: 16, backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 6px' },
  moreText: { margin: 0, fontSize: 13.5, lineHeight: 1.6, color: ink.i11, maxWidth: '52ch' },

  // ── The foot: a band of the sky the sheet lies on, with the one action.
  foot: { paddingBlock: { default: 'clamp(44px, 6vw, 72px)', [MOBILE]: 36 }, display: 'flex', flexDirection: 'column', gap: 22 },
  footMeta: { display: 'flex', flexWrap: 'wrap', gap: '8px 24px', fontSize: 12.5, color: ink.i12 },
});

/** Text with [words](links) and {⌃ ⌥ G} keys in it. Links that leave the site get the pen
 *  arrow; keys are keycaps, Windows' own on Windows. */
function Rich({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\{([^}]+)\}/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    parts.push(text.slice(at, m.index));
    parts.push(
      m[3] != null ? (
        <span key={m.index} {...stylex.props(g.keys)}>
          <KeyRow keys={m[3].split(' ')} />
        </span>
      ) : (
        <PenLink key={m.index} href={m[2]} out={/^https?:/.test(m[2])}>
          {m[1]}
        </PenLink>
      ),
    );
    at = m.index + m[0].length;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}

/** A pen cross: what Iris isn't for. Ink, not the red pen: it's a fact, not a problem. */
function PenCross() {
  return (
    <svg aria-hidden width={12} height={12} viewBox="0 0 12 12" style={{ overflow: 'visible', flex: 'none' }}>
      <path d="M1.4,1.8 C4.4,4.6 7.6,7.8 10.8,10.6 M10.4,1.2 C7.6,4.4 4.6,7.6 1.6,10.8" fill="none" stroke="rgb(107 95 88)" strokeWidth={1.9} strokeLinecap="round" />
    </svg>
  );
}

function Compare({ head, rows }: { head: [string, string, string]; rows: [string, string, string][] }) {
  return (
    <table {...stylex.props(g.table)}>
      <thead {...stylex.props(g.thead)}>
        <tr {...stylex.props(g.row)} style={{ backgroundImage: penLine(seedOf(head.join())) }}>
          {head.map((h, i) =>
            i === 0 ? (
              <td key={i} />
            ) : (
              <th key={i} scope="col" {...stylex.props(g.th)}>
                {h}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody {...stylex.props(g.tbody)}>
        {rows.map(([name, a, b]) => (
          <tr key={name} {...stylex.props(g.row, g.tr)} style={{ backgroundImage: penLine(seedOf(name)) }}>
            <th scope="row" {...stylex.props(g.rowHead)}>
              {name}
            </th>
            <td data-label={head[1]} {...stylex.props(g.cell, g.ours)}>
              <Rich text={a} />
            </td>
            <td data-label={head[2]} {...stylex.props(g.cell)}>
              <Rich text={b} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A message before and after Iris, on two paper slips. */
function Example({ from, to }: { from: string; to: string }) {
  const Slip = ({ label, text, before }: { label: string; text: string; before?: boolean }) => (
    <figure {...stylex.props(panel.sheet, g.exSlip)}>
      <span {...stylex.props(panel.grain)} />
      <figcaption {...stylex.props(g.exLabel)}>{label}</figcaption>
      <q {...stylex.props(g.exText, before && g.exFrom)}>{text}</q>
    </figure>
  );
  return (
    <div {...stylex.props(g.example)}>
      <Slip label="You write" text={from} before />
      <span {...stylex.props(g.arrow)}>
        <PenArrow size={34} />
      </span>
      <Slip label="Iris gives you" text={to} />
    </div>
  );
}

function Blocks({ blocks, onPlate }: { blocks: Block[]; onPlate: boolean }) {
  const p = stylex.props(g.p, onPlate && g.onPlate);
  return (
    <>
      {blocks.map((b, i) => {
        if ('p' in b)
          return (
            <p key={i} {...p}>
              <Rich text={b.p} />
            </p>
          );
        if ('list' in b && onPlate)
          return (
            <ul key={i} {...stylex.props(g.slips)}>
              {b.list.map((li, j) => (
                <li key={li} {...stylex.props(g.slip)} style={{ ['--tilt' as string]: `${[-1.2, 1, 0.8, -0.8][j % 4]}deg` }}>
                  <span {...stylex.props(g.tick)}>
                    <HandTick size={15} />
                  </span>
                  <span>
                    <Rich text={li} />
                  </span>
                </li>
              ))}
            </ul>
          );
        if ('list' in b || 'cons' in b)
          return (
            <ul key={i} {...stylex.props(g.list)}>
              {('list' in b ? b.list : b.cons).map((li) => (
                <li key={li} {...stylex.props(g.item, onPlate && g.onPlate)}>
                  <span {...stylex.props(g.tick)}>{'list' in b ? <HandTick size={14} /> : <PenCross />}</span>
                  <span>
                    <Rich text={li} />
                  </span>
                </li>
              ))}
            </ul>
          );
        if ('needs' in b) return <Needs key={i} />;
        if ('example' in b) return <Example key={i} {...b.example} />;
        return <Compare key={i} {...b.compare} />;
      })}
    </>
  );
}

/** A drawing on its collage: one of the landing's facts, or the privacy stickers. */
function Drawing({ art, seed }: { art: Art; seed: number }) {
  return (
    <FactStage look={art.look} seed={seed}>
      {art.kind === 'stickers' ? (
        <div inert aria-hidden {...stylex.props(g.stickerArt)}>
          <PrivacyStickers />
        </div>
      ) : art.kind === 'Any language in' ? (
        <div {...stylex.props(g.panelFit)}>
          <FactArt title={art.kind} />
        </div>
      ) : (
        <FactArt title={art.kind} />
      )}
    </FactStage>
  );
}

function Section({ guide, section, n }: { guide: Guide; section: Guide['sections'][number]; n: number }) {
  const total = guide.sections.length;
  const seed = seedOf(guide.slug) + n * 7;
  const wide = section.blocks.some((b) => 'compare' in b);
  const onPlate = section.plate === 'pink';
  return (
    <section {...stylex.props(g.spread, onPlate && g.plate)}>
      <div {...stylex.props(g.wrap, g.stack)}>
        <RunningHead seed={seed} cols={[`${String(n).padStart(2, '0')} of ${String(total).padStart(2, '0')}`, guide.short]} />
        <div {...stylex.props(g.grid, wide && g.wide)}>
          <div {...stylex.props(g.side)}>
            <h2 {...stylex.props(g.title)}>{section.heading}</h2>
            {section.art && (
              <div {...stylex.props(g.sideArt)}>
                <Drawing art={section.art} seed={seed + 3} />
              </div>
            )}
          </div>
          <div {...stylex.props(g.body)}>
            <Blocks blocks={section.blocks} onPlate={onPlate} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function GuidePage({ guide }: { guide: Guide }) {
  // Show up to 3 siblings from the same topic cluster + 2 core pillars from adjacent clusters,
  // keeping internal link equity focused without turning every footer into an 18-item wall.
  const sameCluster = guides.filter((o) => o.slug !== guide.slug && o.category === guide.category).slice(0, 3);
  const pillarSlugs = ['free-grammarly-alternative', 'offline-grammar-checker', 'iris-vs-grammarly', 'best-offline-grammar-checkers', 'hinglish-to-english'];
  const picked = new Set([guide.slug, ...sameCluster.map((o) => o.slug)]);
  const crossCluster = pillarSlugs
    .map((slug) => guides.find((o) => o.slug === slug))
    .filter((o): o is Guide => Boolean(o && !picked.has(o.slug)))
    .slice(0, 5 - sameCluster.length);
  const others = [...sameCluster, ...crossCluster];
  const seed = seedOf(guide.slug);
  return (
    <>
      <div {...stylex.props(g.sheet)}>
        <header {...stylex.props(g.wrap, g.masthead)}>
          <a href="/" aria-label="Iris home" {...stylex.props(g.home)}>
            <Wordmark size="34px" />
          </a>
          <nav aria-label="Iris" {...stylex.props(g.nav)}>
            <PenLink href="/#moment" out={false}>
              How it works
            </PenLink>
            <PenLink href="/#install" out={false}>
              Install
            </PenLink>
            <PenLink href="/guides/" out={false}>
              Guides
            </PenLink>
            <PenLink href="/tools/grammar-privacy-checker/" out={false}>
              Privacy check
            </PenLink>
          </nav>
        </header>
        <main>
          <div {...stylex.props(g.cover)}>
            <span {...stylex.props(g.ghost)}>
              <GhostWord lines={guide.cover.ghost} tone={guide.cover.tone} style={{ right: '-0.06em', top: 24, fontSize: 'clamp(170px, 24vw, 360px)', zIndex: -1 }} />
            </span>
            <div {...stylex.props(g.wrap)}>
              <RunningHead cols={['Guide', guide.short, <time dateTime={checked.iso}>Updated {checked.words}</time>]} seed={seed} />
              <div {...stylex.props(g.coverGrid)}>
                <div {...stylex.props(g.coverText)}>
                  <PageTitle level={1} lines={guide.h1} />
                  <div {...stylex.props(g.answer)}>
                    {guide.answer.map((a) => (
                      <p key={a} {...stylex.props(g.lede)}>
                        <Rich text={a} />
                      </p>
                    ))}
                  </div>
                  <div {...stylex.props(g.cta)}>
                    <GetIris />
                    <span {...stylex.props(g.ctaMeta)}>
                      <Platforms compact />
                    </span>
                  </div>
                </div>
                <div {...stylex.props(g.coverArt)}>
                  <Drawing art={guide.cover.art} seed={seed + 1} />
                </div>
              </div>
            </div>
          </div>

          {guide.sections.map((s, i) => (
            <Section key={s.heading} guide={guide} section={s} n={i + 1} />
          ))}

          <section aria-labelledby="questions-title" {...stylex.props(g.spread, g.green)}>
            <div {...stylex.props(g.wrap, g.stack)}>
              <RunningHead seed={seed + 91} cols={['Questions', guide.short]} />
              <div {...stylex.props(g.qaGrid)}>
                <PageTitle id="questions-title" lines={['You ask', 'Iris answers']} small />
                <ol {...stylex.props(g.qaList)}>
                  {guide.questions.map((qa, i) => (
                    <li key={qa.q} {...stylex.props(g.qaItem)} style={{ backgroundImage: penLine(seed + 120 + i) }}>
                      <span aria-hidden {...stylex.props(g.qaNo)}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 {...stylex.props(g.q)}>{qa.q}</h3>
                      <p {...stylex.props(g.a)}>
                        <Rich text={qa.a} />
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section aria-label="Sources and more" {...stylex.props(g.spread)}>
            <div {...stylex.props(g.wrap, g.end)}>
              <div {...stylex.props(panel.sheet, g.sourceSlip)}>
                <span {...stylex.props(panel.grain)} />
                <Tape style={{ left: '50%', top: -12, width: 96, height: 24, transform: 'translateX(-50%) rotate(-3deg)' }} />
                <h2 {...stylex.props(g.slipTitle)}>Sources</h2>
                <p {...stylex.props(g.slipText)}>Checked on {checked.words}.</p>
                <ul {...stylex.props(g.sources)}>
                  {guide.sources.map((s) => (
                    <li key={s.href}>
                      <PenLink href={s.href} out={/^https?:/.test(s.href)}>
                        {s.label}
                      </PenLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div {...stylex.props(g.more)}>
                <h2 {...stylex.props(g.title)}>More about Iris</h2>
                <PenRule seed={seed + 7} strong />
                <ul {...stylex.props(g.moreList)}>
                  {others.map((o, i) => (
                    <li key={o.slug} {...stylex.props(g.moreItem)} style={{ backgroundImage: penLine(seed + 140 + i) }}>
                      <PenLink href={`/${o.slug}/`} out={false}>
                        {o.short}
                      </PenLink>
                      <p {...stylex.props(g.moreText)}>
                        <Rich text={o.answer[0]} />
                      </p>
                    </li>
                  ))}
                  <li {...stylex.props(g.moreItem)} style={{ backgroundImage: penLine(seed + 185) }}>
                    <PenLink href="/tools/grammar-privacy-checker/" out={false}>
                      Grammar privacy checker tool
                    </PenLink>
                    <p {...stylex.props(g.moreText)}>Check whether your grammar tool sends text to the cloud or trains AI on your drafts.</p>
                  </li>
                  <li {...stylex.props(g.moreItem)} style={{ backgroundImage: penLine(seed + 190) }}>
                    <PenLink href="/guides/" out={false}>
                      {`All ${guides.length} guides & comparisons`}
                    </PenLink>
                  </li>
                  <li {...stylex.props(g.moreItem)}>
                    <PenLink href="/" out={false}>
                      How Iris works
                    </PenLink>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
      <footer {...stylex.props(g.wrap, g.foot)}>
        <PageTitle lines={['Go write', 'something']} small />
        <div {...stylex.props(g.cta)}>
          <GetIris ribbon="paper" />
          <span {...stylex.props(g.ctaMeta)}>
            <Platforms />
          </span>
        </div>
        <div {...stylex.props(g.footMeta)}>
          <PenLink ribbon="paper" href={links.code}>
            Source code
          </PenLink>
          <PenLink ribbon="paper" href={links.problem}>
            Report a problem
          </PenLink>
          <span>Made by Abhishek · Free &amp; open source</span>
        </div>
        <PenRule seed={9} color="rgb(42 26 22 / 0.4)" />
      </footer>
    </>
  );
}

/** The /guides/ hub: groups every comparison, app, privacy & multilingual guide on the same zine sheet. */
export function GuidesHubPage() {
  const groups = [
    {
      heading: 'Comparisons',
      lead: 'Sourced, side-by-side comparisons against Grammarly, Apple Writing Tools, Harper, LanguageTool, QuillBot and Wordtune.',
      items: guides.filter((x) => x.category === 'comparison'),
      plate: 'paper' as const,
    },
    {
      heading: 'Mac, Windows & apps',
      lead: 'How Iris runs locally on Apple Silicon and Windows PCs, inside Slack, Outlook and any other text box.',
      items: guides.filter((x) => x.category === 'workflow'),
      plate: 'green' as const,
    },
    {
      heading: 'Privacy & your voice',
      lead: 'Proofreading confidential NDA drafts offline and fixing mistakes without sounding like AI.',
      items: guides.filter((x) => x.category === 'privacy'),
      plate: 'pink' as const,
    },
    {
      heading: 'Hinglish & multilingual',
      lead: 'Write naturally in Hinglish, Hindi or Spanglish and turn it into clean English right where you type.',
      items: guides.filter((x) => x.category === 'multilingual'),
      plate: 'paper' as const,
    },
  ].filter((gr) => gr.items.length > 0);
  const seed = seedOf('guides-hub');

  return (
    <>
      <div {...stylex.props(g.sheet)}>
        <header {...stylex.props(g.wrap, g.masthead)}>
          <a href="/" aria-label="Iris home" {...stylex.props(g.home)}>
            <Wordmark size="34px" />
          </a>
          <nav aria-label="Iris" {...stylex.props(g.nav)}>
            <PenLink href="/#moment" out={false}>
              How it works
            </PenLink>
            <PenLink href="/#install" out={false}>
              Install
            </PenLink>
            <PenLink href="/guides/" out={false}>
              Guides
            </PenLink>
            <PenLink href="/tools/grammar-privacy-checker/" out={false}>
              Privacy check
            </PenLink>
          </nav>
        </header>
        <main>
          <div {...stylex.props(g.cover)}>
            <span {...stylex.props(g.ghost)}>
              <GhostWord lines={['GUI', 'DES']} tone="sky" style={{ right: '-0.06em', top: 24, fontSize: 'clamp(170px, 24vw, 360px)', zIndex: -1 }} />
            </span>
            <div {...stylex.props(g.wrap)}>
              <RunningHead cols={['Guides', `${guides.length} articles`, <time dateTime={checked.iso}>Updated {checked.words}</time>]} seed={seed} />
              <div {...stylex.props(g.coverGrid)}>
                <div {...stylex.props(g.coverText)}>
                  <PageTitle level={1} lines={['Guides &', 'answers']} />
                  <div {...stylex.props(g.answer)}>
                    <p {...stylex.props(g.lede)}>
                      Plain, primary-sourced answers about Iris: offline grammar checking on Mac and Windows, honest side-by-sides against Grammarly, Apple Writing Tools, Harper, LanguageTool, QuillBot and Wordtune, and local Hinglish-to-English workflows.
                    </p>
                    <p {...stylex.props(g.lede)}>
                      Want a fast audit of the tool you use today? Try the interactive{' '}
                      <PenLink href="/tools/grammar-privacy-checker/" out={false}>
                        grammar privacy checker
                      </PenLink>
                      .
                    </p>
                  </div>
                  <div {...stylex.props(g.cta)}>
                    <GetIris />
                    <span {...stylex.props(g.ctaMeta)}>
                      <Platforms compact />
                    </span>
                  </div>
                </div>
                <div {...stylex.props(g.coverArt)}>
                  <Drawing art={{ kind: 'Leaves things alone', look: 'sky' }} seed={seed + 1} />
                </div>
              </div>
            </div>
          </div>

          {groups.map((gr, idx) => {
            const onColor = gr.plate !== 'paper';
            return (
              <section key={gr.heading} {...stylex.props(g.spread, gr.plate === 'green' && g.green, gr.plate === 'pink' && g.plate)}>
                <div {...stylex.props(g.wrap, g.stack)}>
                  <RunningHead seed={seed + (idx + 1) * 19} cols={[`${String(idx + 1).padStart(2, '0')} of ${String(groups.length).padStart(2, '0')}`, gr.heading]} />
                  <div {...stylex.props(g.grid)}>
                    <div {...stylex.props(g.side)}>
                      <h2 {...stylex.props(g.title)}>{gr.heading}</h2>
                      <p {...stylex.props(g.p, onColor && g.onPlate)}>{gr.lead}</p>
                    </div>
                    <div {...stylex.props(g.body)}>
                      <ul {...stylex.props(g.moreList)}>
                        {gr.items.map((item, i) => (
                          <li key={item.slug} {...stylex.props(g.moreItem)} style={{ backgroundImage: penLine(seed + idx * 50 + i) }}>
                            <PenLink href={`/${item.slug}/`} out={false} ribbon={onColor ? 'paper' : 'pink'}>
                              {item.short}
                            </PenLink>
                            <p {...stylex.props(g.moreText, onColor && g.onPlate)}>
                              <Rich text={item.answer[0]} />
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </main>
      </div>
      <footer {...stylex.props(g.wrap, g.foot)}>
        <PageTitle lines={['Go write', 'something']} small />
        <div {...stylex.props(g.cta)}>
          <GetIris ribbon="paper" />
          <span {...stylex.props(g.ctaMeta)}>
            <Platforms />
          </span>
        </div>
        <div {...stylex.props(g.footMeta)}>
          <PenLink ribbon="paper" out={false} href="/">
            Home
          </PenLink>
          <PenLink ribbon="paper" out={false} href="/tools/grammar-privacy-checker/">
            Privacy checker
          </PenLink>
          <PenLink ribbon="paper" href={links.code}>
            Source code
          </PenLink>
          <PenLink ribbon="paper" href={links.problem}>
            Report a problem
          </PenLink>
          <span>Made by Abhishek · Free &amp; open source</span>
        </div>
        <PenRule seed={9} color="rgb(42 26 22 / 0.4)" />
      </footer>
    </>
  );
}
