// A guide: one page that answers one question someone asks before they find Iris
// (offline grammar checking, Iris vs Grammarly, Hinglish into English). The words are data
// (guides.ts); this is the sheet they're printed on.
//
// Printed like the landing page, with less on it: the same paper sheet over the sky, the
// wordmark, a running head, the stair headline, brush section heads over pen rules, and the
// one brush button. No flower: a guide is for reading, and the flower is the landing page's.
// No script either: everything here reads as it is.
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { links } from './content';
import { checked, guides, type Block, type Guide } from './guides';
import { GetIris, KeyRow, PageTitle, PenLink, Platforms, RunningHead, Wordmark } from './parts';
import { HandTick, PenRule, penLine, seedOf } from './pen';
import { font, ink, tex } from './tokens.stylex';

const MOBILE = '@media (max-width: 760px)';

const g = stylex.create({
  sheet: {
    position: 'relative',
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    boxShadow: '0 2px 2px rgb(42 26 22 / 0.1), 0 18px 30px -6px rgb(42 26 22 / 0.28), 0 46px 70px -10px rgb(42 26 22 / 0.3)',
  },
  wrap: { width: '100%', maxWidth: 1280, marginInline: 'auto', paddingInline: 'clamp(20px, 5vw, 72px)' },
  masthead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: { default: 24, [MOBILE]: 18 } },
  home: { display: 'inline-flex', color: ink.i12, textDecoration: 'none' },
  nav: { display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.4vw, 28px)' },
  intro: { display: 'flex', flexDirection: 'column', gap: { default: 28, [MOBILE]: 20 }, paddingTop: { default: 'clamp(40px, 6vw, 80px)', [MOBILE]: 28 } },
  answer: { display: 'flex', flexDirection: 'column', gap: 12, maxWidth: '62ch' },
  lede: { fontSize: { default: 'clamp(15.5px, 1.4vw, 17.5px)', [MOBILE]: 15 }, lineHeight: 1.6, color: ink.i12, margin: 0 },
  cta: { display: 'flex', flexWrap: 'wrap', alignItems: { default: 'center', [MOBILE]: 'flex-start' }, flexDirection: { default: 'row', [MOBILE]: 'column' }, gap: { default: '18px 24px', [MOBILE]: 10 } },
  ctaMeta: { display: 'flex', flexDirection: 'column', gap: 3, fontSize: { default: 12.5, [MOBILE]: 11.5 }, lineHeight: 1.4, color: ink.i12 },
  body: { display: 'flex', flexDirection: 'column', gap: { default: 'clamp(44px, 5vw, 64px)', [MOBILE]: 36 }, paddingBlock: { default: 'clamp(56px, 7vw, 96px)', [MOBILE]: 44 }, maxWidth: 880 },
  head: { display: 'flex', flexDirection: 'column', gap: { default: 10, [MOBILE]: 8 } },
  headTitle: { fontFamily: font.brush, fontSize: { default: 'clamp(26px, 2.6vw, 34px)', [MOBILE]: 25 }, lineHeight: 1.1, margin: 0, fontWeight: 400, color: ink.i12 },
  headDetail: { fontSize: { default: 14, [MOBILE]: 13.5 }, lineHeight: 1.65, color: ink.i11, margin: 0 },
  section: { display: 'flex', flexDirection: 'column', gap: { default: 18, [MOBILE]: 14 } },
  p: { fontSize: { default: 15, [MOBILE]: 14 }, lineHeight: { default: 1.7, [MOBILE]: 1.65 }, color: ink.i11, margin: 0, maxWidth: '66ch' },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: '66ch' },
  item: { display: 'flex', alignItems: 'baseline', gap: 12, fontSize: { default: 15, [MOBILE]: 14 }, lineHeight: { default: 1.7, [MOBILE]: 1.65 }, color: ink.i11 },
  tick: { flex: 'none', transform: 'translateY(2px)' },
  // The comparison: a printed table, rows ruled by the pen, the row names quieter. On a phone
  // each row stacks: its name, then each side under its brush name.
  table: { width: '100%', borderCollapse: 'collapse', fontSize: { default: 13.5, [MOBILE]: 13 }, lineHeight: 1.55, color: ink.i11, display: { default: 'table', [MOBILE]: 'block' } },
  thead: { display: { default: 'table-header-group', [MOBILE]: 'none' } },
  tbody: { display: { default: 'table-row-group', [MOBILE]: 'block' } },
  th: { textAlign: 'left', verticalAlign: 'bottom', paddingBlock: '0 10px', paddingInline: '0 18px', fontFamily: font.brush, fontWeight: 400, fontSize: 24, lineHeight: 1.1, color: ink.i12 },
  row: { backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 6px' },
  tr: { display: { default: 'table-row', [MOBILE]: 'grid' }, gap: { default: 0, [MOBILE]: 8 }, paddingBlock: { default: 0, [MOBILE]: 14 } },
  rowHead: { textAlign: 'left', verticalAlign: 'top', paddingBlock: { default: 14, [MOBILE]: 0 }, paddingInline: '0 18px', fontWeight: { default: 450, [MOBILE]: 560 }, color: { default: ink.i10, [MOBILE]: ink.i12 }, width: { default: '22%', [MOBILE]: 'auto' } },
  cell: {
    verticalAlign: 'top',
    paddingBlock: { default: 14, [MOBILE]: 0 },
    paddingInline: '0 18px',
    width: { default: '39%', [MOBILE]: 'auto' },
    '::before': { content: { default: 'none', [MOBILE]: 'attr(data-label)' }, display: 'block', fontFamily: font.brush, fontSize: 19, lineHeight: 1.2, color: ink.i12 },
  },
  ours: { color: ink.i12 },
  keys: { display: 'inline-flex', verticalAlign: 'middle', marginBlock: -4 },
  qa: { display: 'flex', flexDirection: 'column', gap: 6 },
  q: { fontSize: { default: 15, [MOBILE]: 14 }, fontWeight: 560, lineHeight: 1.5, color: ink.i12, margin: 0 },
  sources: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  more: { display: 'flex', flexWrap: 'wrap', gap: '10px 24px' },
  // The foot: a band of the sky the sheet lies on, with the one action.
  foot: { paddingBlock: { default: 'clamp(44px, 6vw, 72px)', [MOBILE]: 36 }, display: 'flex', flexDirection: 'column', gap: 22 },
  footMeta: { display: 'flex', flexWrap: 'wrap', gap: '8px 24px', fontSize: 12.5, color: ink.i12 },
});

/** A section's head: its name in brush over the heading rule (parts.tsx's SectionHead, as an h2,
 *  since a guide's sections sit right under its h1). */
function Head({ title, children, seed }: { title: string; children?: ReactNode; seed: number }) {
  return (
    <div {...stylex.props(g.head)}>
      <h2 {...stylex.props(g.headTitle)}>{title}</h2>
      <PenRule seed={seed} strong />
      {children && <p {...stylex.props(g.headDetail)}>{children}</p>}
    </div>
  );
}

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
              {a}
            </td>
            <td data-label={head[2]} {...stylex.props(g.cell)}>
              {b}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ('p' in b)
          return (
            <p key={i} {...stylex.props(g.p)}>
              <Rich text={b.p} />
            </p>
          );
        if ('list' in b || 'cons' in b)
          return (
            <ul key={i} {...stylex.props(g.list)}>
              {('list' in b ? b.list : b.cons).map((li) => (
                <li key={li} {...stylex.props(g.item)}>
                  <span {...stylex.props(g.tick)}>{'list' in b ? <HandTick size={14} /> : <PenCross />}</span>
                  <span>
                    <Rich text={li} />
                  </span>
                </li>
              ))}
            </ul>
          );
        return <Compare key={i} {...b.compare} />;
      })}
    </>
  );
}

export function GuidePage({ guide }: { guide: Guide }) {
  const others = guides.filter((o) => o.slug !== guide.slug);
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
          </nav>
        </header>
        <main {...stylex.props(g.wrap)}>
          <div {...stylex.props(g.intro)}>
            <RunningHead cols={['Guide', guide.short, <time dateTime={checked.iso}>Updated {checked.words}</time>]} seed={seedOf(guide.slug)} />
            <PageTitle level={1} lines={guide.h1} />
            <div {...stylex.props(g.answer)}>
              {guide.answer.map((a) => (
                <p key={a} {...stylex.props(g.lede)}>
                  {a}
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
          <div {...stylex.props(g.body)}>
            {guide.sections.map((s, i) => (
              <section key={s.heading} {...stylex.props(g.section)}>
                <Head title={s.heading} seed={seedOf(guide.slug) + i} />
                <Blocks blocks={s.blocks} />
              </section>
            ))}
            <section {...stylex.props(g.section)}>
              <Head title="Questions" seed={seedOf(guide.slug + 'q')} />
              {guide.questions.map((qa) => (
                <div key={qa.q} {...stylex.props(g.qa)}>
                  <h3 {...stylex.props(g.q)}>{qa.q}</h3>
                  <p {...stylex.props(g.p)}>{qa.a}</p>
                </div>
              ))}
            </section>
            <section {...stylex.props(g.section)}>
              <Head title="Sources" seed={seedOf(guide.slug + 's')}>
                Checked on {checked.words}.
              </Head>
              <ul {...stylex.props(g.sources)}>
                {guide.sources.map((s) => (
                  <li key={s.href}>
                    <PenLink href={s.href} out={/^https?:/.test(s.href)}>
                      {s.label}
                    </PenLink>
                  </li>
                ))}
              </ul>
            </section>
            <section {...stylex.props(g.section)}>
              <Head title="More about Iris" seed={seedOf(guide.slug + 'm')} />
              <div {...stylex.props(g.more)}>
                {others.map((o) => (
                  <PenLink key={o.slug} href={`/${o.slug}/`} out={false}>
                    {o.short}
                  </PenLink>
                ))}
                <PenLink href="/" out={false}>
                  How Iris works
                </PenLink>
              </div>
            </section>
          </div>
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
