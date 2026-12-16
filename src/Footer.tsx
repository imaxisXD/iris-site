// The foot: "True Iris Riso Print" Meadow Card + Storyboarded `IRIS` Sprout & DOF Ecosystem.
//
// /* ─────────────────────────────────────────────────────────
//  * FOOTER ANIMATION STORYBOARD (Interface Craft)
//  *
//  * Read top-to-bottom. Trigger: card reveal completes (--reveal >= 0.90) or ⌃⌥G replay.
//  * Ambient layers (L→R Bayer clouds, back/front DOF butterflies) glide whenever footShown > 0.05.
//  *
//  *    0ms   Card settled (3-plane parallax complete); clouds gliding L→R; DOF butterflies flowing
//  *  120ms   `I` sprouts from grass root (scale 0.72×0.14 → 0.93×1.12 → 1.0, tilt -5° → 0°)
//  *  220ms   `R` sprouts with botanical overshoot bounce (+100ms stagger, tilt +4° → 0°)
//  *  320ms   `i` sprouts (+100ms stagger, tilt -6° → 0°)
//  *  420ms   `S` sprouts (+100ms stagger, tilt +5° → 0°)
//  *  760ms   Monarch enters low from left, arcs onto `I` → lands at 1910ms (0.05em dip)
//  * 1020ms   Rose enters low from left, arcs onto `R`    → lands at 2170ms (0.05em dip)
//  * 1280ms   White enters low from left, arcs onto `S`   → lands at 2430ms (0.05em dip)
//  * 2930ms   All 3 perched butterflies begin pixel-snapped meadow wander
//  * ───────────────────────────────────────────────────────── */
//
// Nothing here changes size: everything that moves uses GPU transforms and opacity.

import * as stylex from '@stylexjs/stylex';
import type React from 'react';
import { createContext, useContext } from 'react';
import { links } from './content';
import { FOOTER_BUCKETS } from './footerScene';
import { guides } from './guides';
import { GetIris, KeyRow, PageTitle, PenLink, Platforms, Wordmark } from './parts';
import { PenRule, rng } from './pen';
import { font, ink, tex } from './tokens.stylex';

export const TIMING = {
  irisSprout: 120,   // first `IRIS` letter begins sprouting out of grass root
  irisGap:    100,   // stagger between I → R → i → S root pops
  sproutMs:   620,   // underdamped botanical spring bounce duration
  flyIn:      760,   // monarch enters low from left after `IRIS` pops out
  flyGap:     260,   // stagger between monarch → rose → white entrances
  flightMs:   1150,  // arc flight duration to each letter crown
  wanderWait: 500,   // beat after final landing before butterflies begin wandering
};

export type FootLinkItem = {
  label: string;
  href: string;
  out?: boolean;
};

export type FootLinkGroup = {
  heading: string;
  items: FootLinkItem[];
};

const MARK = { w: 168, h: 94 };
const SUN = { turnMs: 24000 };

/* Drifting Bayer cumulus clouds gliding continuously left → right behind the floating card (z:1). */
const CLOUDS = {
  items: [
    { kind: 1, w: 420, h: 160, top: 146, restX: '-3%', durS: 82,  delayS: -14, opacity: 1 },
    { kind: 2, w: 340, h: 140, top: 172, restX: '75%', durS: 96,  delayS: -66, opacity: 1 },
    { kind: 3, w: 260, h: 108, top: 54,  restX: '14%', durS: 118, delayS: -38, opacity: 0.92 },
    { kind: 2, w: 340, h: 140, top: 104, restX: '64%', durS: 104, delayS: -88, opacity: 0.95 },
  ],
} as const;

/* Three-plane optical depth-of-field butterflies flowing across the footer:
 * - far  (z:2, BEHIND floating card): smaller, softly blurred in open sky — visibly flies behind the card!
 * - mid  (z:2 inside cardBottom): our 3 crisp 1:1 native riso butterflies perched on I, R, S
 * - near (z:6, IN FRONT of meadow): larger foreground bokeh (gentle 2.2-2.6px optical blur, vibrant open-wing silhouette!) */
const DOF_FLIES = {
  far: [
    { sprite: 'white',       size: 26, blur: 1.4, opacity: 0.86, top: '12%', bottom: 'auto', durS: 28, delayS: -2,  bobPx: 14, bobS: 4.4, flapMs: 240, dir: 'lr' as const },
    { sprite: 'rose',        size: 24, blur: 1.7, opacity: 0.82, top: '26%', bottom: 'auto', durS: 34, delayS: -1,  bobPx: 18, bobS: 5.2, flapMs: 270, dir: 'rl' as const },
    { sprite: 'swallowtail', size: 22, blur: 1.8, opacity: 0.78, top: '42%', bottom: 'auto', durS: 31, delayS: -28, bobPx: 14, bobS: 4.8, flapMs: 260, dir: 'lr' as const },
  ],
  near: [
    { sprite: 'monarch', size: 96, blur: 2.2, opacity: 0.90, top: 'auto', bottom: '118px', durS: 20, delayS: -7,  bobPx: 22, bobS: 3.8, flapMs: 320, dir: 'lr' as const },
    { sprite: 'rose',    size: 88, blur: 2.6, opacity: 0.86, top: 'auto', bottom: '44px',  durS: 26, delayS: -10, bobPx: 18, bobS: 4.6, flapMs: 350, dir: 'rl' as const },
  ],
} as const;

/* Three iconic `IRIS` letter butterflies perched directly on the espresso crowns of I, R and S
 * inside the card's bottom-left bay, entering low from the left margin strictly below `PenRule`. */
const BUTTERFLIES = {
  flightMs: TIMING.flightMs,
  flapMs: 160,
  items: [
    {
      sprite: 'monarch' as const,
      letter: 0,
      x: 24,
      y: 14,
      tilt: -10,
      restMs: 2400,
      from: ['-140px', '10px'],
      arc: ['-58px', '-12px'],
      mFrom: ['-90px', '8px'],
      mArc: ['-38px', '-10px'],
    },
    {
      sprite: 'rose' as const,
      letter: 1,
      x: 75,
      y: 14,
      tilt: 12,
      restMs: 2900,
      from: ['-190px', '6px'],
      arc: ['-82px', '-15px'],
      mFrom: ['-120px', '6px'],
      mArc: ['-52px', '-12px'],
    },
    {
      sprite: 'white' as const,
      letter: 3,
      x: 146,
      y: 12,
      tilt: 6,
      restMs: 2100,
      from: ['-250px', '8px'],
      arc: ['-108px', '-13px'],
      mFrom: ['-150px', '8px'],
      mArc: ['-66px', '-11px'],
    },
  ],
} as const;

/* Six rough hand-drawn pale-sky brush loops spreading around the top-right sun behind the card. */
const RINGS = {
  ink: 'rgb(150 184 230)', // Exact named ink.skyGhost
  turnMs: [90000, 120000],
  ratios: [0.27, 0.39, 0.53, 0.68, 0.84, 1.0] as const,
  wobble: 0.045,
};

/* Scroll beats (0 → 1 as --reveal moves through each window) */
const SCROLL = {
  starsOut: { from: 0.1, to: 0.55 },
  dawnIn: { from: 0.15, to: 0.55 },
  sunRises: { from: 0.3, to: 0.75 },
  nightLifts: { from: 0.3, to: 0.85 },
  ringsOut: { from: 0.55, to: 0.9 },
  dawnOut: { from: 0.78, to: 0.94 },
  day: 0.9,
};
const BEAT = {
  starsOut: `clamp(0, (var(--reveal, 1) - ${SCROLL.starsOut.from}) / (${SCROLL.starsOut.to} - ${SCROLL.starsOut.from}), 1)`,
  dawnIn: `clamp(0, (var(--reveal, 1) - ${SCROLL.dawnIn.from}) / (${SCROLL.dawnIn.to} - ${SCROLL.dawnIn.from}), 1)`,
  sunRises: `clamp(0, (var(--reveal, 1) - ${SCROLL.sunRises.from}) / (${SCROLL.sunRises.to} - ${SCROLL.sunRises.from}), 1)`,
  nightLifts: `clamp(0, (var(--reveal, 1) - ${SCROLL.nightLifts.from}) / (${SCROLL.nightLifts.to} - ${SCROLL.nightLifts.from}), 1)`,
  ringsOut: `clamp(0, (var(--reveal, 1) - ${SCROLL.ringsOut.from}) / (${SCROLL.ringsOut.to} - ${SCROLL.ringsOut.from}), 1)`,
  dawnOut: `clamp(0, (var(--reveal, 1) - ${SCROLL.dawnOut.from}) / (${SCROLL.dawnOut.to} - ${SCROLL.dawnOut.from}), 1)`,
};

const REVEAL = { playAt: SCROLL.day };

/* Crisp 2×2 paper stars + a few pixel cross sparkles in open upper sky margins. */
const STARS = {
  twinkleMs: 1800,
  items: [
    { x: 5.5, y: 7, sparkle: true, k: 0.0 },
    { x: 16, y: 3.5, sparkle: false, k: 0.12 },
    { x: 28, y: 5, sparkle: false, k: 0.24 },
    { x: 42, y: 3, sparkle: false, k: 0.36 },
    { x: 62, y: 4, sparkle: true, k: 0.48 },
    { x: 78, y: 3.2, sparkle: false, k: 0.6 },
    { x: 93, y: 8.5, sparkle: true, k: 0.72 },
    { x: 3.8, y: 21, sparkle: false, k: 0.84 },
    { x: 96, y: 24, sparkle: false, k: 0.92 },
  ],
} as const;

const FIREFLY_KEYS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/* Bounded pixel wander over the card's bottom-left paper bay around `IRIS` (stays cleanly below PenRule). */
export const WANDER = { x: [-24, 68], y: [-12, 8], hopMs: [1800, 3200], pause: 0.28, tiltDeg: 16 };
export const DIP = { by: '0.05em', ms: 420 };

const STILL = '@media (prefers-reduced-motion: reduce)';
const WIDE = '@media (min-width: 1360px)';
const TABLET = '@media (max-width: 1199px)';
const MOBILE = '@media (max-width: 760px)';
const TINY = '@media (max-width: 360px)';
const pct = (v: number, of: number) => `${+((v / of) * 100).toFixed(3)}%`;
const ms = (v: number) => `${Math.round(v)}ms`;
const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

const turn = stylex.keyframes({ from: { rotate: '0deg' }, to: { rotate: '360deg' } });
const flyIn = stylex.keyframes({
  '0%': { translate: 'var(--fx) var(--fy)', rotate: '-20deg', opacity: 0 },
  '12%': { opacity: 1 },
  '56%': { translate: 'var(--ax) var(--ay)', rotate: '12deg' },
  '86%': { translate: '0 -12px', rotate: '-4deg' },
  '100%': { translate: '0 0', rotate: '0deg', opacity: 1 },
});
const stepTwinkle = stylex.keyframes({
  '0%': { opacity: 0.4 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0.4 },
});
const fireflyBlink = stylex.keyframes({
  '0%': { opacity: 0.25 },
  '35%': { opacity: 1 },
  '70%': { opacity: 0.55 },
  '100%': { opacity: 0.25 },
});
const wingFlight = stylex.keyframes({
  '0%': { opacity: 0 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0 },
});
const wingRest = stylex.keyframes({
  '0%': { opacity: 0 },
  '6%': { opacity: 1 },
  '13%': { opacity: 0 },
  '100%': { opacity: 0 },
});

/** Six seeded hand-drawn brush loops normalized to radius 100 (scaled by --ring-max in CSS). */
export function roughRings(count = RINGS.ratios.length, steps = 20, digits = 0) {
  const r = rng(71);
  return Array.from({ length: count }, (_, k) => {
    const base = 100 * RINGS.ratios[k];
    const wob = base * RINGS.wobble;
    const start = r() * Math.PI * 2;
    const phase = [r() * 6, r() * 6, r() * 6];
    let d = '';
    for (let i = 0; i <= steps + 3; i++) {
      const t = start + (i / steps) * Math.PI * 2;
      const rad =
        base +
        wob * (Math.sin(t * 3 + phase[0]) * 0.6 + Math.sin(t * 5 + phase[1]) * 0.3 + Math.sin(t * 2 + phase[2]) * 0.4) +
        (i > steps ? 1.8 : 0);
      d += `${i ? 'L' : 'M'}${(Math.cos(t) * rad).toFixed(digits)},${(Math.sin(t) * rad).toFixed(digits)}`;
    }
    return d;
  });
}

const f = stylex.create({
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
  skyNight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 80,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundColor: 'rgb(38 44 96)',
    backgroundImage: 'url(/art/footer-sky-night.png)',
    backgroundSize: '210px 210px',
    backgroundPosition: '0 0',
    imageRendering: 'pixelated',
    opacity: { default: `calc(1 - ${BEAT.nightLifts})`, [STILL]: 0 },
  },
  dawnTint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 80,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundColor: ink.pink,
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
    imageRendering: 'pixelated',
    opacity: { default: `calc(${BEAT.dawnIn} * (1 - ${BEAT.dawnOut}) * 0.22)`, [STILL]: 0 },
  },
  star: {
    position: 'absolute',
    zIndex: 1,
    pointerEvents: 'none',
    opacity: { default: `clamp(0, 1 - (${BEAT.starsOut} * 1.6 - var(--k) * 0.6), 1)`, [STILL]: 0 },
  },
  starDot: {
    display: 'block',
    width: 2,
    height: 2,
    backgroundColor: ink.paper,
    animationName: { default: stepTwinkle, [STILL]: 'none' },
    animationDuration: ms(STARS.twinkleMs),
    animationDelay: 'var(--tw)',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'steps(2, end)',
  },
  starSparkle: {
    position: 'relative',
    display: 'block',
    width: 6,
    height: 6,
    animationName: { default: stepTwinkle, [STILL]: 'none' },
    animationDuration: ms(STARS.twinkleMs * 1.25),
    animationDelay: 'var(--tw)',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'steps(2, end)',
  },
  sparkH: { position: 'absolute', left: 0, top: 2, width: 6, height: 2, backgroundColor: ink.paper },
  sparkV: { position: 'absolute', left: 2, top: 0, width: 2, height: 6, backgroundColor: ink.paper },

  // ── Depth-sandwich stage with 3-plane mountain-to-card scroll parallax ───────────────
  cardSlot: {
    gridColumn: 1,
    gridRow: 1,
    position: 'relative',
    zIndex: 3,
    paddingTop: { default: 44, [WIDE]: 'clamp(36px, 2.6vw, 44px)', [MOBILE]: 42 },
    paddingInline: { default: 'clamp(16px, 4.5vw, 140px)', [MOBILE]: 12 },
  },
  skyRise: {
    translate: { default: '0 calc((1 - var(--reveal, 1)) * var(--sky-rise, 12px))', [STILL]: 'none' },
  },
  cardRise: {
    translate: { default: '0 calc((1 - var(--reveal, 1)) * var(--card-rise, -20px))', [STILL]: 'none' },
  },
  sceneRise: {
    translate: { default: '0 calc((1 - var(--reveal, 1)) * var(--scene-rise, 92px))', [STILL]: 'none' },
  },
  cardWrap: {
    position: 'relative',
    width: '100%',
    maxWidth: 1160,
    marginInline: 'auto',
  },

  // ── Top-right Sun + Rough Brush Rings (behind cardShell z:1 so card clips inner ring arcs!) ──
  // Wide (>=1360): cleanly outside card right edge; Tablet/Mobile: deliberate sunrise behind card top!
  sunBox: {
    position: 'absolute',
    zIndex: 0,
    right: { default: 49, [WIDE]: -78, [MOBILE]: 41 },
    top: { default: -38, [WIDE]: -6, [MOBILE]: -32 },
    width: { default: 54, [WIDE]: 64, [MOBILE]: 46 },
    aspectRatio: '1',
    pointerEvents: 'none',
  },
  sunRise: {
    translate: { default: `0 calc((1 - ${BEAT.sunRises}) * 120%)`, [STILL]: '0 0' },
    opacity: { default: BEAT.sunRises, [STILL]: 1 },
  },
  sunStill: {
    opacity: 1,
  },
  ringsWrap: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 'calc(var(--ring-max, 140px) * 2)',
    height: 'calc(var(--ring-max, 140px) * 2)',
    translate: '-50% -50%',
    overflow: 'visible',
    pointerEvents: 'none',
  },
  ringsAnimated: {
    opacity: { default: BEAT.sunRises, [STILL]: 0.65 },
  },
  ringsStatic: {
    opacity: 0.65,
  },
  ringSvg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    overflow: 'visible',
    transformOrigin: '50% 50%',
  },
  ringScale: {
    scale: { default: `calc(0.25 + 0.75 * clamp(0, (${BEAT.ringsOut} - var(--k) * 0.5) * 2, 1))`, [STILL]: 'none' },
  },

  // ── Night Moon: upper-left opposite the sun (112×112 crisp pixelated Bayer halo sprite) ──
  moonBox: {
    position: 'absolute',
    zIndex: 0,
    left: { default: 6, [WIDE]: -104, [MOBILE]: -4 },
    top: { default: -36, [WIDE]: -26, [MOBILE]: -36 },
    width: 112,
    height: 112,
    pointerEvents: 'none',
    opacity: { default: `calc(1 - ${BEAT.nightLifts})`, [STILL]: 0 },
  },
  moonImg: {
    display: 'block',
    width: 112,
    height: 112,
    maxWidth: 'none',
    imageRendering: 'pixelated',
  },

  sprite: { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated' },
  rays: {
    animationName: { default: turn, [STILL]: 'none' },
    animationDuration: ms(SUN.turnMs),
    animationIterationCount: 'infinite',
    animationTimingFunction: 'linear',
  },

  // ── Floating paper card: pure unbordered 0px square sheet + pooling shadow + PenRule ──
  cardShell: {
    position: 'relative',
    zIndex: 1,
    borderRadius: 0,
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    imageRendering: 'pixelated',
    boxShadow: '0 1px 1px rgb(42 26 22 / 0.10), 0 24px 40px -18px rgb(42 26 22 / 0.42), 0 64px 90px -44px rgb(42 26 22 / 0.24)',
  },
  cardGrain: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundImage: tex.grain,
    backgroundSize: '64px 64px',
    imageRendering: 'pixelated',
    opacity: 0.26,
  },
  // Gentle night paper dimming toward rgb(232 228 220) using pure alpha compositing (zero mix-blend-mode readback).
  cardNightPaper: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundColor: 'rgb(42 36 28)',
    opacity: { default: `calc((1 - ${BEAT.nightLifts}) * 0.11)`, [STILL]: 0 },
  },
  cardNightGlow: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    borderRadius: 0,
    pointerEvents: 'none',
    boxShadow: '0 32px 54px -20px rgb(8 12 28 / 0.72), 0 84px 118px -48px rgb(8 12 28 / 0.56), 0 0 0 1px rgb(255 252 249 / 0.14)',
    opacity: { default: `calc((1 - ${BEAT.nightLifts}) * 0.95)`, [STILL]: 0 },
  },
  cardTop: {
    position: 'relative',
    zIndex: 1,
    paddingTop: { default: 24, [TABLET]: 24, [MOBILE]: 20 },
    paddingInline: { default: 44, [TABLET]: 30, [MOBILE]: 18 },
    paddingBottom: { default: 16, [TABLET]: 18, [MOBILE]: 18 },
  },
  ruleInset: {
    position: 'relative',
    zIndex: 1,
    paddingInline: { default: 44, [TABLET]: 30, [MOBILE]: 18 },
  },
  cardBottom: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    paddingTop: { default: 14, [TABLET]: 14, [MOBILE]: 14 },
    paddingInline: { default: 44, [TABLET]: 30, [MOBILE]: 18 },
    paddingBottom: { default: 28, [TABLET]: 32, [MOBILE]: 72 },
  },

  // ── Upper card grid: fixed 364px Brand track so bottom colophon snaps to Iris column's x! ──
  upperGrid: {
    display: 'grid',
    gridTemplateColumns: { default: '364px minmax(0, 1fr) minmax(0, 1.38fr) minmax(0, 1.02fr)', [TABLET]: 'minmax(0, 1fr)' },
    columnGap: { default: 36, [TABLET]: 0 },
    rowGap: { default: 20, [TABLET]: 22, [MOBILE]: 18 },
    alignItems: 'start',
  },
  brandCol: {
    display: 'flex',
    flexDirection: { default: 'column', [TABLET]: 'row', [MOBILE]: 'column' },
    justifyContent: { default: 'flex-start', [TABLET]: 'space-between', [MOBILE]: 'flex-start' },
    alignItems: { default: 'flex-start', [TABLET]: 'center', [MOBILE]: 'flex-start' },
    gap: { default: 12, [TABLET]: 18, [MOBILE]: 14 },
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontSize: { default: 'clamp(26px, 2.1vw, 31px)', [MOBILE]: 'clamp(22px, 6.8vw, 29px)' },
  },
  cta: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 8,
  },
  ctaMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    fontSize: 11.5,
    lineHeight: 1.45,
    color: ink.i11,
  },
  navCols: {
    display: { default: 'contents', [TABLET]: 'grid', [MOBILE]: 'grid' },
    gridTemplateColumns: {
      default: null,
      [TABLET]: 'minmax(0, 1fr) minmax(0, 1.42fr) minmax(0, 1fr)',
      [MOBILE]: 'repeat(2, minmax(0, 1fr))',
      [TINY]: 'minmax(0, 1fr)',
    },
    columnGap: { default: null, [TABLET]: 28, [MOBILE]: 10, [TINY]: 0 },
    rowGap: { default: null, [TABLET]: 18, [MOBILE]: 18 },
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    gap: { default: 8, [MOBILE]: 6 },
    minWidth: 0,
  },
  colGuidesMobile: {
    [MOBILE]: { gridColumn: '1 / -1', order: 3 },
    [TINY]: { order: 2 },
  },
  colHead: {
    fontFamily: font.brush,
    fontSize: { default: 21, [MOBILE]: 20 },
    fontWeight: 400,
    lineHeight: 1.1,
    color: ink.i12,
    margin: 0,
  },
  colList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: { default: 1, [MOBILE]: 2 },
  },
  colItem: {
    minHeight: { default: 27, [MOBILE]: 36 },
    display: 'flex',
    alignItems: 'center',
    fontSize: { default: 13, [MOBILE]: 12.5, [TINY]: 13.5 },
    lineHeight: 1.4,
  },

  // ── Lower card colophon & keys (small Wordmark removed; giant meadow IRIS is the signature!) ──
  bottomRow: {
    display: 'grid',
    gridTemplateColumns: { default: '364px minmax(0, 1fr)', [TABLET]: 'minmax(0, 1fr)' },
    columnGap: { default: 36, [TABLET]: 0 },
    alignItems: 'center',
  },
  bottomContent: {
    gridColumn: { default: '2', [TABLET]: '1' },
    display: 'flex',
    flexDirection: { default: 'row', [MOBILE]: 'column-reverse' },
    alignItems: { default: 'center', [MOBILE]: 'flex-start' },
    justifyContent: { default: 'space-between', [MOBILE]: 'flex-start' },
    gap: { default: '12px 20px', [TABLET]: '12px 16px', [MOBILE]: 14 },
    flexWrap: 'wrap',
  },
  creditText: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    textAlign: 'left',
  },
  creditAuthor: {
    fontFamily: font.brush,
    fontSize: { default: 22, [TABLET]: 20, [MOBILE]: 21 },
    lineHeight: 1.05,
    color: ink.i12,
  },
  creditSmall: {
    margin: 0,
    fontSize: { default: 10.5, [TABLET]: 10, [MOBILE]: 10.5 },
    lineHeight: 1.45,
    color: ink.i10,
  },
  nowrap: { whiteSpace: 'nowrap' },
  keysGroup: {
    display: 'flex',
    flexDirection: { default: 'column', [MOBILE]: 'row' },
    alignItems: { default: 'flex-end', [MOBILE]: 'center' },
    gap: { default: 4, [MOBILE]: '6px 12px' },
    flexWrap: 'wrap',
    flex: 'none',
  },
  keysNote: {
    fontFamily: font.brush,
    fontSize: { default: 17, [TABLET]: 16, [MOBILE]: 16 },
    lineHeight: 1,
    color: ink.i11,
  },

  // ── Fixed-dot-pitch Scene layers (fg is a stacking context: plates → IRIS 1 → tuft/fireflies 2 → butterflies 3) ──
  sceneBg: { zIndex: 1 },
  sceneFg: { zIndex: 4, isolation: 'isolate' },
  sceneImg: {
    display: 'block',
    width: 'var(--scene-w)',
    height: 'var(--scene-h)',
    maxWidth: 'none',
    imageRendering: 'pixelated',
  },
  tuftImg: {
    display: 'block',
    width: 'var(--scene-w)',
    height: 'var(--tuft-h)',
    maxWidth: 'none',
    imageRendering: 'pixelated',
  },
  tuftWrap: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    zIndex: 2,
    width: 'var(--scene-w)',
    height: 'var(--tuft-h)',
    pointerEvents: 'none',
  },
  nightLayer: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    opacity: { default: `calc(1 - ${BEAT.nightLifts})`, [STILL]: 0 },
  },

  // ── Half-tucked Card-Bay `IRIS` Wordmark & Perched Butterflies (inside cardBottom, behind fg z:4) ──
  irisMarkBox: {
    position: 'absolute',
    zIndex: 1,
    lineHeight: 0,
    pointerEvents: 'none',
  },
  irisFliesBox: {
    position: 'absolute',
    zIndex: 2,
    width: '1.68em',
    height: '0.94em',
    pointerEvents: 'none',
  },

  // ── Night Fireflies drifting over the open meadow at night (z:2 inside fg) ───────────
  fireflyWrap: {
    position: 'absolute',
    inset: 0,
    zIndex: 2,
    pointerEvents: 'none',
    opacity: { default: `calc(1 - ${BEAT.nightLifts})`, [STILL]: 0 },
  },
  firefly: {
    position: 'absolute',
    width: 16,
    height: 16,
    translate: '-50% -50%',
    animationName: { default: fireflyBlink, [STILL]: 'none' },
    animationDuration: 'var(--fd, 2100ms)',
    animationDelay: 'var(--fdel, 0ms)',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'steps(3, end)',
  },
  fireflyImg: {
    display: 'block',
    width: 16,
    height: 16,
    maxWidth: 'none',
    imageRendering: 'pixelated',
  },

  // ── Three Native Fixed-Tier `IRIS` Butterflies ────────────────────────────────────────
  bfAnchor: {
    position: 'absolute',
    translate: '-50% -84%',
    pointerEvents: 'none',
  },
  fly: {
    position: 'absolute',
    inset: 0,
    animationName: { default: flyIn, [STILL]: 'none' },
    animationDuration: ms(BUTTERFLIES.flightMs),
    animationDelay: 'var(--at)',
    animationFillMode: 'both',
    animationTimingFunction: 'cubic-bezier(0.35, 0.6, 0.3, 1)',
  },
  wander: {
    position: 'absolute',
    inset: 0,
    transitionProperty: 'translate, rotate',
    transitionDuration: 'var(--d, 2200ms)',
    transitionTimingFunction: 'cubic-bezier(0.45, 0.05, 0.3, 1)',
  },
  bfFrame: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    display: 'block',
    imageRendering: 'pixelated',
  },
  bfClosedAnim: {
    opacity: 0,
    animationName: { default: `${wingFlight}, ${wingRest}`, [STILL]: 'none' },
    animationDuration: `${ms(BUTTERFLIES.flapMs)}, var(--rest-ms, 2600ms)`,
    animationDelay: `var(--at), calc(var(--at) + ${BUTTERFLIES.flightMs}ms)`,
    animationIterationCount: `${Math.round(BUTTERFLIES.flightMs / BUTTERFLIES.flapMs)}, infinite`,
    animationTimingFunction: 'steps(1, end), steps(1, end)',
  },
  bfNightFade: {
    position: 'absolute',
    inset: 0,
    opacity: { default: `calc(1 - ${BEAT.nightLifts})`, [STILL]: 0 },
  },
});

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Crisp 2×2 paper-ink dust dots (zero blur, zero circles) drifting through day air behind card. */
function FootDust({ seed, count = 20 }: { seed: number; count?: number }) {
  const r = rng(seed);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const x = 4 + r() * 92;
        const y = 8 + r() * 82;
        const dur = 15 + 15 * r();
        return (
          <span
            key={i}
            data-dust
            style={{
              left: `${r1(x)}%`,
              top: `${r1(y)}%`,
              width: 2,
              height: 2,
              backgroundColor: ink.paper,
              borderRadius: 0,
              ['--rise' as string]: `${Math.round(60 + 110 * r())}px`,
              ['--sway' as string]: `${Math.round((r() - 0.5) * 24)}px`,
              ['--dur' as string]: `${r1(dur)}s`,
              ['--delay' as string]: `${r1(-dur * r())}s`,
            }}
          />
        );
      })}
    </>
  );
}

// The landing page's foot sits pinned behind the page from the first frame (position: sticky,
// bottom: 0), so the browser counts every picture in it as on screen and `loading="lazy"` fetches
// them all at once: ~40 files, ~0.5 MB, before anyone has scrolled. Inside <Footer> they're held
// back instead (data-src / data-srcset; its sky too, global.css [data-held]) until client.ts sees
// the page's bottom edge come within two screens, and calls hydrate(). Guide pages share FootScene
// without the client script, so there it stays plain.
const Held = createContext(false);
function useFiles() {
  const held = useContext(Held);
  return {
    src: (url: string) => (held ? { 'data-src': url } : { src: url }),
    srcSet: (set: string) => (held ? { 'data-srcset': set } : { srcSet: set }),
  };
}

/** Fixed-dot-pitch `<picture>` serving ONLY the one matching viewport bucket at exact 1:1 CSS px. */
function ScenePicture({ state, layer }: { state: 'day' | 'night'; layer: 'bg' | 'fg' | 'tuft' }) {
  const file = useFiles();
  const sources = FOOTER_BUCKETS.filter((b) => b.maxW !== null);
  const largest = FOOTER_BUCKETS[FOOTER_BUCKETS.length - 1];
  return (
    <picture>
      {sources.map((b) => (
        <source key={b.id} media={`(max-width: ${b.maxW}px)`} {...file.srcSet(`/art/footer-v3-${b.id}-${state}-${layer}.webp?v=6`)} />
      ))}
      <img
        {...file.src(`/art/footer-v3-${largest.id}-${state}-${layer}.webp?v=6`)}
        alt=""
        width={largest.w}
        height={layer === 'tuft' ? largest.tuftH : largest.h}
        loading="lazy"
        decoding="async"
        {...stylex.props(layer === 'tuft' ? f.tuftImg : f.sceneImg)}
      />
    </picture>
  );
}

/** Standalone Bayer riso clouds gliding continuously left → right behind the floating card (z:1). */
function FootClouds({ animated }: { animated: boolean }) {
  const file = useFiles();
  const list = animated ? CLOUDS.items : CLOUDS.items.slice(0, 2);
  return (
    <div aria-hidden data-foot-clouds data-foot-ambient={animated ? '' : undefined} {...stylex.props(animated && f.skyRise)}>
      {list.map((c, i) => (
        <span
          key={i}
          data-foot-cloud
          data-cloud-drift={animated ? '' : undefined}
          style={{
            width: c.w,
            height: c.h,
            ...(animated
              ? vars({
                  '--cloud-top': `${c.top}px`,
                  '--rest-x': c.restX,
                  '--cloud-dur': `${c.durS}s`,
                  '--cloud-delay': `${c.delayS}s`,
                  '--cloud-op': c.opacity,
                })
              : vars({ '--cloud-top': `${c.top}px`, '--rest-x': c.restX })),
          }}
        >
          <img {...file.src(`/art/footer-cloud-${c.kind}-day.png`)} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" />
          {animated && (
            <span {...stylex.props(f.nightLayer)}>
              <img {...file.src(`/art/footer-cloud-${c.kind}-night.png`)} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/** Optical depth-of-field butterflies flowing across the footer (back-of-lens `z:2` & front-of-lens `z:6`). */
function FootDofButterflies({ plane }: { plane: 'far' | 'near' }) {
  const file = useFiles();
  const items = DOF_FLIES[plane];
  return (
    <div
      aria-hidden
      data-foot-dof={plane}
      data-foot-ambient=""
      style={vars({ '--dof-day': BEAT.nightLifts })}
    >
      {items.map((fl, i) => {
        // Bake optical lens blur into small WebP sprites at build time (no live per-frame CSS blur over flapping wings).
        const outPx = fl.size > 50 ? 128 : 64;
        const sigma = +(fl.blur * (outPx / fl.size)).toFixed(2);
        const soft = `${sigma},0,${outPx}`;
        return (
          <span
            key={i}
            data-dof-fly
            data-dof-dir={fl.dir}
            style={vars({
              '--dof-top': fl.top,
              '--dof-bottom': fl.bottom,
              '--dof-size': `${fl.size}px`,
              '--dof-op': fl.opacity,
              '--dof-dur': `${fl.durS}s`,
              '--dof-delay': `${fl.delayS}s`,
            })}
          >
            <span
              data-dof-bob
              style={vars({
                '--dof-bob': `${fl.bobPx}px`,
                '--dof-bob-s': `${fl.bobS}s`,
                '--dof-tilt-a': fl.dir === 'lr' ? '-12deg' : '12deg',
                '--dof-tilt-b': fl.dir === 'lr' ? '10deg' : '-10deg',
              })}
            >
              <img
                data-dof-wings
                {...file.src(`/sprite/${fl.sprite}-wings.png`)}
                data-soft-sprite={soft}
                alt=""
                width={outPx}
                height={outPx}
                loading="lazy"
                decoding="async"
                style={vars({ '--dof-flap': `${fl.flapMs}ms` })}
              />
              <img
                {...file.src(`/sprite/${fl.sprite}-body.png`)}
                data-soft-sprite={soft}
                alt=""
                width={outPx}
                height={outPx}
                loading="lazy"
                decoding="async"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** Native fixed-tier riso butterfly `<picture>` (`28/24/22`, `24/22/20`, `22/20/18` exact 1:1 px). */
function NativeButterflyImg({
  kind,
  pose,
  state,
  closedAnim = false,
  dataAttr,
}: {
  kind: 'monarch' | 'rose' | 'white';
  pose: 'open' | 'closed';
  state: 'day' | 'night';
  closedAnim?: boolean;
  dataAttr?: Record<string, string>;
}) {
  const file = useFiles();
  const dSize = kind === 'monarch' ? 28 : kind === 'rose' ? 24 : 22;
  return (
    <picture>
      <source media="(max-width: 760px)" {...file.srcSet(`/art/footer-bf-${kind}-mobile-${pose}-${state}.png?v=7`)} />
      <source media="(max-width: 1199px)" {...file.srcSet(`/art/footer-bf-${kind}-tablet-${pose}-${state}.png?v=7`)} />
      <img
        {...file.src(`/art/footer-bf-${kind}-desktop-${pose}-${state}.png?v=7`)}
        alt=""
        width={dSize}
        height={dSize}
        {...dataAttr}
        {...stylex.props(f.bfFrame, closedAnim && f.bfClosedAnim)}
      />
    </picture>
  );
}

/** Half-tucked `IRIS` wordmark inside the floating card's bottom-left bay, flush with the left grid
 *  margin and buried ~38% behind the overlapping green left hill (`z: 3` behind `fg` `z: 4`). */
function CardIrisMark({ animated }: { animated: boolean }) {
  return (
    <>
      <div
        data-foot-iris
        data-foot-mark
        data-sprout={animated ? '' : undefined}
        {...stylex.props(f.irisMarkBox)}
        style={vars({ '--wm-ink': 'rgb(42 26 22)', '--wm-pink': 'rgb(240 134 176)' })}
      >
        <Wordmark size="1em" indexed={animated} />
      </div>
      <div aria-hidden data-foot-flies {...stylex.props(f.irisFliesBox)}>
        {BUTTERFLIES.items.map((b, i) => {
          const delayMs = TIMING.flyIn + i * TIMING.flyGap;
          const posStyle: React.CSSProperties = {
            left: pct(b.x, MARK.w),
            top: pct(b.y, MARK.h),
            ...vars({
              '--at': ms(delayMs),
              '--rest-ms': ms(b.restMs),
              '--fx-d': b.from[0],
              '--fy-d': b.from[1],
              '--ax-d': b.arc[0],
              '--ay-d': b.arc[1],
              '--fx-m': b.mFrom[0],
              '--fy-m': b.mFrom[1],
              '--ax-m': b.mArc[0],
              '--ay-m': b.mArc[1],
            }),
          };
          if (!animated) {
            const staticPos: React.CSSProperties = { left: pct(b.x, MARK.w), top: pct(b.y, MARK.h) };
            return (
              <span key={b.sprite} data-bf={b.sprite} {...stylex.props(f.bfAnchor)} style={staticPos}>
                <span {...stylex.props(f.sprite)} style={{ rotate: `${b.tilt}deg` }}>
                  <NativeButterflyImg kind={b.sprite} pose="open" state="day" />
                </span>
              </span>
            );
          }
          return (
            <span key={b.sprite} data-bf={b.sprite} {...stylex.props(f.bfAnchor)} style={posStyle}>
              <span {...stylex.props(f.fly)}>
                <span {...stylex.props(f.wander)} data-wander>
                  <span {...stylex.props(f.sprite)} style={{ rotate: `${b.tilt}deg` }}>
                    <NativeButterflyImg kind={b.sprite} pose="open" state="day" />
                    <NativeButterflyImg
                      kind={b.sprite}
                      pose="closed"
                      state="day"
                      closedAnim
                      dataAttr={{ 'data-bf-closed': '' }}
                    />
                  </span>
                </span>
              </span>
            </span>
          );
        })}
      </div>
    </>
  );
}

/** Shared colophon + shortcut keys inside the floating card's bottom section (no duplicate small Wordmark). */
export function Credits() {
  return (
    <div {...stylex.props(f.bottomRow)} style={vars({ '--reveal': 1 })}>
      <div {...stylex.props(f.bottomContent)}>
        <div {...stylex.props(f.creditText)}>
          <span {...stylex.props(f.creditAuthor)}>Made by Abhishek</span>
          <p {...stylex.props(f.creditSmall)}>
            <span {...stylex.props(f.nowrap)}>Free offline grammar app ·</span>{' '}
            <span {...stylex.props(f.nowrap)}>Open source · Gemma 4 &amp; MLX</span>
          </p>
        </div>
        <span {...stylex.props(f.keysGroup)}>
          <KeyRow keys={['⌃', '⌥', 'G']} />
          <span data-foot-keys-note {...stylex.props(f.keysNote)}>in any text box</span>
        </span>
      </div>
    </div>
  );
}

/** Top-right Garden Sun + 6 rough hand-drawn brush rings behind the card paper. */
function CardSun({ animated }: { animated: boolean }) {
  const file = useFiles();
  const rings = roughRings();
  return (
    <span aria-hidden {...stylex.props(f.sunBox, animated ? f.sunRise : f.sunStill)}>
      <span {...stylex.props(f.ringsWrap, animated ? f.ringsAnimated : f.ringsStatic)} data-foot-rings>
        {animated ? (
          rings.map((d, i) => (
            <span
              key={i}
              data-ring-outer={i >= 4 ? '' : undefined}
              {...stylex.props(f.ringSvg, f.ringScale)}
              style={vars({ '--k': i / (rings.length - 1) })}
            >
              <svg
                viewBox="-110 -110 220 220"
                data-ring=""
                {...stylex.props(f.ringSvg)}
                style={vars({
                  '--k': i,
                  '--turn': `${RINGS.turnMs[i % 2] + i * 4000}ms`,
                  '--dir': i % 2 ? 'reverse' : 'normal',
                })}
              >
                <path
                  d={d}
                  fill="none"
                  stroke={RINGS.ink}
                  strokeOpacity={0.85}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          ))
        ) : (
          <svg
            viewBox="-110 -110 220 220"
            fill="none"
            stroke={RINGS.ink}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...stylex.props(f.ringSvg)}
          >
            {rings.map((d, i) => (
              <path key={i} d={d} data-ring-outer={i >= 4 ? '' : undefined} />
            ))}
          </svg>
        )}
      </span>
      <img
        {...file.src('/sprite/sun-rays.png')}
        alt=""
        loading="lazy"
        decoding="async"
        {...stylex.props(f.sprite, animated && f.rays)}
        style={animated ? undefined : { rotate: '8deg' }}
      />
      <img
        {...file.src('/sprite/sun-glints.png')}
        alt=""
        loading="lazy"
        decoding="async"
        {...stylex.props(f.sprite, animated && f.rays)}
      />
      <img {...file.src('/sprite/sun-face.png')} alt="" loading="lazy" decoding="async" {...stylex.props(f.sprite)} />
    </span>
  );
}

/** Paper-ink night moon with stepped 2×2 Bayer halo opposite the sun at upper-left. */
function CardMoon() {
  const file = useFiles();
  return (
    <span aria-hidden {...stylex.props(f.moonBox)} data-foot-moon>
      <img {...file.src('/art/footer-moon.png')} alt="" width={112} height={112} loading="lazy" decoding="async" {...stylex.props(f.moonImg)} />
    </span>
  );
}

/** Shared pure square-cornered paper sheet with PenRule divider, used by both Footer and StaticFooter. */
export function FootCard({
  titleId,
  title,
  groups,
  animated = false,
}: {
  titleId: string;
  title: [string, string];
  groups: FootLinkGroup[];
  animated?: boolean;
}) {
  return (
    <div data-foot-card-slot {...stylex.props(f.cardSlot, animated && f.cardRise)}>
      <div {...stylex.props(f.cardWrap)}>
        {animated && <CardMoon />}
        <CardSun animated={animated} />
        {animated && <span aria-hidden data-foot-fade {...stylex.props(f.cardNightGlow)} />}
        <div {...stylex.props(f.cardShell)} data-foot-card>
          <span aria-hidden {...stylex.props(f.cardGrain)} />
          {animated && <span aria-hidden data-foot-fade {...stylex.props(f.cardNightPaper)} />}
          <div {...stylex.props(f.cardTop)} data-foot-top style={vars({ '--reveal': 1 })}>
            <div {...stylex.props(f.upperGrid)}>
              <div {...stylex.props(f.brandCol)}>
                <PageTitle id={titleId} lines={title} small xstyle={f.cardTitle} />
                <div {...stylex.props(f.cta)}>
                  <GetIris ribbon="pink" />
                  <span {...stylex.props(f.ctaMeta)}>
                    <Platforms />
                  </span>
                </div>
              </div>
              <div {...stylex.props(f.navCols)}>
                {groups.map((group) => (
                  <nav
                    key={group.heading}
                    aria-label={group.heading}
                    {...stylex.props(f.col, group.heading === 'Guides' && f.colGuidesMobile)}
                  >
                    <h3 {...stylex.props(f.colHead)}>{group.heading}</h3>
                    <ul {...stylex.props(f.colList)}>
                      {group.items.map((item) => (
                        <li key={item.href} {...stylex.props(f.colItem)}>
                          <PenLink ribbon="pink" out={item.out ?? false} href={item.href}>
                            {item.label}
                          </PenLink>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>
          </div>
          <div {...stylex.props(f.ruleInset)} data-foot-rule>
            <PenRule seed={42} strong />
          </div>
          <div {...stylex.props(f.cardBottom)} data-foot-bottom>
            <Credits />
            <CardIrisMark animated={animated} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Shared fixed-dot-pitch riso meadow scene with giant animated `IRIS` wordmark planted behind
 *  the front-grass tuft plate and three native riso butterflies landing on I, R and S. */
export function FootScene({ animated = false }: { animated?: boolean }) {
  const file = useFiles();
  return (
    <>
      {/* Layer 1: Background sunbeams + drifting L→R Bayer clouds (slowest distant parallax!) */}
      <div aria-hidden data-foot-scene data-foot-bg {...stylex.props(f.sceneBg, animated && f.skyRise)}>
        <ScenePicture state="day" layer="bg" />
        {animated && (
          <span data-foot-fade {...stylex.props(f.nightLayer)}>
            <ScenePicture state="night" layer="bg" />
          </span>
        )}
      </div>
      <FootClouds animated={animated} />

      {/* Layer 2: Back-of-lens softly blurred butterflies drifting behind the floating card */}
      {animated && <FootDofButterflies plane="far" />}

      {/* Layer 4 (stacking context): pure rolling hills, lush meadow & winding path + night fireflies */}
      <div data-foot-scene data-foot-fg data-overhang {...stylex.props(f.sceneFg, animated && f.sceneRise)}>
        <div aria-hidden>
          <ScenePicture state="day" layer="fg" />
          {animated && (
            <span data-foot-fade {...stylex.props(f.nightLayer)}>
              <ScenePicture state="night" layer="fg" />
            </span>
          )}
        </div>

        {/* z:2 — Nine crisp pixelated sunflower fireflies twinkling over the open meadow at night */}
        {animated && (
          <span aria-hidden {...stylex.props(f.fireflyWrap)} data-foot-fireflies>
            {FIREFLY_KEYS.map((idx) => (
              <span
                key={idx}
                data-foot-firefly
                {...stylex.props(f.firefly)}
                style={{
                  left: `var(--ff-${idx}-x)`,
                  top: `var(--ff-${idx}-y)`,
                  ...vars({ '--fd': ms(1650 + (idx % 4) * 420), '--fdel': ms(idx * 180) }),
                }}
              >
                <img {...file.src('/art/footer-firefly.png')} alt="" width={16} height={16} loading="lazy" decoding="async" {...stylex.props(f.fireflyImg)} />
              </span>
            ))}
          </span>
        )}
      </div>

      {/* Layer 6: Front-of-lens bokeh butterflies gliding lazily across the camera foreground */}
      {animated && <FootDofButterflies plane="near" />}
    </>
  );
}

const guideLink = (slug: string): FootLinkItem | null => {
  const g = guides.find((item) => item.slug === slug);
  return g ? { label: g.short, href: `/${g.slug}/` } : null;
};

export const GUIDE_FEATURED_SLUGS = [
  'free-grammarly-alternative',
  'offline-grammar-checker',
  'grammar-checker-for-mac',
  'grammar-checker-for-windows',
] as const;

export const TOOL_FEATURED_SLUGS = [
  'iris-vs-grammarly',
  'hinglish-to-english',
  'is-grammarly-safe',
  'how-to-check-grammar-offline',
] as const;

const LANDING_GROUPS: FootLinkGroup[] = [
  {
    heading: 'Iris',
    items: [
      { label: 'Install', href: '#install' },
      { label: 'Questions', href: '#questions' },
      { label: 'Privacy', href: '#private' },
      { label: 'Source code', href: links.code, out: true },
      { label: 'Report a problem', href: links.problem, out: true },
    ],
  },
  {
    heading: 'Guides',
    items: [
      { label: 'All guides', href: '/guides/' },
      ...(GUIDE_FEATURED_SLUGS.map(guideLink).filter((x): x is FootLinkItem => Boolean(x))),
    ],
  },
  {
    heading: 'Tools & more',
    items: [
      { label: 'Privacy checker', href: '/tools/grammar-privacy-checker/' },
      ...(TOOL_FEATURED_SLUGS.map(guideLink).filter((x): x is FootLinkItem => Boolean(x))),
    ],
  },
];

export function Footer() {
  return (
    <Held.Provider value={true}>
      <footer {...stylex.props(f.foot)} aria-labelledby="foot-title" data-foot data-foot-idle="" data-held="" data-play-at={REVEAL.playAt}>
        <span aria-hidden {...stylex.props(f.skyDay)} data-foot-sky-day />
        <span aria-hidden data-foot-fade {...stylex.props(f.skyNight)} data-foot-sky-night />
        <span aria-hidden data-foot-fade {...stylex.props(f.dawnTint)} />
        {STARS.items.map((st, i) => (
          <span
            key={i}
            aria-hidden
            {...stylex.props(f.star)}
            style={{ left: `${st.x}%`, top: `${st.y}%`, ...vars({ '--k': st.k, '--tw': ms(-i * 530) }) }}
          >
            {st.sparkle ? (
              <span {...stylex.props(f.starSparkle)}>
                <span {...stylex.props(f.sparkH)} />
                <span {...stylex.props(f.sparkV)} />
              </span>
            ) : (
              <span {...stylex.props(f.starDot)} />
            )}
          </span>
        ))}
        <div
          data-foot-stage
          data-reveal
          data-landings={BUTTERFLIES.items.map((b, i) => `${b.letter}:${TIMING.flyIn + i * TIMING.flyGap + BUTTERFLIES.flightMs}`).join(',')}
          data-dip={`${DIP.by},${DIP.ms}`}
          data-wander-box={JSON.stringify(WANDER)}
        >
          <FootCard titleId="foot-title" title={['Write with', 'Iris']} groups={LANDING_GROUPS} animated />
          <FootScene animated />
        </div>
        {/* Meadow air: crisp 2×2 paper dust in open sky behind card (z:2); hidden under reduced motion. */}
        <div aria-hidden data-air="foot" data-air-sky style={{ zIndex: 2 }}>
          <FootDust seed={41} count={12} />
        </div>
        {/* Butterflies released by clicking in the sky or meadow (client.ts). */}
        <div aria-hidden data-spawn-layer style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 5 }} />
        {/* The pointer, as a butterfly, over the sky & meadow (restored to normal pointer over the card). */}
        <span aria-hidden data-cursor-fly hidden style={{ position: 'fixed', left: 0, top: 0, width: 34, height: 34, pointerEvents: 'none', zIndex: 40 }}>
          <img data-cursor-wings data-src="/sprite/rose-wings.png" alt="" loading="lazy" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
          <img data-src="/sprite/rose-body.png" alt="" loading="lazy" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
        </span>
      </footer>
    </Held.Provider>
  );
}
