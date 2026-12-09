// Shared static chrome for Iris's non-landing content pages (guide articles, /guides/ hub,
// and /tools/grammar-privacy-checker/): torn paper sheet, clean single-row masthead with active
// marker swipe, and a calm, zero-animation riso back-cover footer holding the landing footer's
// finished day frame still.
import * as stylex from '@stylexjs/stylex';
import type React from 'react';
import type { ReactNode } from 'react';
import { links } from './content';
import { roughRings, Stub } from './Footer';
import { GetIris, PageTitle, PenLink, Platforms, Wordmark } from './parts';
import { blotMask, dipPenStyle, Printed, ribbonMask, seedOf } from './pen';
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
export type ContentPageKind = 'hub' | 'guide' | 'tool';

const MARK = { w: 155, h: 100, crop: 0.26 };
const SUN = { x: 143, y: -6, size: 34 };
const RING_COUNT = 3;
const RING_OUTER = 30 + (RING_COUNT - 1) * 17 + 2.4 + 5.5; // radii 30, 47, 64 + wobble + stroke
const BUTTERFLIES = [
  { sprite: 'monarch', x: 18, y: 7, size: 13, tilt: -10, restScale: null },
  { sprite: 'rose', x: 64, y: 9, size: 11, tilt: 12, restScale: '0.82 1' },
  { sprite: 'white', x: 119, y: 9, size: 10, tilt: -4, restScale: null },
] as const;

const GUIDE_LINKS = [
  { key: 'hub', href: '/guides/', label: 'All guides' },
  { key: 'tool', href: '/tools/grammar-privacy-checker/', label: 'Privacy checker' },
  { key: 'free-grammarly-alternative', href: '/free-grammarly-alternative/', label: 'Free Grammarly alternative' },
  { key: 'offline-grammar-checker', href: '/offline-grammar-checker/', label: 'Offline grammar checker' },
  { key: 'iris-vs-grammarly', href: '/iris-vs-grammarly/', label: 'Iris vs Grammarly' },
] as const;

const pct = (v: number, of: number) => `${+((v / of) * 100).toFixed(3)}%`;
const atMark = (x: number, y: number, size: number): React.CSSProperties => ({
  left: pct(x - size / 2, MARK.w),
  top: pct(y - size / 2, MARK.h),
  width: pct(size, MARK.w),
  aspectRatio: '1',
});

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

  // ── Static back-cover footer: riso sky plate, calm static composition, zero animation.
  foot: {
    position: 'relative',
    zIndex: 0,
    overflow: 'clip',
    marginTop: -16,
    paddingTop: 16,
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    backgroundColor: ink.sky,
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
    color: ink.i12,
  },
  footWrap: {
    position: 'relative',
    width: '100%',
    maxWidth: 1280,
    marginInline: 'auto',
    paddingInline: 'clamp(20px, 5vw, 72px)',
    paddingTop: { default: 'clamp(40px, 4.5vw, 60px)', [MOBILE]: 32 },
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) auto', [MOBILE]: 'minmax(0, 1fr)' },
    gridTemplateAreas: { default: '"title title" "call mark"', [MOBILE]: '"title" "call" "mark"' },
    gap: { default: '22px clamp(24px, 4vw, 56px)', [MOBILE]: '18px' },
    alignItems: 'end',
  },
  titleArea: { gridArea: 'title', position: 'relative', zIndex: 3 },
  call: {
    gridArea: 'call',
    position: 'relative',
    zIndex: 3,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: { default: 22, [MOBILE]: 18 },
    paddingBottom: { default: 'clamp(24px, 2.6vw, 36px)', [MOBILE]: 16 },
  },
  cta: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: { default: 'center', [MOBILE]: 'flex-start' },
    flexDirection: { default: 'row', [MOBILE]: 'column' },
    gap: { default: '14px 22px', [MOBILE]: 10 },
  },
  ctaMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    fontSize: { default: 12.5, [MOBILE]: 11.5 },
    lineHeight: { default: 1.5, [MOBILE]: 1.45 },
    color: ink.i12,
  },
  navStack: { display: 'flex', flexDirection: 'column', gap: 14 },
  links: { display: 'flex', flexWrap: 'wrap', gap: { default: '10px 24px', [MOBILE]: '10px 18px' }, alignItems: 'center' },

  // ── StillMark: the landing footer's finished day frame held completely still.
  markCell: {
    gridArea: 'mark',
    position: 'relative',
    justifySelf: { default: 'end', [MOBILE]: 'center' },
    alignSelf: 'end',
    maxWidth: '100%',
  },
  mark: {
    position: 'relative',
    display: 'block',
    lineHeight: 0,
    fontSize: { default: 'clamp(132px, 19vw, 280px)', [MOBILE]: 112 },
    marginBottom: { default: 'calc(-0.26 * clamp(132px, 19vw, 280px))', [MOBILE]: 'calc(-0.26 * 112px)' },
  },
  letters: { display: 'block', position: 'relative', zIndex: 1 },
  layer: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  behind: { zIndex: 0 },
  front: { zIndex: 2 },
  ringsSvg: { position: 'absolute', overflow: 'visible', height: 'auto' },
  sun: { position: 'absolute' },
  fly: { position: 'absolute' },
  sprite: { position: 'absolute', inset: 0, width: '100%', height: '100%' },
});

/** Paper sheet with the landing page's hand-torn bottom edge and two-layer cast shadow. */
export function ContentSheet({ edge, children }: { edge: SheetEdge; children: ReactNode }) {
  return (
    <div {...stylex.props(tornEdge.wrap)}>
      <div aria-hidden {...stylex.props(tornEdge.shadow)}>
        <div {...stylex.props(tornEdge.fill, tornEdge[edge])} />
      </div>
      <div {...stylex.props(tornEdge.sheet, tornEdge.clip)}>{children}</div>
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

/** Shared masthead across all 20 content pages: single-row on mobile, baseline-locked Nib & Pool states. */
export function ContentHeader({ current }: { current: ContentPageKind }) {
  const privacyLabel = (
    <>
      <span {...stylex.props(c.labelDesktop)}>Privacy check</span>
      <span {...stylex.props(c.labelMobile)}>Privacy</span>
    </>
  );
  return (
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
      </nav>
    </header>
  );
}

/** Static, zero-animation version of the landing footer's finished day composition. */
function StillMark() {
  const rings = roughRings(RING_COUNT, 24, 1);
  return (
    <span {...stylex.props(c.mark)}>
      <span aria-hidden {...stylex.props(c.layer, c.behind)}>
        <svg
          viewBox={`${-RING_OUTER} ${-RING_OUTER} ${RING_OUTER * 2} ${RING_OUTER * 2}`}
          {...stylex.props(c.ringsSvg)}
          style={atMark(SUN.x, SUN.y, RING_OUTER * 2)}
        >
          {rings.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="rgb(150 184 230)" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        <span {...stylex.props(c.sun)} style={atMark(SUN.x, SUN.y, SUN.size)}>
          <img src="/sprite/sun-rays.png" alt="" loading="lazy" decoding="async" {...stylex.props(c.sprite)} style={{ rotate: '8deg' }} />
          <img src="/sprite/sun-glints.png" alt="" loading="lazy" decoding="async" {...stylex.props(c.sprite)} />
          <img src="/sprite/sun-face.png" alt="" loading="lazy" decoding="async" {...stylex.props(c.sprite)} />
        </span>
      </span>
      <span {...stylex.props(c.letters)}>
        <Wordmark size="1em" />
      </span>
      <span aria-hidden {...stylex.props(c.layer, c.front)}>
        {BUTTERFLIES.map((b) => (
          <span key={b.sprite} {...stylex.props(c.fly)} style={{ ...atMark(b.x, b.y, b.size), rotate: `${b.tilt}deg` }}>
            <img
              src={`/sprite/${b.sprite}-wings.png`}
              alt=""
              loading="lazy"
              decoding="async"
              {...stylex.props(c.sprite)}
              style={b.restScale ? { scale: b.restScale } : undefined}
            />
            <img src={`/sprite/${b.sprite}-body.png`} alt="" loading="lazy" decoding="async" {...stylex.props(c.sprite)} />
          </span>
        ))}
      </span>
    </span>
  );
}

/** Shared static back-cover footer across all 20 content pages: riso sky plate, two nav rows,
 *  torn back-cover stub, and the static cropped IRIS wordmark with sun, 3 rings and 3 butterflies. */
export function StaticFooter({ title, current, slug }: { title: [string, string]; current: ContentPageKind; slug?: string }) {
  const guideNav = GUIDE_LINKS.filter((item) => {
    if (current === 'hub' && item.key === 'hub') return false;
    if (current === 'tool' && item.key === 'tool') return false;
    if (slug && item.key === slug) return false;
    return true;
  });
  return (
    <footer {...stylex.props(c.foot)} aria-labelledby="static-foot-title">
      <div {...stylex.props(c.footWrap)}>
        <div {...stylex.props(c.titleArea)}>
          <PageTitle id="static-foot-title" lines={title} small />
        </div>
        <div {...stylex.props(c.call)}>
          <div {...stylex.props(c.cta)}>
            <GetIris ribbon="paper" />
            <span {...stylex.props(c.ctaMeta)}>
              <Platforms />
            </span>
          </div>
          <div {...stylex.props(c.navStack)}>
            <nav aria-label="Iris" {...stylex.props(c.links)}>
              <PenLink ribbon="paper" out={false} href="/">
                Home
              </PenLink>
              <PenLink ribbon="paper" out={false} href="/#install">
                Install
              </PenLink>
              <PenLink ribbon="paper" href={links.code}>
                Source code
              </PenLink>
              <PenLink ribbon="paper" href={links.problem}>
                Report a problem
              </PenLink>
            </nav>
            <nav aria-label="Guides" {...stylex.props(c.links)}>
              {guideNav.map((item) => (
                <PenLink key={item.key} ribbon="paper" out={false} href={item.href}>
                  {item.label}
                </PenLink>
              ))}
            </nav>
          </div>
          <Stub />
        </div>
        <div {...stylex.props(c.markCell)}>
          <StillMark />
        </div>
      </div>
    </footer>
  );
}
