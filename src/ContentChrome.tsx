// Shared static chrome for Iris's non-landing content pages (guide articles, /guides/ hub,
// and /tools/grammar-privacy-checker/): torn paper sheet, clean single-row masthead with active
// marker swipe that stays on the screen, and a calm, zero-animation riso back-cover footer holding the landing footer's
// finished day frame still.
import * as stylex from '@stylexjs/stylex';
import type React from 'react';
import type { ReactNode } from 'react';
import { links } from './content';
import { FootCard, FootScene, GUIDE_FEATURED_SLUGS, TOOL_FEATURED_SLUGS, type FootLinkGroup } from './Footer';
import { guides } from './guides';
import { StarLink, Wordmark } from './parts';
import { blotMask, dipPenStyle, PenRule, Printed, ribbonMask, seedOf } from './pen';
import { ink, tex } from './tokens.stylex';

const MOBILE = '@media (max-width: 760px)';

// Hand-torn bottom edge for the page sheet lifting off the sky footer: slow, uneven facets
// matching deskStage and macStage, with pixel offsets so the tear depth stays constant across
// tall sheets. Separate phone polygon keeps facet runs long instead of shrinking into sawtooth.
export const TORN_FOOT_DESKTOP =
  'polygon(0 0, 100% 0, 100% calc(100% - 4px), 91% calc(100% - 10px), 78% calc(100% - 1px), 64% calc(100% - 9px), 58% calc(100% - 6px), 41% calc(100% - 14px), 22% calc(100% - 3px), 8% calc(100% - 9px), 0 calc(100% - 2px))';
export const TORN_FOOT_MOBILE =
  'polygon(0 0, 100% 0, 100% calc(100% - 3px), 79% calc(100% - 8px), 52% calc(100% - 1px), 30% calc(100% - 7px), 14% calc(100% - 4px), 0 calc(100% - 9px))';

export type SheetEdge = 'paper' | 'green' | 'pink';
export type ContentPageKind = 'hub' | 'guide' | 'tool' | 'download';

const guideMeta = (slug: string) => {
  const g = guides.find((item) => item.slug === slug);
  return g ? { key: g.slug, href: `/${g.slug}/`, label: g.short } : null;
};

const GUIDE_LINKS = [
  { key: 'hub', href: '/guides/', label: 'All guides' },
  ...GUIDE_FEATURED_SLUGS.map(guideMeta).filter((x): x is { key: string; href: string; label: string } => Boolean(x)),
];

const TOOL_LINKS = [
  { key: 'tool', href: '/tools/grammar-privacy-checker/', label: 'Privacy checker' },
  ...TOOL_FEATURED_SLUGS.map(guideMeta).filter((x): x is { key: string; href: string; label: string } => Boolean(x)),
];

export const tornEdge = stylex.create({
  wrap: { position: 'relative', zIndex: 1 },
  // Two-layer cast shadow following the torn bottom contour (clip-path runs after filter in CSS,
  // so the filter lives on this outer strip and the polygon clip on its inner fill).
  shadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 160,
    zIndex: 0,
    pointerEvents: 'none',
    overflowAnchor: 'none',
    filter: 'drop-shadow(0 2px 1px rgb(42 26 22 / 0.3)) drop-shadow(0 13px 16px rgb(42 26 22 / 0.2))',
  },
  // Tucked 1px under the sheet so anti-aliased edge pixels never halo along diagonal facets.
  fill: {
    position: 'absolute',
    inset: 0,
    transform: 'translateY(-1px)',
    clipPath: { default: TORN_FOOT_DESKTOP, [MOBILE]: TORN_FOOT_MOBILE },
  },
  paper: { backgroundColor: ink.paper },
  green: { backgroundColor: 'rgb(178 216 186)' },
  pink: { backgroundColor: 'rgb(246 172 207)' },
  sheet: {
    position: 'relative',
    zIndex: 1,
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    clipPath: { default: TORN_FOOT_DESKTOP, [MOBILE]: TORN_FOOT_MOBILE },
  },
  // Landing sheet wrapper: omits full-page clip-path so only #questions carries the 14px torn
  // bottom polygon instead of forcing a 9400px clip-mask render pass over the entire document.
  sheetPlain: {
    position: 'relative',
    zIndex: 1,
  },
  tornClip: {
    clipPath: { default: TORN_FOOT_DESKTOP, [MOBILE]: TORN_FOOT_MOBILE },
  },
  clip: { overflow: 'clip' },
});

const c = stylex.create({
  wrap: { position: 'relative', width: '100%', maxWidth: 1280, marginInline: 'auto', paddingInline: 'clamp(20px, 5vw, 72px)' },

  // ── Masthead: stays clean on paper, single row on phones, Nib & Pool dip-pen link states.
  masthead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: { default: 24, [MOBILE]: 12 },
    paddingTop: { default: 24, [MOBILE]: 18 },
    zIndex: 2,
  },
  // The row's own height: 24 or 18 above the wordmark's 34 or 30.
  menuPlace: { display: 'block', height: { default: 61, [MOBILE]: 48 } },
  home: {
    display: 'inline-flex',
    flex: 'none',
    color: ink.i12,
    textDecoration: 'none',
    fontSize: { default: 34, [MOBILE]: 30 },
    lineHeight: 1,
  },
  nav: {
    display: 'flex',
    alignItems: 'baseline',
    gap: { default: 'clamp(14px, 2.4vw, 28px)', [MOBILE]: 14 },
    fontSize: { default: 14, [MOBILE]: 12.5 },
  },
  navItem: {
    position: 'relative',
    display: 'inline-block',
    isolation: 'isolate',
    lineHeight: '20px',
    paddingBlock: '4px 6px',
    fontWeight: 450,
    color: ink.i12,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    flex: 'none',
  },
  desktopOnly: { display: { default: 'inline-block', [MOBILE]: 'none' } },
  navActive: { fontWeight: 560 },
  navLabel: { position: 'relative', zIndex: 1 },
  labelDesktop: { display: { default: 'inline', [MOBILE]: 'none' } },
  labelMobile: { display: { default: 'none', [MOBILE]: 'inline' } },
  // Positioned from the measured 19px Martian Mono baseline inside the 30px nav box (both 14px & 12.5px).
  nlThin: { position: 'absolute', left: 0, right: 0, top: 22, height: 3, zIndex: -1, pointerEvents: 'none' },
  nlThick: { position: 'absolute', left: 0, right: 0, top: 21, height: 4, zIndex: -1, pointerEvents: 'none' },
  nlHoverBlot: { position: 'absolute', right: -2, top: 21, width: 4.5, height: 4, zIndex: -1, pointerEvents: 'none' },
  nlActive: { position: 'absolute', left: -1, right: -1, top: 21, height: 4.5, zIndex: -1, pointerEvents: 'none' },
  nlActiveBlot: { position: 'absolute', right: -2.5, top: 20.5, width: 6.5, height: 5.5, zIndex: -1, pointerEvents: 'none' },

  // ── Static back-cover footer: shared True Iris Riso sky + square paper card + overlapping dunes.
  foot: {
    position: 'relative',
    zIndex: 0,
    overflow: 'clip',
    marginTop: -16,
    paddingTop: 16,
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    backgroundColor: 'rgb(48 146 88)',
    color: ink.i12,
  },
  skyDay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 80,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundColor: ink.sky,
    backgroundImage: 'url(/art/footer-sky-day.png)',
    backgroundSize: '210px 210px',
    backgroundPosition: '0 0',
    imageRendering: 'pixelated',
  },
});

/** Paper sheet with the landing page's hand-torn bottom edge and two-layer cast shadow. It leaves the
 *  menu its place at the top, unless `under` is off and the page's own picture runs up behind it. */
export function ContentSheet({ edge, under = true, children }: { edge: SheetEdge; under?: boolean; children: ReactNode }) {
  return (
    <div {...stylex.props(tornEdge.wrap)}>
      <div aria-hidden {...stylex.props(tornEdge.shadow)}>
        <div {...stylex.props(tornEdge.fill, tornEdge[edge])} />
      </div>
      <div {...stylex.props(tornEdge.sheet, tornEdge.clip)}>
        {under && <span aria-hidden {...stylex.props(c.menuPlace)} />}
        {children}
      </div>
    </div>
  );
}

function NavItem({
  href,
  label,
  seed,
  active,
  desktopOnly = false,
}: {
  href?: string;
  label: ReactNode;
  seed: number;
  active?: 'page' | 'true';
  desktopOnly?: boolean;
}) {
  const marks = active ? (
    <>
      <span aria-hidden data-nl-act="" {...stylex.props(c.nlActive)}>
        <Printed mask="" color="pinkText" style={dipPenStyle(seed)} />
      </span>
      <span aria-hidden data-nl-ablot="" {...stylex.props(c.nlActiveBlot)}>
        <Printed mask={blotMask} color="pinkText" />
      </span>
    </>
  ) : (
    <>
      <span aria-hidden data-nl-thin="" {...stylex.props(c.nlThin)}>
        <Printed mask={ribbonMask(seed, 1)} color="pink" />
      </span>
      <span aria-hidden data-nl-thick="" {...stylex.props(c.nlThick)}>
        <Printed mask={ribbonMask(seed, 1.35)} color="pink" />
      </span>
      <span aria-hidden data-nl-hblot="" {...stylex.props(c.nlHoverBlot)}>
        <Printed mask={blotMask} color="pink" />
      </span>
    </>
  );

  const inner = (
    <>
      {marks}
      <span {...stylex.props(c.navLabel)}>{label}</span>
    </>
  );

  if (active === 'page' || !href) {
    return (
      <span aria-current="page" data-navlink="active" {...stylex.props(c.navItem, c.navActive, desktopOnly && c.desktopOnly)}>
        {inner}
      </span>
    );
  }
  return (
    <a
      href={href}
      aria-current={active}
      data-navlink={active ? 'active' : ''}
      {...stylex.props(c.navItem, active && c.navActive, desktopOnly && c.desktopOnly)}
    >
      {inner}
    </a>
  );
}

/** What every page's menu sits in: pinned to the top of the screen, clear until the page moves, then
 *  on a strip of paper with a pen line under it (global.css, [data-site-bar]). `phone="leaves"`: on
 *  phones it scrolls away with the page, where something else takes over (the landing's jump bar). */
export function SiteBar({ phone, children }: { phone?: 'leaves'; children: ReactNode }) {
  return (
    <div data-site-bar="" data-phone={phone}>
      <span aria-hidden data-bar-paper>
        <PenRule seed={23} color="rgb(42 26 22 / 0.28)" />
      </span>
      <div data-bar-row>{children}</div>
    </div>
  );
}

/** Shared masthead across all the content pages and the download page: single-row on mobile, baseline-locked Nib & Pool states. */
export function ContentHeader({ current }: { current: ContentPageKind }) {
  const privacyLabel = (
    <>
      <span {...stylex.props(c.labelDesktop)}>Privacy check</span>
      <span {...stylex.props(c.labelMobile)}>Privacy</span>
    </>
  );
  return (
    <SiteBar>
    <header {...stylex.props(c.wrap, c.masthead)}>
      <a href="/" aria-label="Iris home" {...stylex.props(c.home)}>
        <Wordmark size="1em" />
      </a>
      <nav aria-label="Iris" {...stylex.props(c.nav)}>
        <NavItem href="/#moment" label="How it works" seed={seedOf('How it works')} desktopOnly />
        <NavItem href="/#install" label="Install" seed={seedOf('Install')} />
        <NavItem
          href={current === 'hub' ? undefined : '/guides/'}
          label="Guides"
          seed={seedOf('Guides')}
          active={current === 'hub' ? 'page' : current === 'guide' ? 'true' : undefined}
        />
        <NavItem
          href={current === 'tool' ? undefined : '/tools/grammar-privacy-checker/'}
          label={privacyLabel}
          seed={seedOf('Privacy check')}
          active={current === 'tool' ? 'page' : undefined}
        />
        <span {...stylex.props(c.desktopOnly)}>
          <StarLink />
        </span>
      </nav>
    </header>
    </SiteBar>
  );
}

/** Shared static Meadow Card footer across all 20 content pages: zero JS, matches the
 *  landing footer's finished day frame pixel for pixel apart from its filtered link sets. */
export function StaticFooter({ title, current, slug }: { title: [string, string]; current: ContentPageKind; slug?: string }) {
  const keep = (key: string) => {
    if (current === 'hub' && key === 'hub') return false;
    if (current === 'tool' && key === 'tool') return false;
    if (slug && key === slug) return false;
    return true;
  };
  const groups: FootLinkGroup[] = [
    {
      heading: 'Iris',
      items: [
        { label: 'Home', href: '/' },
        { label: 'Install', href: '/#install' },
        { label: 'Source code', href: links.code, out: true },
        { label: 'Report a problem', href: links.problem, out: true },
      ],
    },
    {
      heading: 'Guides',
      items: GUIDE_LINKS.filter((item) => keep(item.key))
        .slice(0, 3)
        .map((item) => ({ label: item.label, href: item.href })),
    },
    {
      heading: 'Tools & more',
      items: TOOL_LINKS.filter((item) => keep(item.key))
        .slice(0, 4)
        .map((item) => ({ label: item.label, href: item.href })),
    },
  ].filter((g) => g.items.length > 0);
  return (
    <footer {...stylex.props(c.foot)} aria-labelledby="static-foot-title" data-static-foot>
      <span aria-hidden {...stylex.props(c.skyDay)} data-foot-sky-day />
      <div data-foot-stage>
        <FootCard titleId="static-foot-title" title={title} groups={groups} />
        <FootScene />
      </div>
    </footer>
  );
}
