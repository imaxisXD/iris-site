// Everything the page does after it loads, with no framework: the tones, the versions and
// the video. The page reads fine without it.
import { diff } from './diff';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

/** Gives held-back pictures their files (`data-src` / `data-srcset`, written by parts.tsx
 *  Picture's `defer` and Footer.tsx's `held`), so the browser starts fetching them now. */
function hydrate(root: ParentNode) {
  for (const el of $$<HTMLImageElement | HTMLSourceElement>('[data-srcset], [data-src]', root)) {
    // A <source>'s srcset goes in before its <img> gets a src, so the right file is chosen once.
    if (el.dataset.srcset != null) (el.srcset = el.dataset.srcset), delete el.dataset.srcset;
    if (el.dataset.src != null) (el.setAttribute('src', el.dataset.src), delete el.dataset.src);
  }
  for (const el of $$<HTMLElement>('[data-held]', root)) delete el.dataset.held;
  if (root instanceof HTMLElement) delete root.dataset.held;
}

/** A row of tabs: click, or arrow keys, chooses one and shows its panel. A list going down
 *  (aria-orientation="vertical") takes ↑ and ↓ instead. */
function tabs(list: HTMLElement[], show: (i: number) => void) {
  const vertical = list[0]?.closest('[role="tablist"]')?.getAttribute('aria-orientation') === 'vertical';
  const [next, back] = vertical ? ['ArrowDown', 'ArrowUp'] : ['ArrowRight', 'ArrowLeft'];
  const choose = (i: number, focus = false) => {
    list.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    show(i);
    if (focus) list[i].focus();
  };
  list.forEach((t, i) => {
    t.addEventListener('click', () => choose(i));
    t.addEventListener('keydown', (e) => {
      const step = e.key === next ? 1 : e.key === back ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      choose((i + step + list.length) % list.length, true);
    });
  });
  return choose;
}

// ── The panel's motion (section 03, Panel.tsx) ────────────────────────────────────────
/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD
 *
 * Changing tone (a tab, ⇥, the arrows, or the panel on its own)
 *    0ms   the version on screen lifts 4px and fades (120ms)
 *  120ms   the new one settles from 4px below, fading in (220ms): never both at once
 *  190ms   its pink marks swipe on under the words, left to right (70ms apart)
 *
 * TRY AGAIN (⌘ R)
 *    0ms   ⌘ R go down; the pink marks wipe off right to left (110ms, 35ms apart)
 *          and the struck words dim, as Iris thinks again
 *  320ms   the marks swipe back on, one after another (70ms apart); struck words come back
 *
 * Replace (↵)
 *    0ms   Replace presses in (0.96) and springs back
 *   60ms   its label turns over: "Replace ↵" up and out, "✓ Replaced" up and in, same place
 *    0ms   the marked version fades out (120ms)
 *  120ms   the clean text, as it lands in the app, fades in in its place (240ms)
 * 2200ms   and back: the label turns back; the clean text out (120ms), then the marked
 *          version in, its marks swiping on
 * ───────────────────────────────────────────────────────── */
const PANEL_MOTION = {
  out:     { ms: 120, lift: -4 },                       // the version leaving
  in:      { ms: 220, delay: 120, from: 4 },            // the one arriving, once the other has gone
  swipe:   { ms: 260, gap: 70, ease: 'cubic-bezier(0.23, 1, 0.32, 1)' },   // a mark swiping on
  wipe:    { ms: 110, gap: 35, ease: 'cubic-bezier(0.4, 0, 1, 1)' },       // a mark wiping off
  again:   { swipeAt: 320 },                            // TRY AGAIN: when the marks come back
  press:   { ms: 260, scale: 0.96, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  replace: { out: 120, fade: 240, hold: 2200 },         // marked out, clean in, and how long it stays
  key:     { ms: 160, down: 'translate(-1px, 2px) scale(0.96)' },
};
const ins = (el: Element) => $$<HTMLElement>('ins', el);
/** Iris's marks swiping on under its words, one after another. */
const swipeOn = (el: Element, delay = 0) =>
  ins(el).forEach((w, i) =>
    w.animate([{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], { duration: PANEL_MOTION.swipe.ms, delay: delay + i * PANEL_MOTION.swipe.gap, easing: PANEL_MOTION.swipe.ease, fill: 'backwards' }),
  );
/** A copy of a version laid over it, for a moment: the one leaving, or the clean text. */
const overlay = (of: HTMLElement) => {
  const c = of.cloneNode(true) as HTMLElement;
  c.removeAttribute('id');
  c.removeAttribute('role');
  c.removeAttribute('data-tone');
  c.removeAttribute('data-press-text');
  c.removeAttribute('aria-live');
  c.removeAttribute('hidden');
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { position: 'absolute', top: '0', left: '0', right: '0', margin: '0', pointerEvents: 'none' });
  of.parentElement!.style.position = 'relative';
  of.parentElement!.append(c);
  return c;
};
/** A keycap row pressed for a beat. */
const tapKeys = (el: Element) => $$<HTMLElement>('kbd', el).forEach((k) => k.animate([{ transform: 'none' }, { transform: PANEL_MOTION.key.down }, { transform: 'none' }], { duration: PANEL_MOTION.key.ms, easing: 'ease-out' }));

// ── Iris's notes by your text (Done.tsx, SaysNote: the app's Toast, Message and FloatingNote) ──
// One note for the page. It says one of the app's messages, in the app's words, right-aligned on
// the top edge of the text it's about (FloatingNote.origin: 14px past its right, 4px down into
// it), or just above the pointer when there's no text; always on screen. In 150ms, held 2.4s,
// out 120ms (DS.Motion.fast, toastHold). Screen readers hear it.
type Says = { kind: 'success' | 'neutral' | 'warning'; lead: string; detail: string; keys?: 'undo' | 'open' };
const SAYS = {
  replaced: { kind: 'success', lead: 'replaced', detail: 'Undo with', keys: 'undo' },
  looksGood: { kind: 'success', lead: 'looks good', detail: 'Nothing to fix.' },
  checking: { kind: 'neutral', lead: 'checking…', detail: 'Reading the box you’re in.' },
  nothingToRead: { kind: 'warning', lead: 'nothing to read', detail: 'Click in a text box or select text, then press', keys: 'open' },
} satisfies Record<string, Says>;
const saysAt = document.querySelector<HTMLElement>('[data-press-note]');
const saysNote = saysAt?.querySelector<HTMLElement>('[data-says]');
const said = document.querySelector<HTMLElement>('[data-press-said]');
const NOTE = { inMs: 150, holdMs: 2400, outMs: 120 };
let saysAnim: Animation | null = null, saysTimer = 0;
/** For screen readers, what Iris says. */
const irisSaid = (msg: string) => {
  if (!said) return;
  said.textContent = '';
  requestAnimationFrame(() => (said.textContent = msg));
};
/** Iris says `m` by `at.box` (or at `at.foot`: centred, its foot there; or above `at.point`). */
const irisSays = (m: Says, at: { box?: DOMRect; foot?: [number, number]; point?: [number, number] }, delay = 0, hold = NOTE.holdMs) => {
  if (!saysAt || !saysNote) return;
  saysAnim?.cancel();
  clearTimeout(saysTimer);
  saysNote.dataset.kind = m.kind;
  saysNote.querySelector('[data-says-lead]')!.textContent = m.lead;
  saysNote.querySelector('[data-says-detail]')!.textContent = m.detail;
  $$<HTMLElement>('[data-says-keys]', saysNote).forEach((k) => (k.hidden = k.dataset.saysKeys !== m.keys));
  saysAt.hidden = false;
  const w = saysNote.offsetWidth, h = saysNote.offsetHeight;
  const p = at.point ?? [innerWidth / 2, innerHeight / 2];
  let x = at.box ? at.box.right - w + 14 : at.foot ? at.foot[0] - w / 2 : p[0] - w / 2;
  let y = at.box ? at.box.top + 4 - h : at.foot ? at.foot[1] - h : p[1] - 8 - h;
  x = Math.max(EDGE_NOTE, Math.min(x, innerWidth - EDGE_NOTE - w));
  y = Math.max(EDGE_NOTE, Math.min(y, innerHeight - EDGE_NOTE - h));
  saysAt.style.left = `${x + scrollX}px`;
  saysAt.style.top = `${y + scrollY}px`;
  const win = document.documentElement.dataset.os === 'windows';
  irisSaid(`Iris: ${m.lead}. ${m.detail}${m.keys === 'undo' ? (win ? ' Ctrl Z' : ' command Z') : m.keys === 'open' ? (win ? ' Ctrl Alt G' : ' control option G') : ''}`);
  const gone = () => (saysAt.hidden = true);
  if (still) {
    saysNote.style.opacity = '1';
    if (hold !== Infinity) saysTimer = window.setTimeout(gone, delay + NOTE.inMs + hold + NOTE.outMs);
    return;
  }
  if (hold === Infinity) {
    saysAnim = saysNote.animate([{ opacity: 0 }, { opacity: 1 }], { duration: NOTE.inMs, delay, fill: 'both' });
    return;
  }
  const total = NOTE.inMs + hold + NOTE.outMs;
  saysAnim = saysNote.animate([{ opacity: 0 }, { opacity: 1, offset: NOTE.inMs / total }, { opacity: 1, offset: (NOTE.inMs + hold) / total }, { opacity: 0 }], { duration: total, delay, fill: 'both' });
  saysAnim.onfinish = gone;
};
const EDGE_NOTE = 8;

const panel = document.querySelector<HTMLElement>('[data-panel]');
if (panel) {
  const tabEls = $$<HTMLElement>('[data-tab]', panel);
  const messages = $$<HTMLElement>('[data-tone]', panel);
  const replaceBtn = panel.querySelector<HTMLElement>('[data-replace]')!;
  const said = panel.querySelector<HTMLElement>('[data-said]')!;
  let current = 0;
  let touched = false;
  let ghost: HTMLElement | null = null; // the version leaving
  let clean: HTMLElement | null = null; // the replaced text, while it shows
  let back = 0;
  /** Undo Replace's moment at once (a new tone, or its time is up). */
  const unreplace = (animate: boolean) => {
    clearTimeout(back);
    replaceBtn.removeAttribute('data-done');
    said.textContent = '';
    const msg = messages[current];
    const c = clean;
    clean = null;
    if (!c) return;
    if (!animate || still) return c.remove(), (msg.style.opacity = '');
    const R = PANEL_MOTION.replace;
    c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: R.out, easing: 'ease-in', fill: 'forwards' }).finished.then(() => c.remove());
    msg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: R.fade, delay: R.out, easing: 'ease-out', fill: 'backwards' });
    msg.style.opacity = '';
    swipeOn(msg, R.out + 60);
  };
  const choose = tabs(tabEls, (i) => {
    const was = messages[current];
    unreplace(false);
    tabEls.forEach((t, k) => {
      t.querySelector('[data-plain]')!.toggleAttribute('hidden', k === i);
      t.querySelector('[data-chosen]')!.toggleAttribute('hidden', k !== i);
    });
    ghost?.remove();
    ghost = null;
    if (!still && i !== current && was) {
      // The version leaving is a copy over the new one, so the page's own state changes at once.
      const g = (ghost = overlay(was));
      g.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${PANEL_MOTION.out.lift}px` }], { duration: PANEL_MOTION.out.ms, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
        g.remove();
        if (ghost === g) ghost = null;
      });
    }
    messages.forEach((m, k) => m.toggleAttribute('hidden', k !== i));
    const next = messages[i];
    if (!still && i !== current) {
      next.animate([{ opacity: 0, translate: `0 ${PANEL_MOTION.in.from}px` }, { opacity: 1, translate: '0 0' }], { duration: PANEL_MOTION.in.ms, delay: PANEL_MOTION.in.delay, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
      swipeOn(next, PANEL_MOTION.in.delay + 70);
    }
    current = i;
  });
  // It stops for good once someone reaches for it: a pointer over it, or focus inside it.
  const stop = () => (touched = true);
  for (const ev of ['pointerenter', 'pointerdown', 'focusin', 'keydown']) panel.addEventListener(ev, stop);
  panel.querySelector('[data-next]')?.addEventListener('click', (e) => {
    tapKeys(e.currentTarget as Element);
    choose((current + 1) % tabEls.length);
  });
  replaceBtn.addEventListener('click', () => {
    if (clean) return unreplace(true);
    const msg = messages[current];
    said.textContent = 'Replaced';
    replaceBtn.setAttribute('data-done', '');
    if (!still) replaceBtn.animate([{ scale: 1 }, { scale: PANEL_MOTION.press.scale, offset: 0.3 }, { scale: 1 }], { duration: PANEL_MOTION.press.ms, easing: PANEL_MOTION.press.ease });
    // The text as it lands in the app: the struck words gone, Iris's words plain.
    const c = (clean = overlay(msg));
    $$('del', c).forEach((d) => d.parentElement!.remove());
    ins(c).forEach((w) => w.replaceWith(w.textContent!));
    msg.style.opacity = '0';
    if (!still) {
      c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: PANEL_MOTION.replace.fade, delay: PANEL_MOTION.replace.out, easing: 'ease-out', fill: 'backwards' });
      msg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: PANEL_MOTION.replace.out, easing: 'ease-in' });
    }
    back = window.setTimeout(() => unreplace(true), PANEL_MOTION.replace.hold);
  });
  // While nobody's touching it, the panel steps through the tones on its own, as if someone
  // were pressing Tab. Only while it's on screen, and never under Reduce Motion.
  if (!still) {
    let timer = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => !touched && choose((current + 1) % tabEls.length), 3200);
    }, { threshold: 0.6 }).observe(panel);
  }
}

// ── A panel fitted to its box (Panel.tsx, PANEL_LAYOUT) ────────────────────────────────
// Laid out at 720px (or the width it asks for) so its footer is one line, and zoomed to the
// box's width. Where that would be too small to read (under 0.5), it's laid out at 480px instead, without its footer note.
for (const box of $$<HTMLElement>('[data-fit-panel]')) {
  const inner = box.firstElementChild as HTMLElement;
  const fit = () => {
    const room = box.clientWidth, full = Number(box.dataset.fitPanel) || 720;
    if (!room) return;
    const compact = room / full < 0.5, layout = compact ? 480 : full;
    box.toggleAttribute('data-compact', compact);
    inner.style.width = `${layout}px`;
    inner.style.zoom = String(Math.min(0.8, room / layout));
  };
  new ResizeObserver(fit).observe(box);
  fit();
}

// ── Section 03's panel where the room is short (Page.tsx, Tones) ─────────────────────
// Where its footer would wrap, it drops its key hints (`data-compact`), so the app and
// Replace keep to one line, as the app's footer does; on a phone, where even its tone names
// wouldn't fit as they are, it's laid out `data-phone-panel` wide and zoomed to the room
// (`data-zoomed`).
for (const box of $$<HTMLElement>('[data-phone-panel]')) {
  const inner = box.querySelector<HTMLElement>(':scope > div')!, layout = Number(box.dataset.phonePanel);
  const keys = box.querySelector<HTMLElement>('[data-panel-keys]')!, replace = box.querySelector<HTMLElement>('[data-replace-wrap]')!;
  const fit = () => {
    const room = box.clientWidth;
    if (!room) return;
    const zoomed = room < layout + 24;
    box.toggleAttribute('data-zoomed', zoomed);
    inner.style.width = zoomed ? `${layout}px` : '';
    inner.style.zoom = zoomed ? String(Math.min(1, room / layout)) : '';
    // With its hints, is the footer two rows (the keys above Replace)?
    box.removeAttribute('data-compact');
    box.toggleAttribute('data-compact', keys.getBoundingClientRect().bottom <= replace.getBoundingClientRect().top + 1);
  };
  new ResizeObserver(fit).observe(box);
  fit();
}

// ── TRY AGAIN in a panel (Panel.tsx) ──────────────────────────────────────────────────
// As ⌘R does in the app, it asks for the tone again: the marks wipe off as Iris thinks, then
// swipe back on one after another (the storyboard above). (⌘R itself stays the browser's.)
for (const again of $$<HTMLButtonElement>('[data-try-again]')) {
  again.addEventListener('click', () => {
    const box = again.closest('[data-panel], [data-press]');
    const msg = box?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden]), [data-press-text]');
    tapKeys(again);
    if (!msg || still || msg.style.opacity === '0') return;
    const marks = ins(msg), M = PANEL_MOTION;
    marks.forEach((w, i) => {
      const back = marks.length - 1 - i; // right to left
      w.animate([{ backgroundSize: '100% 100%', backgroundPosition: '100% 0' }, { backgroundSize: '0% 100%', backgroundPosition: '100% 0' }], { duration: M.wipe.ms, delay: back * M.wipe.gap, easing: M.wipe.ease, fill: 'forwards' })
        .finished.then((a) => a.cancel());
    });
    const thinking = M.again.swipeAt + marks.length * M.swipe.gap;
    $$<HTMLElement>('del', msg).forEach((d) => d.animate([{ opacity: 0.75 }, { opacity: 0.3, offset: 0.35 }, { opacity: 0.75 }], { duration: thinking, easing: 'ease-in-out' }));
    // Hold each mark off until it swipes back on.
    marks.forEach((w, i) => w.animate([{ backgroundSize: '0% 100%' }, { backgroundSize: '0% 100%' }], { duration: M.again.swipeAt + i * M.swipe.gap }));
    swipeOn(msg, M.again.swipeAt);
  });
}

// ── PRIVATE, as tall as its section ───────────────────────────────────────────────────
// The ghost word runs up the Privacy section's left edge; its size is set so the word, P to E,
// runs the section's full height, P on the bottom edge and E on the top, at every width.
const privateSection = document.querySelector<HTMLElement>('#private');
const privateWord = privateSection && [...privateSection.querySelectorAll<HTMLElement>(':scope > span[aria-hidden]')].find((g) => g.textContent?.includes('PRIVATE'));
if (privateSection && privateWord) {
  const fit = () => {
    // Measure the letters' own ink, not their boxes: a P and an E have room either side of
    // them in the font, and that room is what kept them off the edges.
    const cs = getComputedStyle(privateWord);
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return;
    ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
    const em = parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) || 0;
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${em * 100}px`;
    const m = ctx.measureText('PRIVATE');
    const start = -m.actualBoundingBoxLeft, end = m.actualBoundingBoxRight;
    if (!(end > start)) return;
    // Sized so P to E is the section's height, and slid so the ink, not the box, is centred:
    // the P on the bottom edge, the E on the top.
    // A hair longer than the panel (the font's ink metrics stop a few pixels short), so the
    // panel's edges trim the P and the E: they sit right on the edges, never short of them.
    const k = (privateSection.clientHeight * 1.03) / (end - start);
    privateWord.style.fontSize = `${100 * k}px`;
    privateWord.style.transform = `rotate(-90deg) translate(${(-(start + end) / 2) * k}px, 0)`;
  };
  fit();
  document.fonts?.ready.then(fit);
  new ResizeObserver(fit).observe(privateSection);
}

// ── The shelf of versions ─────────────────────────────────────────────────────────────
const books = $$<HTMLElement>('[data-issue]');
if (books.length) {
  const facts = $$<HTMLElement>('[data-facts]');
  tabs(books, (i) => {
    const no = books[i].dataset.issue;
    facts.forEach((f) => f.toggleAttribute('hidden', f.dataset.facts !== no));
  });
}

// ── Make it yours: Iris's Settings window turns through its pages (Page.tsx, Yours) ───────
/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD
 *
 * Read top-to-bottom. Each `at` value is ms after a page is chosen
 * (by the clock, or by picking its name or its words on the list).
 *
 *     0ms   the old page sinks away: fades, drifts up 6px, blurs 4px
 *    90ms   the new page rises in: 10px → 0, blur 6px → 0, scale 0.985 → 1
 *   650ms   settled; the item's line starts filling
 *  5600ms   line full: the clock picks the next page, round and round
 *
 * The clock runs only while the window is on screen, holds while the pointer
 * is over the window or the list, and never runs under Reduce Motion (the
 * pages then just cross-fade when picked).
 * ───────────────────────────────────────────────────────── */
const YOURS_TIMING = {
  out:   240,   // the old page sinking away
  lag:    90,   // the new page starts after the old one has begun to go
  in:    560,   // the new page rising in
  dwell: 5600,  // each page's turn, from being chosen to the next one
};
{
  const list = document.querySelector<HTMLElement>('[data-yours]');
  const win = document.querySelector<HTMLElement>('[data-yours-window]');
  if (list && win) {
    const steps = $$<HTMLElement>('[data-yours-step]', list);
    const bars = $$<HTMLElement>('[data-yours-bar]', list);
    const pages = $$<HTMLElement>('[data-yours-page]', win);
    for (const [k, v] of Object.entries(YOURS_TIMING)) win.style.setProperty(`--yours-${k}`, `${v}ms`);

    let shown = 0, held = false, seen = false, barAnim: Animation | null = null;
    const clearBars = () => {
      barAnim?.cancel();
      barAnim = null;
      bars.forEach((b) => { b.style.transform = 'scaleX(0)'; });
    };
    const startBar = (i: number) => {
      clearBars();
      if (still) return;
      const anim = bars[i].animate([{ transform: 'scaleX(0.001)' }, { transform: 'scaleX(1)' }], { duration: YOURS_TIMING.dwell, easing: 'linear', fill: 'forwards' });
      barAnim = anim;
      anim.onfinish = () => {
        if (barAnim === anim && seen && !held) choose((shown + 1) % pages.length);
      };
      if (!seen || held) anim.pause();
    };
    const show = (i: number) => {
      if (i !== shown) {
        pages[shown].dataset.was = 'true';
        const gone = pages[shown];
        setTimeout(() => delete gone.dataset.was, YOURS_TIMING.out + 40);
      }
      hydrate(pages[i]);
      pages.forEach((p, k) => ((p.dataset.shown = String(k === i)), (p.inert = k !== i)));
      steps.forEach((st, k) => (st.dataset.active = String(k === i)));
      shown = i;
      startBar(i);
    };
    const choose = tabs($$<HTMLElement>('[role="tab"]', list), show);
    // Only the first page's picture comes with the page (Page.tsx, defer). The other three are
    // fetched once the window is getting close, so each is there before the clock turns to it.
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        pages.forEach(hydrate);
      }, { rootMargin: '600px 0px' });
      near.observe(win);
    } else pages.forEach(hydrate);
    // The item's words pick it too, not only its name.
    steps.forEach((st, k) => st.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('button')) choose(k);
    }));

    if (!still) {
      const sync = () => {
        if (!barAnim) startBar(shown);
        if (seen && !held) barAnim?.play();
        else barAnim?.pause();
      };
      for (const el of [win, list]) {
        el.addEventListener('pointerenter', () => ((held = true), sync()));
        el.addEventListener('pointerleave', () => ((held = false), sync()));
      }
      new IntersectionObserver(([e]) => ((seen = e.isIntersecting), sync()), { threshold: 0.35 }).observe(win);
    }
  }
}

// ── How it works: the desk (Desk.tsx), and its steps as chapters (Page.tsx, Moment) ─────────
// One clock for the scene: each app has a turn of TIMING.next ms; the beats it has reached go
// on the scene as data-at (global.css moves things by them). It runs only while on screen, and
// Pause holds it. The step the turn is on lights up and its line fills; picking a step jumps
// the turn to it. Under Reduce Motion it holds the panel open in Slack, and moves only when asked.
const desk = document.querySelector<HTMLElement>('[data-desk]');
const chapterList = document.querySelector<HTMLElement>('[data-chapters]');
if (desk && chapterList) {
  const T = JSON.parse(desk.dataset.timing!) as Record<'typeFrom' | 'typeTo' | 'press' | 'bud' | 'panel' | 'enter' | 'replace' | 'land' | 'wilt' | 'next' | 'typed', number>;
  const C = JSON.parse(desk.dataset.canvas!) as { width: number; height: number; phone: number };
  const beats = [T.press, T.bud, T.panel, T.enter, T.replace, T.land, T.wilt]; // s1 … s7
  const apps = $$<HTMLElement>('[data-desk-app]', desk);
  const typedEls = apps.map((a) => a.querySelector<HTMLElement>('[data-desk-typed]'));
  const typedFulls = typedEls.map((el) => el?.dataset.deskTyped ?? '');
  const names = $$<HTMLElement>('[data-desk-name]', desk);
  const screen = desk.closest<HTMLElement>('[data-desk-screen]')!;
  const toggle = document.querySelector<HTMLButtonElement>('[data-moment-toggle]');
  const starts = chapterList.dataset.chapters!.split(',').map(Number);
  const steps = $$<HTMLElement>('[data-chapter]', chapterList);
  const bars = steps.map((st) => st.querySelector<HTMLElement>('[data-chapter-bar]')!);
  const phone = matchMedia('(max-width: 760px)');
  // Sorted discrete time points within one app turn so the clock only wakes when a beat changes.
  const milestones = [...new Set([...beats, ...starts, T.typeFrom, T.typeTo, T.next])].sort((a, b) => a - b);

  // The canvas, zoomed to the screen; on a phone, the part of it round the app's text box.
  const fit = () => {
    const view = phone.matches ? C.phone : C.width;
    const k = screen.clientWidth / view;
    desk.style.setProperty('--k', String(k));
    // As tall as the screen, at least the canvas's own height: beside the steps the screen fills
    // the sheet, and the extra is more desktop under the windows.
    desk.style.height = `${Math.max(C.height, screen.clientHeight / k)}px`;
    desk.style.setProperty('--view', String(view));
    follow();
  };
  const follow = () => {
    const box = apps[shownApp < 0 ? 0 : shownApp].querySelector<HTMLElement>('[data-desk-box]')!;
    let x = 0, y = 0;
    for (let el: HTMLElement | null = box; el && el !== desk; el = el.offsetParent as HTMLElement | null) (x += el.offsetLeft), (y += el.offsetTop);
    // Done's flight, stamp and note (Desk.tsx, DoneAt) go over this app's text box.
    for (const [k, v] of [['--bx', x], ['--by', y], ['--bw', box.offsetWidth], ['--bh', box.offsetHeight]] as const) desk.style.setProperty(k, String(v));
    if (!phone.matches) return desk.style.setProperty('--cx', '0');
    // From just left of the flower (70px left of the box) to past the panel's right edge.
    desk.style.setProperty('--cx', String(Math.max(0, Math.min(C.width - C.phone, x - 74))));
  };

  let elapsed = still ? T.panel + 700 : 0; // ms into the loop of all the apps
  let playing = !still, seen = false, active = false, startedAt = 0, timer = 0, wasTimer = 0;
  let shownApp = -1, shownAt = '-', shownStep = -1, barAnim: Animation | null = null, barStep = -1;

  const currentElapsed = () => (active ? elapsed + (performance.now() - startedAt) : elapsed);

  const syncBar = (stepIdx: number, t: number, force = false) => {
    const until = starts[stepIdx + 1] ?? T.next;
    const dur = Math.max(1, until - starts[stepIdx]);
    const pos = Math.max(0, Math.min(dur, t - starts[stepIdx]));
    if (force || stepIdx !== barStep || !barAnim) {
      barAnim?.cancel();
      barStep = stepIdx;
      bars.forEach((b, k) => { b.style.transform = k < stepIdx ? 'scaleX(1)' : 'scaleX(0)'; });
      if (still) {
        bars[stepIdx].style.transform = `scaleX(${(pos / dur).toFixed(3)})`;
        barAnim = null;
        return;
      }
      barAnim = bars[stepIdx].animate([{ transform: 'scaleX(0.001)' }, { transform: 'scaleX(1)' }], { duration: dur, easing: 'linear', fill: 'forwards' });
      barAnim.currentTime = pos;
      if (!active) barAnim.pause();
    } else if (barAnim) {
      if (active) barAnim.play();
      else barAnim.pause();
    }
  };

  const render = (cur: number, forceBar = false) => {
    const n = Math.floor(cur / T.next) % apps.length, t = cur % T.next;
    if (n !== shownApp) {
      const prev = shownApp;
      clearTimeout(wasTimer);
      apps.forEach((a, k) => {
        a.dataset.on = String(k === n);
        a.dataset.was = String(k === prev);
      });
      if (prev >= 0) {
        const leaving = apps[prev];
        wasTimer = window.setTimeout(() => { leaving.dataset.was = 'false'; }, 380);
      }
      names.forEach((a, k) => (a.dataset.on = String(k === n)));
      shownApp = n;
      follow();
    }
    let at = '';
    for (let b = 0; b < beats.length; b++) if (t >= beats[b]) at += (at ? ' s' : 's') + (b + 1);
    const typed = typedEls[n];
    if (typed) {
      const full = typedFulls[n], from = full.length - Math.min(T.typed, full.length);
      const k = still || t >= T.typeTo ? full.length : t < T.typeFrom ? from : from + Math.round(((t - T.typeFrom) / (T.typeTo - T.typeFrom)) * (full.length - from));
      if (typed.textContent!.length !== k) typed.textContent = full.slice(0, k);
    }
    if (at !== shownAt) desk.dataset.at = shownAt = at;
    let i = starts.length - 1;
    while (i > 0 && t < starts[i]) i--;
    if (i !== shownStep) {
      shownStep = i;
      steps.forEach((st, k) => st.setAttribute('data-active', String(k === i)));
    }
    syncBar(i, t, forceBar);
    return t;
  };

  const schedule = () => {
    clearTimeout(timer);
    if (!active) return;
    const cur = currentElapsed();
    const t = render(cur);
    let wait = T.next - t;
    if (t >= T.typeFrom && t < T.typeTo) {
      const n = Math.floor(cur / T.next) % apps.length;
      const chars = Math.max(1, Math.min(T.typed, typedFulls[n].length));
      const stepMs = (T.typeTo - T.typeFrom) / chars;
      wait = Math.min(wait, Math.max(18, Math.ceil(stepMs)));
    }
    for (const m of milestones) {
      if (m > t + 1) {
        wait = Math.min(wait, m - t);
        break;
      }
    }
    timer = window.setTimeout(schedule, Math.max(8, Math.ceil(wait)));
  };

  const run = () => {
    const shouldRun = playing && seen;
    if (shouldRun && !active) {
      active = true;
      startedAt = performance.now();
      render(elapsed, true);
      schedule();
    } else if (!shouldRun && active) {
      elapsed = currentElapsed();
      active = false;
      clearTimeout(timer);
      barAnim?.pause();
    }
    // Done's parts run as CSS animations from the beat; they hold when the clock does.
    desk.toggleAttribute('data-paused', !shouldRun);
    if (toggle) toggle.textContent = playing ? 'Pause' : 'Play';
  };
  toggle?.addEventListener('click', () => {
    playing = !playing;
    run();
  });
  steps.forEach((st, k) =>
    st.querySelector('button')!.addEventListener('click', () => {
      elapsed = Math.max(0, shownApp) * T.next + starts[k] + (k ? 1 : 0);
      if (active) startedAt = performance.now();
      render(elapsed, true);
      if (active) schedule();
    }),
  );
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    run();
  }, { threshold: 0.25 }).observe(screen);
  new ResizeObserver(fit).observe(screen);
  phone.addEventListener('change', fit);
  render(elapsed, true);
  fit();
  run();
}

// ── The cover's garden (Garden.tsx) ───────────────────────────────────────────────────
// It runs in CSS too. This holds it while the cover is scrolled away, presses the cover's own
// ⌃ ⌥ G just before the garden wakes, on the same clock as the CSS (one loop, started
// together). It loops for as long as the cover is on screen; the pause button holds it.
const note = document.querySelector<HTMLElement>('[data-garden]');
// Where the panel's words are, for the butterflies that land on them, and the panel's shape:
// the Panel wraps its own text, so this is measured, as shares of the panel (they hold at any scale).
if (note) {
  const sheet = note.querySelector<HTMLElement>('[role="tablist"]')?.parentElement;
  const measure = () => {
    const b = sheet?.getBoundingClientRect();
    if (!sheet || !b?.width) return;
    note.style.setProperty('--pr', (sheet.offsetHeight / sheet.offsetWidth).toFixed(4));
    for (const w of $$<HTMLElement>('[data-word]', sheet)) {
      const q = w.getBoundingClientRect();
      note.style.setProperty(`--wx${w.dataset.word}`, ((q.right - b.left) / b.width).toFixed(4));
      note.style.setProperty(`--wy${w.dataset.word}`, ((q.top - b.top) / b.height).toFixed(4));
    }
  };
  measure();
  document.fonts?.ready.then(measure);
  let resizeRaf = 0;
  addEventListener('resize', () => {
    if (!resizeRaf) resizeRaf = requestAnimationFrame(() => ((resizeRaf = 0), measure()));
  }, { passive: true });
}
// The cover's entry (Entry.ts) is CSS, once, on load: the garden's own animations are told
// apart from it by name.
const isEntry = (a: Animation) => (a as CSSAnimation).animationName?.startsWith('enter-') ?? false;
if (note && !still && 'getAnimations' in note) {
  const loop = Number(note.dataset.loop);
  const [press, gap, up] = note.dataset.keys!.split(',').map(Number);
  // The cover's keys, not the panel's, and only this computer's (the other's are there, hidden).
  const caps = $$<HTMLElement>('[role="img"] kbd', note.closest('header')!).filter((k) => !note.contains(k) && k.getClientRects().length > 0);
  let keys: Animation[] = [];
  let seen = true;
  // The garden waits at rest for the cover's entry, then wakes (data-wake, Entry.ts's TIMING).
  let awake = false;
  const parts = () => note.getAnimations({ subtree: true }).filter((a) => !isEntry(a));
  for (const a of parts()) (a.pause(), (a.currentTime = 0));
  // The air round the cover (Atmosphere.tsx): it runs with the garden and holds with it while
  // the cover is scrolled away. The pause button stops all of it, as About's does (WCAG 2.2.2).
  const header = note.closest('header')!;
  const air = () => $$<HTMLElement>('[data-air="live"]', header).flatMap((el) => el.getAnimations({ subtree: true }));
  const pause = header.querySelector<HTMLButtonElement>('[data-air-pause]');
  let held = false;
  const entry = () => header.getAnimations({ subtree: true }).filter(isEntry);
  const everything = () => [...(awake ? [...parts(), ...keys] : []), ...air(), ...entry()];
  // (What has finished stays finished: playing it again would replay the entry.)
  const apply = () => {
    for (const a of everything()) if (a.playState !== 'finished') seen && !held ? a.play() : a.pause();
  };
  if (pause) {
    pause.hidden = false;
    pause.addEventListener('click', () => {
      held = !held;
      pause.toggleAttribute('data-held', held);
      pause.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation');
      apply();
    });
  }
  const start = () => {
    awake = true;
    keys.forEach((a) => a.cancel());
    keys = caps.map((cap, i) => {
      const down = (press + i * gap) / loop;
      const rest = { translate: '0 0', scale: '1' }, pressed = { translate: '-1px 2px', scale: '0.97' };
      return cap.animate(
        [{ ...rest, offset: 0 }, { ...rest, offset: down }, { ...pressed, offset: down + 70 / loop }, { ...pressed, offset: up / loop }, { ...rest, offset: (up + 160) / loop }, { ...rest, offset: 1 }],
        { duration: loop, iterations: Infinity },
      );
    });
    for (const a of [...parts(), ...keys]) a.currentTime = 0;
    apply();
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    apply();
  }, { threshold: 0.08 }).observe(note);
  // On a fine pointer the 3 moving scene planes follow it directly via `translate` (no inherited
  // --mx/--my CSS variable mutation across 150+ descendants, and zero layout reads on pointermove).
  if (matchMedia('(pointer: fine)').matches) {
    const cover = note.closest('header')!;
    const planes = $$<HTMLElement>('[data-look]', note).map((el) => {
      const [lx, ly] = el.dataset.look!.split(',').map(Number);
      return { el, lx, ly };
    });
    let rect: DOMRect | null = null, px = 0, py = 0, lookRaf = 0;
    const refreshRect = () => { rect = cover.getBoundingClientRect(); };
    const applyLook = (x: number, y: number) => {
      for (const p of planes) p.el.style.translate = x || y ? `${(x * p.lx).toFixed(1)}px ${(y * p.ly).toFixed(1)}px` : '';
    };
    const flushLook = () => {
      lookRaf = 0;
      if (!rect || !rect.width || !rect.height) return;
      applyLook(1 - ((px - rect.left) / rect.width) * 2, 1 - ((py - rect.top) / rect.height) * 2);
    };
    cover.addEventListener('pointerenter', refreshRect, { passive: true });
    cover.addEventListener('pointermove', (e) => {
      if (!rect) refreshRect();
      px = e.clientX;
      py = e.clientY;
      if (!lookRaf) lookRaf = requestAnimationFrame(flushLook);
    }, { passive: true });
    cover.addEventListener('pointerleave', () => {
      if (lookRaf) (cancelAnimationFrame(lookRaf), (lookRaf = 0));
      applyLook(0, 0);
    }, { passive: true });
    addEventListener('resize', () => { rect = null; }, { passive: true });
    addEventListener('scroll', () => { rect = null; }, { passive: true });
  }
  setTimeout(start, Number(note.dataset.wake) || 0);
}

// ── The foot coming out from under the page (Page.tsx's sheet, Footer.tsx) ─────────────
// The foot is pinned to the bottom of the window, behind the page. How much of it shows is
// how far the page's bottom edge has lifted off the window's: that drives --reveal (the foot
// coming forward) and, once enough shows, its sun and butterflies.
const sheet = document.querySelector<HTMLElement>('[data-sheet]');
const footEl = document.querySelector<HTMLElement>('[data-foot]');
let footShown = 0;
const footPlayAt = Number(footEl?.dataset.playAt ?? 0.5);
if (sheet && footEl) {
  // Conditional sticky: only measure footer geometry on init & resize (never inside scroll frames!).
  let footVisibleH = 1;
  let stickyFits: boolean | null = null;
  let footIdle = true;
  const syncMetrics = () => {
    const overlap = Math.max(0, -parseFloat(getComputedStyle(footEl).marginTop));
    footVisibleH = Math.max(1, footEl.offsetHeight - overlap);
    const fits = footVisibleH <= innerHeight;
    if (fits !== stickyFits) {
      stickyFits = fits;
      if (fits) footEl.dataset.footFits = '';
      else delete footEl.dataset.footFits;
    }
  };
  let queued = false;
  let footFiles = false;
  const measure = () => {
    queued = false;
    const sheetBottom = sheet.getBoundingClientRect().bottom;
    // The foot's pictures are held back (Footer.tsx Held) until the page's end is two screens off.
    if (!footFiles && sheetBottom - innerHeight < innerHeight * 2) (footFiles = true), hydrate(footEl);
    const shown = Math.max(0, Math.min(1, (innerHeight - sheetBottom) / Math.min(footVisibleH, innerHeight)));
    const nextIdle = shown <= 0.02;
    if (nextIdle !== footIdle) {
      footIdle = nextIdle;
      footEl.toggleAttribute('data-foot-idle', nextIdle);
    }
    if (Math.abs(shown - footShown) < 0.002) return;
    footShown = shown;
    footEl.style.setProperty('--reveal', shown.toFixed(3));
    dispatchEvent(new CustomEvent('foot-shown', { detail: shown }));
  };
  const queue = () => {
    if (!queued) (queued = true), requestAnimationFrame(measure);
  };
  const onResize = () => {
    syncMetrics();
    queue();
  };
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(footEl);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', onResize, { passive: true });
  footEl.style.setProperty('--reveal', '0');
  footEl.setAttribute('data-foot-idle', '');
  syncMetrics();
  queue();
}

// ── The foot's reveal, `IRIS` letter dips, and pointer butterfly (Footer.tsx) ──────────
// The sun, rings and three `IRIS` butterflies hold at start until the foot is in view, then play;
// ⌃ ⌥ G at the foot replays them. As each butterfly lands on I, R or S, that letter dips 0.05em
// into the grass. Over the sky & meadow on a fine pointer, the pointer is a butterfly (restored
// to a normal pointer over the floating card).
const reveal = document.querySelector<HTMLElement>('[data-reveal]');
let replayFoot: (() => boolean) | null = null;
if (reveal && !still && 'getAnimations' in reveal) {
  const landings = (reveal.dataset.landings ?? '')
    .split(',')
    .filter(Boolean)
    .map((x) => x.split(':').map(Number));
  const [dipBy, dipMs] = (reveal.dataset.dip ?? '0.05em,420').split(',');
  let dips: number[] = [];
  // Once landed, each butterfly wanders in whole-pixel hops strictly below the floating card.
  const box = JSON.parse(reveal.dataset.wanderBox!) as { x: number[]; y: number[]; hopMs: number[]; pause: number; tiltDeg: number };
  const flyers = $$<HTMLElement>('[data-wander]', reveal);
  const between = ([a, b]: number[]) => a + Math.random() * (b - a);
  const hops = new Map<HTMLElement, number>();
  let flutter: Animation[] = [];
  const hop = (el: HTMLElement) => {
    const ms = between(box.hopMs);
    if (Math.random() < box.pause) {
      hops.set(el, window.setTimeout(() => hop(el), ms * 0.6));
      return;
    }
    const mobileScale = innerWidth <= 760 ? 0.45 : 1;
    const x = Math.round(between(box.x) * mobileScale);
    const y = Math.round(between(box.y) * mobileScale);
    const was = Number(el.dataset.x ?? 0);
    el.dataset.x = String(x);
    el.style.setProperty('--d', `${Math.round(ms)}ms`);
    el.style.translate = `${x}px ${y}px`;
    el.style.rotate = `${Math.max(-1, Math.min(1, (x - was) / 90)) * box.tiltDeg}deg`;
    hops.set(el, window.setTimeout(() => hop(el), ms));
  };
  const wander = (go: boolean) => {
    hops.forEach(clearTimeout);
    hops.clear();
    flutter.forEach((a) => a.cancel());
    flutter = [];
    if (!go) return flyers.forEach((el) => { el.style.translate = ''; el.style.rotate = ''; el.dataset.x = '0'; });
    flutter = flyers
      .map((el) => el.querySelector<HTMLElement>('[data-bf-closed]'))
      .filter((n): n is HTMLElement => Boolean(n))
      .map((closed) =>
        closed.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], {
          duration: 160,
          iterations: Infinity,
          easing: 'steps(1, end)',
        }),
      );
    flyers.forEach((el, i) => hops.set(el, window.setTimeout(() => hop(el), 300 + i * 400)));
  };
  const landed = landings.length ? Math.max(...landings.map(([, at]) => at)) : 1600;
  const fireflyWrap = reveal.querySelector<HTMLElement>('[data-foot-fireflies]');
  const ambientEls = $$<HTMLElement>('[data-foot-ambient]', reveal);
  const isAmbientAnim = (a: Animation) => {
    const t = a.effect instanceof KeyframeEffect ? a.effect.target : null;
    return t instanceof Element && Boolean(t.closest('[data-foot-ambient], [data-foot-fireflies]'));
  };
  let wanderAt = 0;
  const play = (go: boolean) => {
    dips.forEach(clearTimeout);
    dips = [];
    clearTimeout(wanderAt);
    wander(false);
    if (go) wanderAt = window.setTimeout(() => wander(footShown >= footPlayAt), landed + 500);
    for (const a of reveal.getAnimations({ subtree: true })) {
      if (isAmbientAnim(a)) {
        if (!go && footShown <= 0.05) {
          a.currentTime = 0;
          a.pause();
        }
        continue;
      }
      a.currentTime = 0;
      go ? a.play() : a.pause();
    }
    if (go) {
      dips = landings.map(([letter, at]) =>
        window.setTimeout(() => {
          $$<HTMLElement>(`[data-foot-mark] [data-wm-letter="${letter}"]`, reveal).forEach((el) => {
            el.animate(
              [{ translate: '0 0' }, { translate: `0 ${dipBy}`, offset: 0.35 }, { translate: '0 0' }],
              { duration: Number(dipMs), easing: 'cubic-bezier(.3,.7,.4,1)', composite: 'add' },
            );
          });
        }, at),
      );
    }
  };
  play(false);
  let played = false;
  let wandering = true;
  let nightOn = false;
  let ambientOn = false;
  let stageActive = false;
  addEventListener('foot-shown', (e) => {
    const d = (e as CustomEvent<number>).detail;
    // Ambient L→R clouds & depth-of-field flowing butterflies run while footer is uncovered, pause offscreen.
    const showAmbient = d > 0.05;
    if (showAmbient !== ambientOn) {
      ambientOn = showAmbient;
      for (const el of ambientEls) {
        for (const a of el.getAnimations({ subtree: true })) {
          if (showAmbient) a.play();
          else {
            a.currentTime = 0;
            a.pause();
          }
        }
      }
    }
    // Twinkle night fireflies only while the night meadow is actually uncovered on screen
    const showNight = d > 0.05 && d < footPlayAt;
    if (fireflyWrap && showNight !== nightOn) {
      nightOn = showNight;
      for (const a of fireflyWrap.getAnimations({ subtree: true })) showNight ? a.play() : a.pause();
    }
    const shown = d >= footPlayAt;
    if (!played && shown) {
      played = true;
      stageActive = true;
      play(true);
    } else if (played) {
      // Pause/resume WAAPI-played infinite animations (sun rays, rings, resting wings) when covered/uncovered
      // because calling animation.play() overrides CSS `animation-play-state: paused`.
      const alive = d > 0.02;
      if (alive !== stageActive) {
        stageActive = alive;
        for (const a of reveal.getAnimations({ subtree: true })) {
          if (isAmbientAnim(a) || a.playState === 'finished') continue;
          if (alive) a.play();
          else a.pause();
        }
      }
      if (shown !== wandering) {
        // Covered again by the page: the butterflies stop; uncovered, they wander on.
        wandering = shown;
        wander(shown);
      }
    }
  });
  replayFoot = () => {
    if (footShown < footPlayAt) return false;
    play(true);
    return true;
  };
}

const foot = document.querySelector<HTMLElement>('[data-foot]');
const cursorFly = document.querySelector<HTMLElement>('[data-cursor-fly]');
const spawnLayer = foot?.querySelector<HTMLElement>('[data-spawn-layer]');
if (foot && cursorFly && !still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const wings = cursorFly.querySelector<HTMLElement>('[data-cursor-wings]')!;
  foot.dataset.flyCursor = '';
  let x = 0, y = 0, tx = 0, ty = 0, tilt = 0, raf = 0, inside = false, last = 0, lastOp = '';
  let pulseUntil = 0, pulsePeak = 1.18;
  // Keep paused while hidden (display: none) so Chromium never runs 60fps main-thread ticks offscreen.
  const flapping = wings.animate([{ scale: '1 1' }, { scale: '0.3 1' }], { duration: 140, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  flapping.pause();
  const tick = (t: number) => {
    const dt = Math.min(48, t - (last || t));
    last = t;
    const k = 1 - Math.pow(0.001, dt / 1000 * 2.2);   // eased follow, frame-rate independent
    const vx = (tx - x) * k, vy = (ty - y) * k;
    x += vx;
    y += vy;
    tilt += (Math.max(-28, Math.min(28, vx * 1.4)) - tilt) * 0.2;
    const speed = Math.hypot(vx, vy);
    const pulsing = t < pulseUntil;
    flapping.playbackRate = pulsing ? 2.4 : speed > 0.6 ? 1.6 : 0.45;
    // A little bob as it hovers, plus a soft spring pop when releasing a butterfly.
    const bob = Math.sin(t / 260) * 2;
    let pop = 1;
    if (pulsing) {
      const p = 1 - (pulseUntil - t) / 240;
      pop = 1 + Math.sin(p * Math.PI) * (pulsePeak - 1);
    }
    cursorFly.style.transform = `translate3d(${(x - 17).toFixed(1)}px, ${(y - 17 + bob).toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${pop.toFixed(3)})`;
    raf = inside ? requestAnimationFrame(tick) : 0;
  };
  foot.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    // Over the floating card the normal pointer returns; over links outside it fades softly.
    const onCard = !!(e.target as HTMLElement).closest('[data-foot-card]');
    const onControl = onCard || !!(e.target as HTMLElement).closest('a, button');
    const nextOp = onCard ? '0' : onControl ? '0.55' : '1';
    if (nextOp !== lastOp) {
      lastOp = nextOp;
      cursorFly.style.opacity = nextOp;
      if (onCard) flapping.pause();
      else if (inside) flapping.play();
    }
    if (!inside) {
      inside = true;
      x = tx;
      y = ty;
      cursorFly.hidden = false;
      if (!onCard) flapping.play();
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }, { passive: true });
  foot.addEventListener('pointerleave', () => {
    inside = false;
    cursorFly.hidden = true;
    flapping.pause();
    cancelAnimationFrame(raf);
    raf = 0;
  });

  // ── Click in the foot's sky to release a butterfly (spam-proof) ─────────────────────
  // Cooldown (320ms) + token bucket (3 quick releases, refills 1 every 1.4s) + soft cap of
  // 8 live butterflies (oldest flies up and away smoothly) + hard DOM ceiling of 10. When
  // rate-limited, clicking still flutters the cursor and gently scatters nearby butterflies.
  if (spawnLayer) {
    const SPAWN = {
      cooldownMs: 320,
      maxTokens: 3,
      refillMs: 1400,
      maxLive: 8,
      hardCap: 10,
      lifeMs: [9000, 12500] as const,
      dragPx: 8,
      scatterRadius: 120,
    };
    const SPRITES = [
      { name: 'monarch', px: 36 },
      { name: 'rose', px: 34 },
      { name: 'white', px: 26 },
      { name: 'swallowtail', px: 40 },
    ] as const;
    type SpriteSpec = (typeof SPRITES)[number];
    type RGB = readonly [number, number, number];
    // Curated risograph wing palettes (forewing ink + hindwing ink) tuned to pop cleanly
    // against the sky-blue footer while preserving the exact espresso pen & crema shadow plates.
    const PALETTES: readonly { fore: RGB; hind: RGB; swap?: boolean }[] = [
      { fore: [255, 116, 60], hind: [255, 190, 40], swap: true },   // sunset monarch
      { fore: [240, 134, 176], hind: [255, 214, 228] },              // flamingo rose
      { fore: [255, 190, 40], hind: [255, 236, 156] },               // marigold sun
      { fore: [255, 252, 249], hind: [248, 226, 206] },              // paper moth
      { fore: [250, 108, 96], hind: [255, 196, 154], swap: true },   // coral peach
      { fore: [218, 72, 132], hind: [246, 154, 192], swap: true },   // wild berry
      { fore: [255, 158, 92], hind: [255, 244, 218] },               // apricot cream
      { fore: [214, 168, 246], hind: [246, 184, 218], swap: true },  // lilac meadow
      { fore: [158, 230, 184], hind: [255, 250, 232] },              // meadow mint
      { fore: [238, 86, 66], hind: [255, 204, 72], swap: true },     // poppy gold
      { fore: [248, 228, 98], hind: [255, 164, 192], swap: true },   // lemon blossom
      { fore: [244, 118, 148], hind: [255, 224, 132], swap: true },  // hibiscus honey
    ];

    const makeBag = <T,>(items: readonly T[]) => {
      let bag: T[] = [];
      let prev: T | undefined;
      return () => {
        if (!bag.length) {
          bag = [...items];
          for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
          }
          if (bag.length > 1 && bag[bag.length - 1] === prev) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
        }
        return (prev = bag.pop()!);
      };
    };
    const pickSprite = makeBag(SPRITES);
    const pickPalette = makeBag(PALETTES.map((_, i) => i));

    // Preload the 4 base wing plates at native riso resolution so procedural recoloring is instant.
    const basePlates = new Map<string, ImageData>();
    const tintedCache = new Map<string, string>();
    let platesLoaded = false;
    const loadPlates = () => {
      if (platesLoaded) return;
      platesLoaded = true;
      for (const sp of SPRITES) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = sp.px;
          c.height = sp.px;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, 0, 0, sp.px, sp.px);
          basePlates.set(sp.name, ctx.getImageData(0, 0, sp.px, sp.px));
        };
        img.src = `/sprite/${sp.name}-wings.png`;
      }
    };
    foot.addEventListener('pointerenter', loadPlates, { once: true });

    /** Recolors only the wing ink plate (keeping espresso outline & crema shadow exact). */
    const tintedWings = (sp: SpriteSpec, palIdx: number, flipped: boolean): string => {
      const key = `${sp.name}:${palIdx}:${flipped ? 1 : 0}`;
      const hit = tintedCache.get(key);
      if (hit) return hit;
      const base = basePlates.get(sp.name);
      if (!base) return `/sprite/${sp.name}-wings.png`;
      const p = PALETTES[palIdx];
      const fore = flipped ? p.hind : p.fore;
      const hind = flipped ? p.fore : p.hind;
      const out = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
      const d = out.data;
      const splitY = Math.round(base.height * 0.52);
      for (let y = 0; y < base.height; y++) {
        const ink = y < splitY ? fore : hind;
        for (let x = 0; x < base.width; x++) {
          const i = (y * base.width + x) * 4;
          if (d[i + 3] < 128) continue;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          // Preserve INK.espresso (100,56,46) and INK.crema (226,200,185) plates untouched.
          if (Math.abs(r - 100) + Math.abs(g - 56) + Math.abs(b - 46) < 28) continue;
          if (Math.abs(r - 226) + Math.abs(g - 200) + Math.abs(b - 185) < 28) continue;
          d[i] = ink[0];
          d[i + 1] = ink[1];
          d[i + 2] = ink[2];
        }
      }
      const c = document.createElement('canvas');
      c.width = base.width;
      c.height = base.height;
      c.getContext('2d')!.putImageData(out, 0, 0);
      const url = c.toDataURL();
      tintedCache.set(key, url);
      return url;
    };
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    type LiveFly = {
      el: HTMLElement;
      wingsAnim: Animation;
      moveAnim: Animation | null;
      hopTimer: number;
      lifeTimer: number;
      x: number;
      y: number;
      size: number;
      bornAt: number;
      lifeMs: number;
      exiting: boolean;
    };
    const live = new Set<LiveFly>();
    let tokens = SPAWN.maxTokens;
    let lastRefill = performance.now();
    let lastSpawn = 0;
    let pausedByScroll = false;
    let downAt: [number, number] | null = null;

    const refill = (now: number) => {
      const gained = Math.floor((now - lastRefill) / SPAWN.refillMs);
      if (gained > 0) {
        tokens = Math.min(SPAWN.maxTokens, tokens + gained);
        lastRefill += gained * SPAWN.refillMs;
      }
      if (tokens >= SPAWN.maxTokens) lastRefill = now;
    };

    const destroy = (f: LiveFly) => {
      clearTimeout(f.hopTimer);
      clearTimeout(f.lifeTimer);
      f.moveAnim?.cancel();
      f.wingsAnim.cancel();
      f.el.remove();
      live.delete(f);
    };

    const depart = (f: LiveFly) => {
      if (f.exiting || !live.has(f)) return;
      f.exiting = true;
      clearTimeout(f.hopTimer);
      clearTimeout(f.lifeTimer);
      // Capture current visual position so the exit starts right where the butterfly is.
      const rect = f.el.getBoundingClientRect();
      const fr = foot.getBoundingClientRect();
      const cx = rect.left - fr.left + rect.width / 2;
      const cy = rect.top - fr.top + rect.height / 2;
      f.moveAnim?.cancel();
      f.wingsAnim.playbackRate = 1.65;
      const dx = rand(-70, 70);
      const endX = Math.max(16, Math.min(foot.clientWidth - 16, cx + dx));
      const endY = -f.size - 24;
      const deg = Math.max(-28, Math.min(28, dx * 0.25));
      const out = f.el.animate(
        [
          { transform: `translate3d(${cx - f.size / 2}px, ${cy - f.size / 2}px, 0) rotate(${deg * 0.4}deg) scale(1)`, opacity: 1 },
          { transform: `translate3d(${endX - f.size / 2}px, ${endY}px, 0) rotate(${deg}deg) scale(0.72)`, opacity: 0 },
        ],
        { duration: 1050, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
      );
      f.moveAnim = out;
      out.onfinish = () => destroy(f);
      out.oncancel = () => { if (!live.has(f)) f.el.remove(); };
    };

    const hop = (f: LiveFly, targetX?: number, targetY?: number, fast = false) => {
      if (f.exiting || pausedByScroll || document.hidden || !live.has(f)) return;
      clearTimeout(f.hopTimer);
      if (!fast && targetX == null && Math.random() < 0.22) {
        f.wingsAnim.playbackRate = 0.45;
        f.hopTimer = window.setTimeout(() => hop(f), rand(900, 1500));
        return;
      }
      const fw = Math.max(200, foot.clientWidth);
      const fh = Math.max(180, foot.clientHeight);
      const nx = targetX ?? rand(fw * 0.08, fw * 0.92);
      const ny = targetY ?? rand(fh * 0.1, fh * 0.78);
      const dx = nx - f.x;
      const dy = ny - f.y;
      const dist = Math.hypot(dx, dy);
      const dur = fast ? Math.max(520, Math.min(900, dist * 4.2)) : Math.max(1200, Math.min(2600, 900 + dist * 4.5));
      const deg = Math.max(-28, Math.min(28, dx * 0.14));
      const mx = (f.x + nx) / 2;
      const my = (f.y + ny) / 2 - Math.min(44, Math.max(14, dist * 0.18));
      const fromX = f.x, fromY = f.y;
      f.x = nx;
      f.y = ny;
      f.moveAnim?.cancel();
      f.wingsAnim.playbackRate = fast ? 1.8 : 1.15;
      const a = f.el.animate(
        [
          { transform: `translate3d(${fromX - f.size / 2}px, ${fromY - f.size / 2}px, 0) rotate(${deg * 0.35}deg)` },
          { transform: `translate3d(${mx - f.size / 2}px, ${my - f.size / 2}px, 0) rotate(${deg}deg)`, offset: 0.52 },
          { transform: `translate3d(${nx - f.size / 2}px, ${ny - f.size / 2}px, 0) rotate(${deg * 0.25}deg)` },
        ],
        { duration: dur, easing: 'cubic-bezier(0.45, 0.05, 0.3, 1)', fill: 'forwards' },
      );
      f.moveAnim = a;
      f.hopTimer = window.setTimeout(() => hop(f), dur + rand(80, 420));
    };

    const scatterNear = (cx: number, cy: number) => {
      const fw = foot.clientWidth, fh = foot.clientHeight;
      for (const f of live) {
        if (f.exiting) continue;
        const rect = f.el.getBoundingClientRect();
        const fr = foot.getBoundingClientRect();
        const fx = rect.left - fr.left + rect.width / 2;
        const fy = rect.top - fr.top + rect.height / 2;
        const dx = fx - cx, dy = fy - cy;
        const d = Math.hypot(dx, dy);
        if (d < SPAWN.scatterRadius) {
          f.x = fx;
          f.y = fy;
          const ang = d > 1 ? Math.atan2(dy, dx) : rand(-Math.PI, Math.PI);
          const push = rand(90, 160);
          const tx2 = Math.max(24, Math.min(fw - 24, fx + Math.cos(ang) * push));
          const ty2 = Math.max(20, Math.min(fh * 0.82, fy + Math.sin(ang) * push - 26));
          hop(f, tx2, ty2, true);
        }
      }
    };

    let liveMotes = 0;
    const MAX_MOTES = 24;
    const motes = (cx: number, cy: number, color: RGB, count: number) => {
      for (let i = 0; i < count && liveMotes < MAX_MOTES; i++) {
        liveMotes++;
        const dot = document.createElement('span');
        dot.setAttribute('data-spawn-mote', '');
        const sz = rand(2.5, 5.5);
        const warm = i % 2 === 0;
        dot.style.width = `${sz.toFixed(1)}px`;
        dot.style.height = `${sz.toFixed(1)}px`;
        dot.style.backgroundColor = warm ? 'rgb(255 247 224)' : `rgb(${color[0]} ${color[1]} ${color[2]})`;
        spawnLayer.append(dot);
        const dx = rand(-56, 56);
        const dy = rand(-88, -28);
        const dur = Math.round(rand(700, 1150));
        const a = dot.animate(
          [
            { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.6)`, opacity: 0 },
            { transform: `translate3d(${cx + dx * 0.35}px, ${cy + dy * 0.35}px, 0) scale(1)`, opacity: warm ? 0.9 : 0.78, offset: 0.22 },
            { transform: `translate3d(${cx + dx}px, ${cy + dy}px, 0) scale(0.4)`, opacity: 0 },
          ],
          { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
        a.onfinish = a.oncancel = () => {
          dot.remove();
          liveMotes = Math.max(0, liveMotes - 1);
        };
      }
    };

    const puff = (cx: number, cy: number, color: RGB) => {
      const ring = document.createElement('span');
      ring.setAttribute('data-spawn-puff', '');
      ring.style.borderColor = `rgb(${color[0]} ${color[1]} ${color[2]} / 0.9)`;
      ring.style.boxShadow = '0 0 0 1px rgb(255 252 249 / 0.55)';
      ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      spawnLayer.append(ring);
      const a = ring.animate(
        [
          { transform: `translate3d(${cx}px, ${cy}px, 0) scale(0.45)`, opacity: 0.9 },
          { transform: `translate3d(${cx}px, ${cy}px, 0) scale(1.65)`, opacity: 0 },
        ],
        { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
      );
      a.onfinish = () => ring.remove();
      motes(cx, cy, color, 5);
    };

    const spawn = (cx: number, cy: number) => {
      loadPlates();
      const active = [...live].filter((f) => !f.exiting);
      if (active.length >= SPAWN.maxLive) depart(active[0]);
      if (live.size >= SPAWN.hardCap) return;

      const sp = pickSprite();
      const palIdx = pickPalette();
      const pal = PALETTES[palIdx];
      const flipped = !!pal.swap && Math.random() < 0.35;
      // Optical depth-of-field plane mix: 18% near lens-blur, 20% far soft-focus, 62% crisp focal plane
      const depthRoll = Math.random();
      const depthPlane = depthRoll < 0.18 ? 'near' : depthRoll < 0.38 ? 'far' : 'mid';
      const baseSize = rand(25, 34);
      const size = Math.round(baseSize * (depthPlane === 'near' ? 1.4 : depthPlane === 'far' ? 0.76 : 1));
      const el = document.createElement('span');
      el.setAttribute('data-spawn-fly', '');
      el.dataset.sprite = sp.name;
      el.dataset.palette = String(palIdx);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      const targetOp = depthPlane === 'near' ? 0.84 : depthPlane === 'far' ? 0.76 : 1;

      const wImg = document.createElement('img');
      wImg.src = tintedWings(sp, palIdx, flipped);
      wImg.alt = '';
      wImg.decoding = 'async';
      wImg.setAttribute('data-spawn-wings', '');
      const bImg = document.createElement('img');
      bImg.src = `/sprite/${sp.name}-body.png`;
      bImg.alt = '';
      bImg.decoding = 'async';
      el.append(wImg, bImg);
      spawnLayer.append(el);

      const wingsAnim = wImg.animate([{ scale: '1 1' }, { scale: '0.28 1' }], {
        duration: Math.round(rand(120, 165)),
        iterations: Infinity,
        direction: 'alternate',
        easing: 'ease-in-out',
      });

      // Launch outward and upward from the click so consecutive clicks fan out cleanly.
      const fw = Math.max(200, foot.clientWidth);
      const fh = Math.max(180, foot.clientHeight);
      const angle = rand(-Math.PI * 0.85, -Math.PI * 0.15);
      const dist = rand(65, 130);
      const nx = Math.max(24, Math.min(fw - 24, cx + Math.cos(angle) * dist));
      const ny = Math.max(20, Math.min(fh * 0.8, cy + Math.sin(angle) * dist));
      const deg = Math.max(-28, Math.min(28, (nx - cx) * 0.25));
      const lifeMs = Math.round(rand(SPAWN.lifeMs[0], SPAWN.lifeMs[1]));

      const fly: LiveFly = { el, wingsAnim, moveAnim: null, hopTimer: 0, lifeTimer: 0, x: nx, y: ny, size, bornAt: performance.now(), lifeMs, exiting: false };
      live.add(fly);

      const launch = el.animate(
        [
          { transform: `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0) rotate(${-deg * 0.4}deg) scale(0.38)`, opacity: 0 },
          { transform: `translate3d(${(cx + nx) / 2 - size / 2}px, ${(cy + ny) / 2 - 18 - size / 2}px, 0) rotate(${deg}deg) scale(1.06)`, opacity: targetOp, offset: 0.45 },
          { transform: `translate3d(${nx - size / 2}px, ${ny - size / 2}px, 0) rotate(${deg * 0.3}deg) scale(1)`, opacity: targetOp },
        ],
        { duration: 540, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
      );
      fly.moveAnim = launch;
      fly.hopTimer = window.setTimeout(() => hop(fly), 580);
      fly.lifeTimer = window.setTimeout(() => depart(fly), lifeMs);
      puff(cx, cy, flipped ? pal.hind : pal.fore);
    };

    foot.addEventListener('mousedown', (e) => {
      if (e.detail > 1 && !(e.target as HTMLElement).closest('a, button, input, textarea')) e.preventDefault();
    });
    foot.addEventListener('pointerdown', (e) => {
      downAt = e.button === 0 ? [e.clientX, e.clientY] : null;
    });
    foot.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest('a, button, summary, input, textarea, [role="button"], [data-foot-card]')) return;
      if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) >= SPAWN.dragPx) return;
      if (window.getSelection()?.toString().trim()) return;
      if (footShown < 0.5) return;

      const fr = foot.getBoundingClientRect();
      const cx = e.clientX - fr.left;
      const cy = e.clientY - fr.top;
      if (cx < 0 || cy < 0 || cx > fr.width || cy > fr.height) return;

      const now = performance.now();
      refill(now);
      if (now - lastSpawn < SPAWN.cooldownMs || tokens < 1) {
        // Spam-capped: acknowledge with a quick cursor flutter, tiny dust stir, and scatter nearby butterflies.
        pulsePeak = 1.1;
        pulseUntil = now + 220;
        motes(cx, cy, [240, 134, 176], 2);
        scatterNear(cx, cy);
        return;
      }

      tokens -= 1;
      lastSpawn = now;
      pulsePeak = 1.2;
      pulseUntil = now + 240;
      spawn(cx, cy);
    });

    // Pause while the foot is covered back under the page, and resume cleanly when uncovered.
    addEventListener('foot-shown', (e) => {
      const shown = (e as CustomEvent<number>).detail;
      if (shown >= 0.4) loadPlates();
      const hidden = shown < 0.15;
      if (hidden === pausedByScroll) return;
      pausedByScroll = hidden;
      const now = performance.now();
      for (const f of live) {
        if (hidden) {
          clearTimeout(f.hopTimer);
          clearTimeout(f.lifeTimer);
          f.wingsAnim.pause();
          f.moveAnim?.pause();
        } else if (!f.exiting) {
          f.wingsAnim.play();
          f.moveAnim?.play();
          const left = Math.max(400, f.bornAt + f.lifeMs - now);
          f.lifeTimer = window.setTimeout(() => depart(f), left);
          f.hopTimer = window.setTimeout(() => hop(f), rand(300, 900));
        }
      }
    });

    // Background tab safety: never pile up timers while hidden; cleanly expire old butterflies on return.
    document.addEventListener('visibilitychange', () => {
      const now = performance.now();
      if (document.hidden) {
        for (const f of live) {
          clearTimeout(f.hopTimer);
          clearTimeout(f.lifeTimer);
          f.wingsAnim.pause();
          f.moveAnim?.pause();
        }
      } else {
        for (const f of [...live]) {
          if (f.exiting || now - f.bornAt >= f.lifeMs) destroy(f);
          else if (!pausedByScroll) {
            f.wingsAnim.play();
            f.moveAnim?.play();
            f.lifeTimer = window.setTimeout(() => depart(f), f.bornAt + f.lifeMs - now);
            f.hopTimer = window.setTimeout(() => hop(f), rand(300, 900));
          }
        }
      }
    });
  }
}

// ── ⌃ ⌥ G on the page (PressPanel in Page.tsx, drawn by Panel.tsx) ─────────────────────
// The keys go down and Iris's panel opens on the paragraph you're reading: Fix finds nothing
// ("looks good"), Tab tries the tones, Return puts one on the page, ⌘Z takes it back, Esc
// closes. Tap Control twice (or ⌃ ⌥ ⇧ G) is Quick Fix. With Iris installed the keys never get here: Iris takes them.

/** A spring, as CSS `linear()`: quick, a little past, settles. */
const SPRING = 'linear(0, 0.13 4%, 0.46 12%, 0.8 21%, 1.01 31%, 1.07 39%, 1.06 47%, 1.02 57%, 0.995 70%, 1)';

const press = document.querySelector<HTMLElement>('[data-press]');
const pressJson = document.querySelector('[data-press-tones]');
const iris = document.querySelector<HTMLElement>('[data-press-iris]');
if (press && pressJson && iris) {
  type Words = { tones: string[]; pageTones: Record<string, Record<string, string>> };
  const data = JSON.parse(pressJson.textContent!) as Words;
  /** The flower's reach round its foot and Done's times (Page.tsx, from Desk.tsx and Done.tsx). */
  const F = JSON.parse(iris.dataset.flower!) as { left: number; right: number; height: number; headroom: number; sinkMs: number; lands: number; stampMs: number; shutMs: number; panelMs: number; note: { at: number } };
  const names = ['Fix', ...data.tones];
  const q = <T extends HTMLElement>(sel: string, root: ParentNode = press) => root.querySelector<T>(sel)!;
  const tabEls = $$<HTMLElement>('[data-press-tab]', press);
  const body = q('[data-press-body]');
  const text = q('[data-press-text]');
  const good = q('[data-press-good]');
  const keys = q('[data-press-keys]');
  const where = q('[data-press-where]');
  const icon = q<HTMLImageElement>('[data-press-icon]');
  const replaceWrap = q('[data-press-replace-wrap]');
  const flowerAt = q('[data-press-flower]', document);
  const psst = q('[data-press-psst]', document);
  const scale = q('[data-press-scale]');
  const markTpl = q<HTMLTemplateElement>('[data-press-marks]').content;
  const goneClass = markTpl.querySelector('del')!.className, addedClass = markTpl.querySelector('ins')!.className;
  /** A version marked as Iris marks it, against the paragraph as written. */
  const marked = (from: string, to: string) => {
    const f = document.createDocumentFragment();
    diff(from, to).forEach((seg, i) => {
      const space = i > 0 && !/^[^\w]/.test(seg.text) ? ' ' : '';
      if (space) f.append(space);
      if (seg.kind === 'same') return f.append(seg.text);
      const el = document.createElement(seg.kind === 'gone' ? 'del' : 'ins');
      el.className = seg.kind === 'gone' ? goneClass : addedClass;
      el.textContent = seg.text;
      f.append(el);
    });
    return f;
  };
  // The app's PanelLayout: the paper 10px off the text, never nearer the screen's edge than 8px,
  // and room on its left for the flower (its reach, and 10px), which stands beside it.
  const GAP = 10, EDGE = 8, ROOM = F.right + 10, LOWEST = EDGE + F.left + ROOM;
  /** Where the text column leaves no room for the flower beside the paper (a phone), Iris keeps
   *  inside the column instead, so nothing runs past the text's edges: the paper exactly as wide
   *  as the paragraph, and the flower on the paragraph's top left, the paper unrolling out of
   *  its bloom above it (below the paragraph, when there's no room above). */
  const narrow = (r: DOMRect) => r.left < LOWEST;
  /** Its scale: the panel's own (0.76), or less to fit its room: beside the flower, or on a
   *  phone the paragraph's width. Narrow, without the key hints (a phone has no keys), so it's
   *  laid out narrower and stays readable. */
  const fit = (r: DOMRect) => {
    const compact = innerWidth < 600, layout = compact ? 440 : 720;
    const room = narrow(r) ? Math.min(r.right, innerWidth - EDGE) - r.left : innerWidth - EDGE - LOWEST;
    press.toggleAttribute('data-compact', compact);
    scale.style.width = `${layout}px`;
    // On a phone, exactly the paragraph's width, so its edges are the text's.
    scale.style.zoom = String(narrow(r) && compact ? room / layout : Math.min(0.76, room / layout));
  };

  // Replace would type into the browser, so the tape names it, with its icon, as the app does.
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? null : /Chrome\//.test(ua) ? ['chrome', 'Chrome'] : /Safari\//.test(ua) ? ['safari', 'Safari'] : null;
  if (browser) {
    icon.src = `/app/${browser[0]}.png`;
    icon.hidden = false;
    where.textContent = browser[1];
    where.parentElement!.style.marginLeft = '14px';
  }

  let target: { el: HTMLElement; key: string } | null = null;
  let current = 0;
  let opener: HTMLElement | null = null;
  let pressed = false;
  /** Where Iris is: nothing on the page, the bud growing and opening, the panel open, or going
   *  (Done after Replace, or closed: folding back into the flower, which sinks). */
  let phase: 'idle' | 'opening' | 'open' | 'done' | 'shut' = 'idle';
  let timers: number[] = [];
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  const beats = (at: string) => (iris.dataset.at = at);
  const undo: { el: HTMLElement; html: string }[] = [];

  // Every ⌃ ⌥ G (or Ctrl Alt G on Windows) on screen goes down with your fingers.
  const capRows = $$<HTMLElement>('[role="img"][aria-label="control option G"], [role="img"][aria-label="Ctrl Alt G"]');
  const pressKeys = () => {
    if (still) return;
    for (const row of capRows) {
      const r = row.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
      $$<HTMLElement>('kbd', row).forEach((cap, i) =>
        cap.animate([{ translate: '0 0', scale: '1' }, { translate: '-1px 2px', scale: '0.96' }, { translate: '0 0', scale: '1' }], { duration: 360, delay: i * 70, easing: 'cubic-bezier(.3,.7,.4,1)' }),
      );
    }
  };

  /** The paragraph that has tones, nearest the middle of the screen. */
  const nearest = () => {
    let best: { el: HTMLElement; key: string } | null = null, d = Infinity;
    for (const el of $$<HTMLElement>('[data-tones]')) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < 40 || r.top > innerHeight - 40) continue;
      const dd = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (dd < d) (d = dd), (best = { el, key: el.dataset.tones! });
    }
    return best;
  };
  let pointer: [number, number] | null = null;
  addEventListener('pointermove', (e) => (pointer = [e.clientX, e.clientY]), { passive: true });

  const original = (el: HTMLElement) => el.textContent!.trim().replace(/\s+/g, ' ');
  const choose = (i: number) => {
    if (!target) return;
    current = i;
    tabEls.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
      t.querySelector<HTMLElement>('[data-plain]')!.hidden = k === i;
      t.querySelector<HTMLElement>('[data-chosen]')!.hidden = k !== i;
    });
    const fix = i === 0;
    // The version on screen goes as the new one comes, as in section 03's panel (PANEL_MOTION).
    const moving = !still && phase === 'open' && text.childNodes.length > 0;
    if (moving) {
      const g = overlay(text);
      g.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${PANEL_MOTION.out.lift}px` }], { duration: PANEL_MOTION.out.ms, easing: 'ease-in', fill: 'forwards' }).finished.then(() => g.remove());
    }
    text.replaceChildren(fix ? original(target.el) : marked(original(target.el), data.pageTones[target.key][names[i]]));
    if (moving) {
      text.animate([{ opacity: 0, translate: `0 ${PANEL_MOTION.in.from}px` }, { opacity: 1, translate: '0 0' }], { duration: PANEL_MOTION.in.ms, delay: PANEL_MOTION.in.delay, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
      swipeOn(text, PANEL_MOTION.in.delay + 70);
    }
    // The footer as the app's (PanelFooter): "looks good", the app and Done for Fix, which
    // found nothing; else the keys, the app and Replace.
    good.hidden = !fix;
    keys.hidden = fix;
    replaceWrap.toggleAttribute('data-fix-clean', fix);
  };

  /** The panel and the flower laid out by the paragraph as the app's PanelLayout does it: the
   *  paper above the text (below when there's no room), its left edge in line with the text's
   *  but far enough in for the flower; the flower to its left, its foot on the text's top edge
   *  (below: its bloom level with the paper's top); the paper unrolls from the bloom's head.
   *  On a phone (narrow), all of it inside the text column, the flower under the paper. */
  const layout = (r: DOMRect) => {
    const w = press.offsetWidth, h = press.offsetHeight;
    let x: number, y: number, foot: number[];
    if (narrow(r)) {
      const tall = F.height + GAP; // the flower standing between the text and the paper
      const above = r.top - 2 - tall - h >= EDGE ? true : r.bottom + GAP + tall + h <= innerHeight - EDGE ? false : r.top >= innerHeight - r.bottom;
      x = r.left;
      y = above ? r.top - 2 - tall - h : r.bottom + GAP + tall;
      foot = [r.left + F.left, above ? r.top - 2 : y - 2];
    } else {
      const above = r.top - GAP - h >= EDGE ? true : r.bottom + GAP + h <= innerHeight - EDGE ? false : r.top >= innerHeight - r.bottom;
      x = Math.max(EDGE, Math.min(Math.max(r.left, LOWEST), innerWidth - EDGE - w));
      y = Math.max(EDGE, Math.min(above ? r.top - GAP - h : r.bottom + GAP, innerHeight - EDGE - h));
      foot = [x - ROOM, above ? y + h + GAP - 2 : y + F.height];
    }
    press.style.left = `${x + scrollX}px`;
    press.style.top = `${y + scrollY}px`;
    press.style.transformOrigin = `${Math.round(foot[0] - x)}px ${Math.round(foot[1] - F.headroom - y)}px`;
    flowerAt.style.left = `${foot[0] + scrollX}px`;
    flowerAt.style.top = `${foot[1] + scrollY}px`;
  };
  /** Back to nothing on the page at once. */
  const reset = () => {
    timers.forEach(clearTimeout);
    timers = [];
    beats('');
    press.hidden = true;
    phase = 'idle';
  };
  const open = (t: { el: HTMLElement; key: string }) => {
    reset();
    target = t;
    opener = document.activeElement as HTMLElement | null;
    press.hidden = false;
    fit(t.el.getBoundingClientRect());
    // Room for the longest version of this paragraph, so changing tone never moves anything.
    body.style.minHeight = '';
    let room = 0;
    for (const words of data.tones.map((n) => data.pageTones[t.key][n])) {
      text.replaceChildren(marked(original(t.el), words));
      room = Math.max(room, text.offsetHeight);
    }
    text.textContent = original(t.el);
    room = Math.max(room, text.offsetHeight);
    body.style.minHeight = `${Math.ceil(room)}px`;
    text.replaceChildren();
    choose(0);
    layout(t.el.getBoundingClientRect());
    const shown = () => {
      phase = 'open';
      // The panel takes focus, not a tab: Tab, Return and Esc are its keys, as in the app.
      press.focus({ preventScroll: true });
      irisSaid('Iris: looks good, nothing to fix. Tab for tones, Return to replace, Escape to close.');
    };
    phase = 'opening';
    if (still) return beats('bud bloom panel'), shown();
    // As the app plays it (PanelMotion): the bud grows and stands a moment, opens, and the
    // paper unrolls out of the bloom a beat after.
    requestAnimationFrame(() => beats('bud'));
    later(500, () => beats('bud bloom'));
    later(750, () => (beats('bud bloom panel'), shown()));
  };
  /** Closed without replacing (Esc, Done, a click away): the paper folds back down into the
   *  flower, which folds and sinks. Nothing is pasted. */
  const dismiss = () => {
    if (phase !== 'opening' && phase !== 'open') return;
    target = null;
    if (phase === 'open') opener?.focus?.({ preventScroll: true });
    timers.forEach(clearTimeout);
    timers = [];
    if (still) return reset();
    phase = 'shut';
    beats('bud bloom shut');
    later(200, () => (press.hidden = true));
    later(F.shutMs + 60, reset);
  };
  /** Replace: the tone goes on the page and Iris plays the app's Done (Done.tsx): the panel goes
   *  at once, the flower's front fall lands on the paragraph's edge as a stamp with a tick,
   *  Iris says "replaced" by it, and the flower folds and sinks. */
  const replace = () => {
    if (phase !== 'open' || !target) return;
    if (current === 0) return dismiss(); // Done: Fix found nothing, so nothing is pasted
    undo.push({ el: target.el, html: target.el.innerHTML });
    target.el.textContent = data.pageTones[target.key][names[current]];
    const box = target.el.getBoundingClientRect();
    target = null;
    opener?.focus?.({ preventScroll: true });
    phase = 'done';
    irisSays(SAYS.replaced, { box }, still ? 0 : F.note.at);
    if (still) return reset();
    beats('bud bloom done');
    later(F.panelMs + 20, () => (press.hidden = true));
    later(Math.max(F.sinkMs, F.lands + F.stampMs) + 60, reset);
  };
  const go = (shift: boolean) => {
    pressed = true;
    psst.hidden = true;
    pressKeys();
    const t = nearest();
    // Quick Fix: Iris checks the paragraph and, finding nothing, says so by it (the app's).
    if (shift) {
      if (!t) return irisSays(SAYS.nothingToRead, { point: pointer ?? undefined });
      const box = t.el.getBoundingClientRect();
      irisSays(SAYS.checking, { box }, 0, Infinity);
      return void window.setTimeout(() => irisSays(SAYS.looksGood, { box: t.el.getBoundingClientRect() }), still ? 0 : 700);
    }
    // At the foot, the keys play its reveal again.
    if (replayFoot?.()) return;
    if (phase === 'opening' || phase === 'open') return; // Iris is already here
    if (!t) return irisSays(SAYS.nothingToRead, { point: pointer ?? undefined });
    open(t);
  };
  const step = (dir: number) => choose((current + dir + names.length) % names.length);

  tabEls.forEach((t, i) => t.addEventListener('click', () => phase === 'open' && choose(i)));
  q('[data-press-next]').addEventListener('click', (e) => {
    tapKeys(e.currentTarget as Element);
    if (phase === 'open') step(1);
  });
  q('[data-press-replace]').addEventListener('click', (e) => {
    e.preventDefault();
    replace();
  });
  addEventListener('pointerdown', (e) => {
    if ((phase === 'open' || phase === 'opening') && !press.contains(e.target as Node)) dismiss();
  });
  // No keyboard (a phone): the keys on the page are the shortcut.
  for (const row of capRows) {
    row.style.cursor = 'pointer';
    row.addEventListener('click', () => go(false));
  }

  const onWindows = document.documentElement.dataset.os === 'windows';
  // Tap left Control twice (⌃ ×2 on Mac, Ctrl ×2 on Windows) triggers Quick Fix on the page,
  // matching Iris's default Quick Fix gesture (intervening keys or holds > 300ms cancel it).
  let ctrlDownAt = 0;
  let ctrlTapAt = 0;
  let ctrlClean = false;
  addEventListener('keyup', (e) => {
    if (e.code !== 'ControlLeft') return;
    if (!ctrlClean || !ctrlDownAt) {
      ctrlDownAt = 0;
      return;
    }
    const now = performance.now();
    const held = now - ctrlDownAt;
    ctrlDownAt = 0;
    ctrlClean = false;
    if (held > 300) {
      ctrlTapAt = 0;
      return;
    }
    if (ctrlTapAt && now - ctrlTapAt <= 400) {
      ctrlTapAt = 0;
      const field = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
      if (!field) go(true);
    } else {
      ctrlTapAt = now;
    }
  });
  addEventListener('keydown', (e) => {
    const field = (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
    if (e.code === 'ControlLeft' && !e.repeat && !e.altKey && !e.shiftKey && !e.metaKey) {
      ctrlDownAt = performance.now();
      ctrlClean = true;
    } else if (e.code !== 'ControlLeft') {
      ctrlClean = false;
      ctrlTapAt = 0;
    }
    // ⌃⌥G on a Mac, Ctrl+Alt+G on Windows (the same shortcut as Iris on both).
    const shortcut = e.code === 'KeyG' && e.ctrlKey && e.altKey && !e.metaKey;
    if (shortcut) {
      if (field) return; // someone's text box: leave it to them (and to Iris, if it's there)
      e.preventDefault();
      go(e.shiftKey);
      return;
    }
    if (phase === 'opening' || phase === 'open') {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismiss();
      } else if (e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (phase === 'open') step(e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        replace();
      }
      return;
    }
    // ⌘Z (Ctrl+Z on Windows) in "your app" (the page) takes the paste back, as your app's own Undo does: Iris says nothing.
    if ((onWindows ? e.ctrlKey && !e.metaKey : e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !field && undo.length) {
      e.preventDefault();
      const u = undo.pop()!;
      u.el.innerHTML = u.html;
    }
  });

  // Once, a nudge on desktop: after the cover, a slip says the keys work here too. Tap to dismiss.
  const touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  psst.addEventListener('click', () => (psst.hidden = true));
  let seen = false;
  try { seen = sessionStorage.getItem('iris-psst') === '1'; } catch {}
  const cover = document.querySelector('header');
  if (!touch && !seen && cover) {
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting || pressed) return;
      io.disconnect();
      try { sessionStorage.setItem('iris-psst', '1'); } catch {}
      psst.hidden = false;
      if (!still) psst.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: SPRING });
      setTimeout(() => (psst.hidden = true), 9000);
    }).observe(cover);
  }
}

// ── Questions fold smoothly (Page.tsx, Questions) ─────────────────────────────────────
/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD
 *
 *     0ms   a question is tapped: the open one folds (its answer fades, its
 *           slip settles back onto the plate) while the tapped one unfolds
 *           (it lifts off as a paper slip, its chevron turns); tapped again,
 *           it folds
 *    60ms   the pink marker swipes in under the tapped question
 *   380ms   both heights settled; the one folded is closed
 *
 * One is open at a time. Both run together on one curve, so the page below
 * barely moves. The script never scrolls the page: the reader's scrolling is
 * theirs alone. Under Reduce Motion the answers simply swap. Without the
 * script, <details name> still keeps one open at a time.
 * ───────────────────────────────────────────────────────── */
const FOLD = { ms: 380, ease: 'cubic-bezier(0.32, 0.72, 0, 1)' };
// A breeze sways the sheet's branches as it comes on screen, and again each time it comes
// back (global.css, "The branches"): taking data-sway off while it's away resets the breeze.
const swayField = document.querySelector<HTMLElement>('[data-sway-field]');
if (swayField && !still) {
  new IntersectionObserver(([e]) => swayField.toggleAttribute('data-sway', e.isIntersecting), { threshold: 0.15 }).observe(swayField);
}
const questions = $$<HTMLDetailsElement>('[data-question]');
/** Unfolds or folds one answer, from wherever its height is now. */
const fold = (d: HTMLDetailsElement, open: boolean) => {
  const body = d.querySelector<HTMLElement>('[data-question-body]')!;
  const closing = d.hasAttribute('data-closing');
  const from = body.getBoundingClientRect().height;
  body.getAnimations().forEach((a) => a.cancel());
  if (open) {
    d.removeAttribute('data-closing');
    d.open = true;
    // From wherever it was, if it was still folding away.
    body.animate([{ height: `${closing ? from : 0}px` }, { height: `${body.scrollHeight}px` }], { duration: FOLD.ms, easing: FOLD.ease });
  } else {
    d.setAttribute('data-closing', '');
    const a = body.animate([{ height: `${from}px` }, { height: '0px' }], { duration: FOLD.ms, easing: FOLD.ease, fill: 'forwards' });
    a.onfinish = () => {
      d.open = false;
      d.removeAttribute('data-closing');
      a.cancel();
    };
  }
};
// Under Reduce Motion the browser's own <details name> opens one and closes the other at once.
if (!still) {
  // We keep one open ourselves, so the one closing can fold instead of vanishing.
  questions.forEach((d) => d.removeAttribute('name'));
  for (const d of questions) {
    d.querySelector('summary')!.addEventListener('click', (e) => {
      e.preventDefault();
      const opening = !d.open || d.hasAttribute('data-closing');
      if (opening) for (const o of questions) if (o !== d && o.open && !o.hasAttribute('data-closing')) fold(o, false);
      fold(d, opening);
    });
  }
}

// ── Send to my computer (parts.tsx, GetIris) ───────────────────────────────────────────────
// On a phone or tablet the button hands this page to the share sheet, so it can go to a Mac
// computer by AirDrop, Messages or Mail. Called straight from the tap, as the share sheet needs. If
// the person closes the sheet, nothing more happens; if there's no share sheet, or it can't
// open, the link's own email to yourself does.
for (const send of document.querySelectorAll<HTMLAnchorElement>('[data-send-to-mac]')) {
  send.addEventListener('click', (e) => {
    if (!navigator.share) return;
    e.preventDefault();
    navigator
      .share({ title: 'Iris', text: 'Iris fixes your grammar and changes your tone, on your Mac or Windows PC.', url: location.origin + location.pathname })
      .catch((err: DOMException) => {
        if (err.name !== 'AbortError') location.href = send.href;
      });
  });
}

// ── Mobile sticky jump bar (Page.tsx, MobileJumpBar) ──────────────────────────────────
// Hidden above 760px. Slides in once the cover leaves view and highlights the section currently
// on screen with Iris's pink marker swipe.
{
  const bar = document.querySelector<HTMLElement>('[data-jump-bar]');
  const cover = document.querySelector('header');
  if (bar && cover) {
    const btns = $$<HTMLButtonElement>('[data-jump-active]', bar);
    const ids = btns.map((b) => b.dataset.jump!);
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    let shown = false, activeId = ids[0] ?? '';

    const setActive = (id: string) => {
      if (id === activeId) return;
      activeId = id;
      btns.forEach((b) => {
        const on = b.dataset.jump === id;
        b.dataset.jumpActive = String(on);
        if (on) b.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
      });
    };

    new IntersectionObserver(([e]) => {
      shown = !e.isIntersecting;
      bar.dataset.shown = String(shown);
      if (shown) spy();
    }, { threshold: 0.05 }).observe(cover);

    const mobile = matchMedia('(max-width: 760px)');
    let spyQueued = false;
    const spy = () => {
      spyQueued = false;
      if (!shown || !mobile.matches || !sections.length) return;
      const pivot = innerHeight * 0.34;
      let pick = sections[0].id;
      for (const sec of sections) if (sec.getBoundingClientRect().top <= pivot) pick = sec.id;
      setActive(pick);
    };
    addEventListener('scroll', () => {
      if (mobile.matches && shown && !spyQueued) (spyQueued = true), requestAnimationFrame(spy);
    }, { passive: true });

    for (const btn of $$<HTMLButtonElement>('[data-jump]', bar)) {
      btn.addEventListener('click', () => {
        const id = btn.dataset.jump!;
        if (id === 'top') return window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
        const el = document.getElementById(id);
        if (!el) return;
        setActive(id);
        el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      });
    }
  }
}

// ── Mobile swipeable collage rails (Page.tsx, Fix & Install) ──────────────────────────
// Native CSS scroll-snap handles swiping on phones; this keeps the folio (01 / 04), pink pip
// scrubber, and hand-drawn prev/next arrows in sync with the scroll position.
for (const rail of $$<HTMLElement>('[data-rail]')) {
  const track = rail.querySelector<HTMLElement>('[data-rail-track]');
  const slides = $$<HTMLElement>('[data-rail-slide]', rail);
  const folio = rail.querySelector<HTMLElement>('[data-rail-folio]');
  const pips = $$<HTMLButtonElement>('[data-rail-pip]', rail);
  const prev = rail.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = rail.querySelector<HTMLButtonElement>('[data-rail-next]');
  if (!track || !slides.length) continue;

  let current = 0;
  const sync = (i: number) => {
    current = Math.max(0, Math.min(slides.length - 1, i));
    if (folio) folio.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    pips.forEach((p, k) => (p.dataset.active = String(k === current)));
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === slides.length - 1;
  };
  const goTo = (i: number) => {
    const idx = Math.max(0, Math.min(slides.length - 1, i));
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 20;
    track.scrollTo({ left: Math.max(0, slides[idx].offsetLeft - pad), behavior: still ? 'auto' : 'smooth' });
    sync(idx);
  };

  let raf = 0;
  track.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 20;
      const x = track.scrollLeft + pad;
      let best = 0, dist = Infinity;
      slides.forEach((sl, i) => {
        const d = Math.abs(sl.offsetLeft - x);
        if (d < dist) (dist = d), (best = i);
      });
      if (best !== current) sync(best);
    });
  }, { passive: true });

  pips.forEach((p, i) => p.addEventListener('click', () => goTo(i)));
  prev?.addEventListener('click', () => goTo(current - 1));
  next?.addEventListener('click', () => goTo(current + 1));
}

// ── Floating riso scrollbar (global.css) ──────────────────────────────────────────────
// Replaces the OS scrollbar on desktop (>760px, fine pointer) with a minimal riso-ink pill
// floating over the right edge. Native scrolling stays untouched; the pill tracks scrollY via
// transform, wakes on scroll or hover, fades when idle, and supports 1:1 drag and track clicks.
{
  const desktop = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
  const bar = document.createElement('div');
  bar.setAttribute('data-scrollbar', '');
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.setAttribute('data-scrollbar-thumb', '');
  bar.append(thumb);

  let mounted = false, raf = 0, idleTimer = 0, isIdle = true, isHidden = false;
  let dragging = false, hovering = false, dragStartY = 0, dragStartScroll = 0;
  let trackH = 0, thumbH = 0, maxScroll = 0, maxTravel = 0, lastY = -1;

  const move = () => {
    raf = 0;
    if (isHidden || !maxScroll) return;
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    const y = Math.round(ratio * maxTravel);
    if (y !== lastY) {
      lastY = y;
      thumb.style.translate = `0 ${y}px`;
    }
  };

  // Layout metrics only change on resize / document height changes, never during normal scrolling.
  const measure = () => {
    if (!desktop.matches || !mounted) return;
    const docH = document.documentElement.scrollHeight;
    maxScroll = Math.max(0, docH - innerHeight);
    const hide = maxScroll < 2;
    if (hide !== isHidden) {
      isHidden = hide;
      bar.toggleAttribute('data-hidden', hide);
    }
    if (hide) return;
    trackH = bar.clientHeight;
    const nextThumbH = Math.max(44, Math.min(trackH, Math.round((innerHeight / docH) * trackH)));
    if (nextThumbH !== thumbH) {
      thumbH = nextThumbH;
      thumb.style.height = `${thumbH}px`;
    }
    maxTravel = Math.max(1, trackH - thumbH);
    lastY = -1;
    move();
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(move);
  };

  const wake = (ms = 1100) => {
    if (isIdle) {
      isIdle = false;
      bar.dataset.idle = 'false';
    }
    clearTimeout(idleTimer);
    if (!dragging && !hovering) idleTimer = window.setTimeout(() => ((isIdle = true), (bar.dataset.idle = 'true')), ms);
  };

  const syncMode = () => {
    if (desktop.matches) {
      if (!mounted) {
        document.body.append(bar);
        mounted = true;
      }
      document.documentElement.setAttribute('data-custom-scroll', '');
      measure();
      if (still || scrollY > 0) wake(1400);
    } else {
      document.documentElement.removeAttribute('data-custom-scroll');
      clearTimeout(idleTimer);
    }
  };

  addEventListener('scroll', () => {
    if (!desktop.matches) return;
    schedule();
    wake();
  }, { passive: true });
  addEventListener('resize', measure, { passive: true });
  new ResizeObserver(measure).observe(document.documentElement);
  desktop.addEventListener('change', syncMode);

  bar.addEventListener('pointerenter', () => {
    hovering = true;
    wake();
    schedule();
  });
  bar.addEventListener('pointerleave', () => {
    hovering = false;
    if (!dragging) wake(800);
    schedule();
  });

  thumb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    dragStartY = e.clientY;
    dragStartScroll = scrollY;
    bar.setAttribute('data-dragging', '');
    document.body.setAttribute('data-scrolling', '');
    thumb.setPointerCapture(e.pointerId);
    wake();
    schedule();
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!dragging || !maxTravel) return;
    const next = dragStartScroll + ((e.clientY - dragStartY) / maxTravel) * maxScroll;
    window.scrollTo({ top: Math.min(maxScroll, Math.max(0, next)), behavior: 'instant' });
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    bar.removeAttribute('data-dragging');
    document.body.removeAttribute('data-scrolling');
    wake(900);
    schedule();
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);
  thumb.addEventListener('lostpointercapture', endDrag);

  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target === thumb || !maxTravel) return;
    const rect = bar.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumbH / 2;
    const ratio = Math.min(1, Math.max(0, clickY / maxTravel));
    window.scrollTo({ top: ratio * maxScroll, behavior: still ? 'instant' : 'smooth' });
    wake();
  });

  syncMode();
}

// ── Cookieless interactive demo engagement tracking (active only when PostHog is loaded) ───
{
  const seen = new Set<string>();
  const track = (feature: string, event = 'demo_engaged') => {
    if (seen.has(feature)) return;
    seen.add(feature);
    (window as { posthog?: { capture?: (e: string, p?: Record<string, unknown>) => void } }).posthog?.capture?.(event, { feature, path: location.pathname });
  };
  document.addEventListener(
    'click',
    (e) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      if (t.closest('#tones [role="tab"], #tones [data-replace]')) track('tone_panel');
      else if (t.closest('[data-chapter]')) track('desk_chapter');
      else if (t.closest('#yours [role="tab"]')) track('settings_tab');
      // Reading an answer isn't trying the demo, so it's an event of its own.
      else if (t.closest('#questions summary')) track('faq', 'faq_open');
    },
    { passive: true },
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.ctrlKey && e.altKey && e.code === 'KeyG') track('ctrl_opt_g');
    },
    { passive: true },
  );
}
