// Uses the built page like a person would, in headless Chromium, and fails loudly when
// something they'd touch doesn't work.
//   node scripts/check.mjs [url]
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const url = process.argv[2] ?? 'http://127.0.0.1:8788/';
// On a Mac, the newest headless shell Playwright keeps; anywhere else (CI) the one
// `playwright-core install --only-shell chromium` put where Playwright looks by itself.
const cache = path.join(homedir(), 'Library/Caches/ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell')).sort().pop() : undefined;
const executablePath = shell ? path.join(cache, shell, 'chrome-headless-shell-mac-arm64/chrome-headless-shell') : undefined;
const browser = await chromium.launch({ executablePath });
let failed = 0;
const ok = (cond, what) => {
  console.log(`${cond ? '✓' : '✗'} ${what}`);
  if (!cond) failed++;
};

for (const reduce of [false, true]) {
  console.log(reduce ? '\n— with Reduce Motion' : '— as usual');
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url, { waitUntil: 'networkidle' });

  // The tones.
  const shown = () => page.locator('[data-tone]:not([hidden])').innerText();
  const fix = await shown();
  ok(fix.includes('I have') && fix.includes('needs'), 'the panel opens on Fix with the fixes marked');
  await page.getByRole('tab', { name: 'Professional' }).click();
  ok((await shown()).includes('reviewed'), 'clicking Professional shows the professional version');
  ok((await page.getByRole('tab', { name: 'Professional' }).getAttribute('aria-selected')) === 'true', 'Professional reads as the chosen tab');
  await page.keyboard.press('ArrowRight');
  ok((await page.getByRole('tab', { name: 'Friendly' }).getAttribute('aria-selected')) === 'true', '→ moves to Friendly');
  ok(await page.getByRole('tab', { name: 'Friendly' }).evaluate((el) => el === document.activeElement), 'and focus follows it');
  await page.getByRole('button', { name: 'Next tone' }).click();
  ok((await shown()).startsWith('PR looks fine') || (await shown()).includes('One change'), 'the ⇥ key in the footer moves to Shorter');
  const replaceBox = await page.locator('[data-replace]').boundingBox();
  await page.locator('[data-replace]').click();
  await page.waitForTimeout(500);
  ok((await page.locator('[data-replace] [data-label-done]').evaluate((el) => getComputedStyle(el).opacity)) === '1', 'Replace turns over to "Replaced"');
  const pressedBox = await page.locator('[data-replace]').boundingBox();
  ok(Math.abs(pressedBox.width - replaceBox.width) < 1 && Math.abs(pressedBox.x - replaceBox.x) < 1, 'without changing size or moving anything');
  await page.waitForTimeout(2300);
  ok((await page.locator('[data-replace]').getAttribute('data-done')) === null && (await page.locator('[data-replace] [data-label-now]').evaluate((el) => getComputedStyle(el).opacity)) === '1', 'and turns back to Replace after a moment');
  // Left alone, the panel cycles only without Reduce Motion, and stops once touched.
  const before = await shown();
  await page.waitForTimeout(3600);
  ok((await shown()) === before, 'a panel someone touched stays on their tone');

  // The shelf of versions is off for now (Page.tsx keeps WhatsNew); put these back with it.
  // const books = page.locator('[data-issue]');
  // const n = await books.count();
  // ok(n >= 2, `the shelf has ${n} versions`);
  // const oldest = books.first();
  // await oldest.click();
  // const no = await oldest.getAttribute('data-issue');
  // ok(await page.locator(`[data-facts="${no}"]`).isVisible(), 'clicking an older issue shows its changes');
  // ok((await page.locator('[data-facts]:not([hidden])').count()) === 1, 'one issue at a time');

  // Questions, where What's new was, and nothing links to What's new any more.
  const questions = await page.locator('#questions [data-question]').count();
  ok(questions >= 6, `Questions answers ${questions} questions`);
  const openOnes = () => page.locator('#questions [data-question][open]');
  ok((await openOnes().count()) === 1 && (await page.locator('#questions [data-question]').first().getAttribute('open')) !== null, 'the first question starts open, and only it');
  const second = page.locator('#questions [data-question] > summary').nth(1);
  await second.scrollIntoViewIfNeeded();
  // Opening a question never moves the page: nothing above it changes, and nothing scrolls.
  const qBefore = await second.evaluate((s) => ({ y: scrollY, top: s.getBoundingClientRect().top }));
  await second.click();
  await page.waitForTimeout(700); // the answer unfolds (client.ts, FOLD)
  const qAfter = await second.evaluate((s) => ({ y: scrollY, top: s.getBoundingClientRect().top }));
  ok(qAfter.y === qBefore.y, `opening a question never scrolls the page (scrolled ${Math.round(qAfter.y - qBefore.y)}px)`);
  ok((await openOnes().count()) === 1 && (await page.locator('#questions [data-question]').nth(1).getAttribute('open')) !== null, 'opening another question folds the first: one open at a time');
  ok(await page.locator('#questions [data-question]').nth(1).locator('[data-question-answer]').isVisible(), 'and shows Iris’s answer');
  const lifted = await page.locator('#questions [data-question]').nth(1).evaluate((d) => getComputedStyle(d).boxShadow !== 'none');
  ok(lifted, 'the open question lifts off the plate as a paper slip');
  await second.click();
  await page.waitForTimeout(700);
  ok((await openOnes().count()) === 0, 'tapped again, it folds');
  await page.locator('#questions [data-question] > summary').first().click();
  await page.waitForTimeout(700);
  // The plate ends the page: no paper margin between its green and the foot.
  const gap = await page.evaluate(() => document.querySelector('[data-sheet]').getBoundingClientRect().bottom - document.querySelector('#questions').getBoundingClientRect().bottom);
  ok(Math.abs(gap) < 1, `the green runs straight into the foot (${Math.round(gap)}px between)`);
  // The sheet's branches: painted, never in the way, swaying only while on screen.
  const branches = page.locator('#questions [data-branch]');
  ok((await branches.count()) >= 4, `the Questions plate has ${await branches.count()} branches`);
  const depths = await page.locator('#questions [data-branch-depth]').evaluateAll((bs) => [...new Set(bs.map((b) => b.dataset.branchDepth))].sort().join(' '));
  ok(depths === 'far mid near', `they're seen through a lens, far, sharp and near (${depths})`);
  ok(await page.locator('#questions [data-depth="near"]').evaluate((l) => getComputedStyle(l).pointerEvents === 'none' && l.getAttribute('aria-hidden') === 'true'), 'the near ones, in front of the words, never take a tap');
  ok(await branches.first().evaluate((b) => getComputedStyle(b.parentElement).pointerEvents === 'none' && b.parentElement.getAttribute('aria-hidden') === 'true'), 'the branches never take a tap, and screen readers skip them');
  const breeze = await page.locator('#questions').evaluate((q) => {
    const all = [...q.querySelectorAll('[data-branch]')].flatMap((b) => b.getAnimations());
    return { on: q.hasAttribute('data-sway') && all.length > 0, longest: Math.max(0, ...all.map((a) => a.effect.getComputedTiming().endTime)) };
  });
  ok(reduce ? !breeze.on : breeze.on, reduce ? 'under Reduce Motion the branches are still' : 'a breeze sways the branches as the sheet comes on screen');
  if (!reduce) ok(breeze.longest > 0 && breeze.longest <= 5000, `and every branch has settled within 5s (${Math.round(breeze.longest)}ms), WCAG 2.2.2`);
  ok(!(await page.locator('a[href="#new"]').count()), 'nothing links to the hidden What’s new');
  ok((await page.locator('a[href="#questions"]').count()) === 2, 'the cover and the foot link to Questions');
  // Every Download Iris says which computers, each with its drawn computer.
  ok((await page.locator('img[src^="/app/mac.png"]').count()) >= 3 && (await page.locator('img[src^="/app/windows.png"]').count()) >= 3, 'the Mac and Windows are drawn beside their names');

  // How it works: the desk (Desk.tsx) plays its apps in turn while it's on screen.
  const desk = page.locator('[data-desk]');
  const toggle = page.locator('[data-moment-toggle]');
  const deskState = () => desk.evaluate((d) => `${d.querySelector('[data-desk-name][data-on="true"]')?.textContent}|${d.dataset.at}`);
  await page.locator('#moment figure').scrollIntoViewIfNeeded();
  const deskBefore = await deskState();
  await page.waitForTimeout(2200);
  const moved = (await deskState()) !== deskBefore;
  ok(reduce ? !moved : moved, reduce ? 'the desk holds still under Reduce Motion' : 'the desk plays once it is on screen');
  ok((await toggle.innerText()).toLowerCase() === (reduce ? 'play' : 'pause'), `its button offers to ${reduce ? 'play' : 'pause'} it`);
  if (reduce) ok((await deskState()).includes('s3'), 'and holds Iris’s panel open');
  if (!reduce) {
    await toggle.click();
    const held = await deskState();
    await page.waitForTimeout(1500);
    ok((await deskState()) === held, 'Pause stops it');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    await page.locator('#moment figure').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    ok((await deskState()) === held, 'and scrolling back never starts it again');
    await toggle.click();
  }
  // The steps beside it are its chapters: picking one jumps the turn there and lights it up.
  await page.getByRole('button', { name: /Show step 2/ }).click();
  await page.waitForTimeout(900);
  const panelShown = await page.locator('[data-desk-app][data-on="true"] [data-desk-panel]').evaluate((el) => getComputedStyle(el).opacity === '1');
  ok((await page.locator('[data-chapter="1"]').getAttribute('data-active')) === 'true' && panelShown, 'picking "Read" shows Iris’s panel open in the app');
  await page.getByRole('button', { name: /Show step 3/ }).click();
  await page.waitForTimeout(150);
  ok((await page.locator('[data-chapter="2"]').getAttribute('data-active')) === 'true' && (await desk.getAttribute('data-at')).includes('s4'), 'picking "Replace" jumps to it');
  if (!reduce) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const away = await deskState();
    await page.waitForTimeout(1500);
    ok((await deskState()) === away, 'and it holds when scrolled away');
  }

  // The cover's garden: plays on screen, holds still scrolled away, never moves under Reduce
  // Motion; there's one cover and no switch.
  ok(!(await page.locator('[data-hero-pick]').count()), 'there is one cover, with no switch');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const gardenState = () =>
    page.locator('[data-garden]').evaluate((g) => {
      const all = g.getAnimations({ subtree: true });
      return { running: all.filter((a) => a.playState === 'running' && !(a instanceof CSSTransition)).length, paused: all.filter((a) => a.playState === 'paused').length };
    });
  ok(await page.locator('[data-garden]').isVisible(), 'the cover shows its garden');
  ok((await page.locator('[data-garden] [data-panel], [data-garden] [role="tablist"]').count()) > 0, 'with Iris\'s panel in it');
  const onScreen = await gardenState();
  if (reduce) {
    ok(onScreen.running === 0, 'under Reduce Motion nothing in the garden moves');
  } else {
    ok(onScreen.running > 20, `the garden plays (${onScreen.running} parts moving)`);
    await page.evaluate(() => window.scrollTo(0, 2400));
    await page.waitForTimeout(400);
    const away = await gardenState();
    ok(away.running === 0 && away.paused > 0, 'and holds still when scrolled away');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const back = await gardenState();
    ok(back.running > 20, 'and carries on when it comes back');
  }
  // The air round the cover (Atmosphere.tsx): About's clouds, beams, dust, petals, lens leaves
  // and close butterfly; it runs with the garden and the pause button stops all of it.
  const airState = () =>
    page.locator('header').evaluate((h) => {
      const all = [...h.querySelectorAll('[data-air="live"], [data-garden]')].flatMap((e) => e.getAnimations({ subtree: true }));
      return { running: all.filter((a) => a.playState === 'running' && !(a instanceof CSSTransition)).length };
    });
  const air = await page.locator('header').evaluate((h) => ({
    clouds: [...h.querySelectorAll('[data-cover-cloud], [data-sun-cloud]')].filter((c) => c.getBoundingClientRect().width > 0).length,
    beams: h.querySelectorAll('[data-garden] [data-beam]').length,
    dust: h.querySelectorAll('[data-dust]').length,
    petals: h.querySelectorAll('[data-petal]').length,
    lens: h.querySelectorAll('[data-lens]').length,
    fly: h.querySelectorAll('[data-close-fly]').length,
    quiet: [...h.querySelectorAll('[data-air="live"]')].every((e) => getComputedStyle(e).pointerEvents === 'none' && e.closest('[aria-hidden="true"]') !== null),
  }));
  ok(air.clouds === 3 && air.beams === 4 && air.dust > 10 && air.petals >= 3 && air.lens === 2 && air.fly === 5, `the cover has About's air: ${air.clouds} clouds (one in each top corner, the sun under the right, a bank behind the garden), ${air.beams} beams, ${air.dust} specks, ${air.petals} petals, ${air.lens} lens corners, ${air.fly} small butterflies by the flowers`);
  ok(air.quiet, 'and it never takes a tap, and screen readers skip it');
  const pauseBtn = page.locator('[data-air-pause]');
  if (reduce) {
    ok(!(await pauseBtn.isVisible()), 'under Reduce Motion there is nothing to pause, so no pause button');
    ok((await airState()).running === 0, 'and the air is still');
  } else {
    ok(await pauseBtn.isVisible(), 'the cover has a pause button, as About does (WCAG 2.2.2)');
    ok((await pauseBtn.getAttribute('aria-label')) === 'Pause the animation', 'named for what it does');
    await pauseBtn.click();
    await page.waitForTimeout(200);
    ok((await airState()).running === 0 && (await pauseBtn.getAttribute('aria-label')) === 'Play the animation', 'pressed, everything on the cover stops, and it offers to play');
    await pauseBtn.click();
    await page.waitForTimeout(200);
    ok((await airState()).running > 20, 'pressed again, it all carries on');
  }
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the page never scrolls sideways');

  // The foot: the sun comes up and the butterflies land once it's in view; ⌃ ⌥ G there plays
  // it again; the foot never changes height.
  const reveal = page.locator('[data-reveal]');
  const played = () => reveal.evaluate((r) => r.getAnimations({ subtree: true }).filter((a) => a.playState === 'finished' || (a.currentTime ?? 0) > 2500).length);
  const footHeight = () => page.locator('footer').evaluate((f) => Math.round(f.getBoundingClientRect().height));
  // The foot waits under the page: before the end it's covered and hasn't played.
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - innerHeight * 2.2));
  await page.waitForTimeout(400);
  if (!reduce) ok((await played()) === 0, 'the foot waits under the page until you reach the end');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  ok(Number(await page.locator('footer').evaluate((f) => getComputedStyle(f).getPropertyValue('--reveal'))) > 0.9, 'at the end the page has lifted off the foot');
  const h0 = await footHeight();
  await page.waitForTimeout(reduce ? 300 : 3200);
  if (reduce) ok((await reveal.evaluate((r) => r.getAnimations({ subtree: true }).length)) === 0, 'under Reduce Motion the foot is simply there');
  else ok((await played()) >= 4, 'the sun comes up and the butterflies land at the foot');
  await page.keyboard.press('Control+Alt+KeyG');
  await page.waitForTimeout(300);
  ok(!(await page.locator('[data-press]').isVisible()), '⌃⌥G at the foot opens no panel there');
  if (!reduce) ok((await reveal.evaluate((r) => r.getAnimations({ subtree: true }).filter((a) => (a.currentTime ?? 0) < 1000).length)) > 0, 'and plays the foot again');
  if (!reduce) {
    await page.waitForTimeout(6000);
    const spots = await page.locator('[data-wander]').evaluateAll((els) => els.map((e) => e.style.translate));
    ok(spots.filter(Boolean).length >= 2, 'then the butterflies wander off on their own');
  }
  ok((await footHeight()) === h0, `and the foot never changes height (${h0}px)`);

  // ⌃ ⌥ G on the page, as the app plays it: the bud grows by the paragraph you're reading and
  // opens, and the panel unrolls out of it, above the paragraph (below with no room), never over it.
  await page.goto(url, { waitUntil: 'networkidle' });
  const lede = page.locator('[data-tones="lede"]');
  const ledeWas = await lede.textContent();
  const at = () => page.locator('[data-press-iris]').getAttribute('data-at');
  const opened = () => page.waitForFunction(() => document.querySelector('[data-press-iris]').dataset.at.includes('panel'), null, { timeout: 5000 });
  await page.keyboard.press('Control+Alt+KeyG');
  if (!reduce) {
    await page.waitForTimeout(100);
    const early = await at();
    ok(early.includes('bud') && !early.includes('panel'), `⌃⌥G grows Iris's bud first, before the panel ("${early}")`);
  }
  await opened();
  await page.waitForTimeout(450);
  const panelOpen = () => page.locator('[data-press]').isVisible();
  ok(await panelOpen(), '⌃⌥G on the page opens Iris\'s panel out of the bloom');
  const pr = await page.locator('[data-press]').boundingBox(), lr = await lede.boundingBox(), fr = await page.locator('[data-press-flower]').boundingBox();
  ok(pr.y + pr.height <= lr.y + 1 || pr.y >= lr.y + lr.height - 1, 'beside the paragraph, not over it');
  ok(fr.x < pr.x + 40 && pr.x >= lr.x - 1, 'with the flower at its left, and nothing left of the text where there\'s no room for it');
  ok(await page.locator('[data-press-good]').isVisible(), 'and Fix says "looks good"');
  ok(await page.locator('[data-press] [data-label-clean]').evaluate((el) => getComputedStyle(el).visibility === 'visible'), 'and its button says Done, as the app\'s does when Fix found nothing');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(60);
  const pressScrollbar = await page.locator('[data-press-body]').evaluate((el) => {
    const cs = getComputedStyle(el);
    return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight;
  });
  ok(!pressScrollbar, 'switching tone tabs never flashes a scrollbar inside the panel');
  await page.waitForTimeout(440);
  ok((await page.locator('[data-press-text] ins').count()) > 0, 'a tone shows its changes marked, as the panel does');
  const foot = await page.locator('[data-press] [data-press-replace]').boundingBox(), hint = await page.locator('[data-press] [data-press-next]').boundingBox();
  ok(Math.abs(foot.y + foot.height / 2 - (hint.y + hint.height / 2)) < 4, 'and its footer sits on one line');
  await page.keyboard.press('Shift+Tab');
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  ok((await page.locator('[data-press-tab][aria-selected="true"]').textContent()).includes('Funny'), 'Tab moves through the tones to Funny');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(reduce ? 200 : 600);
  const said = await page.locator('[data-says]').evaluate((el) => [...el.querySelectorAll('[data-says-lead], [data-says-detail], [data-says-keys]:not([hidden])')].map((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t = ''; for (let n; (n = w.nextNode()); ) { const o = n.parentElement.closest('[data-os-only]'); if (!o || getComputedStyle(o).display !== 'none') t += n.textContent; } return t; }).join(' '));
  ok((await lede.textContent()) !== ledeWas && !(await panelOpen()), 'Return puts the tone on the page, and the panel goes at once');
  ok(said === 'replaced Undo with ⌘Z', `and Iris says what the app's does by it ("${said}")`);
  if (!reduce) ok((await at()).includes('done'), 'and plays the app\'s Done: the stamp and the flower sinking');
  await page.waitForTimeout(1600);
  ok((await at()) === '', 'and the flower has gone after');
  await page.keyboard.press('Meta+z');
  ok((await lede.textContent()) === ledeWas, '⌘Z puts it back, and Iris says nothing (your app undoes it)');
  await page.waitForTimeout(2500);
  await page.keyboard.press('Control+Alt+KeyG');
  await opened();
  ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-press')), 'the panel takes focus, not a tab');
  await page.keyboard.press('Escape');
  if (!reduce) ok((await at()).includes('shut'), 'Esc folds the panel back into the flower, which sinks');
  await page.waitForTimeout(250);
  ok(!(await panelOpen()), 'Esc closes the panel');
  ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-press') || document.activeElement === document.body), 'focus came back after Esc');
  await page.waitForTimeout(600);
  await page.keyboard.press('Control+Alt+KeyG');
  await opened();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  ok(!(await panelOpen()) && (await lede.textContent()) === ledeWas, 'on Fix, Return is Done: it closes and puts nothing on the page');

  // Make it yours: picking a page on the list turns the Settings window to it; ↓ moves on.
  const yoursPage = () => page.locator('#yours [data-yours-page][data-shown="true"]').getAttribute('id');
  ok((await yoursPage()) === 'yours-page-0', 'Make it yours opens at Tones');
  await page.locator('#yours [role="tab"]').nth(2).click();
  ok((await yoursPage()) === 'yours-page-2', 'Make it yours shows Apps when picked');
  await page.keyboard.press('ArrowDown');
  ok((await yoursPage()) === 'yours-page-3', '↓ moves Make it yours to Shortcuts');
  await page.locator('#yours [data-yours-step] p').nth(1).click();
  ok((await yoursPage()) === 'yours-page-1', 'an item’s words pick it too');
  ok((await page.locator('#yours [data-yours-page][inert]').count()) === 3, 'the pages not shown are out of reach');
  const loaded = await page
    .waitForFunction(() => { const img = document.querySelector('#yours [data-yours-page][data-shown="true"] img'); return img?.complete && img.naturalWidth > 0; }, null, { timeout: 5000 })
    .then(() => true, () => false);
  ok(loaded, 'the Settings picture loads');
  // Install: three drawn steps.
  ok((await page.locator('#install ol > li').count()) === 3, 'Install shows three steps');

  // The first Tab shows the skip link.
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { text: a.textContent, w: r.width, h: r.height }; });
  ok(skip.text.startsWith('Skip') && skip.w > 40 && skip.h > 20, `the first Tab shows the skip link (${Math.round(skip.w)}×${Math.round(skip.h)})`);

  // Links.
  const seenLinks = (sel) => page.locator(sel).evaluateAll((all) => all.filter((a) => a.getClientRects().length).map((a) => a.getAttribute('href')));
  const buttons = await page.getByRole('link', { name: 'Download Iris', exact: true }).evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  ok(buttons.length >= 3 && buttons.every((h) => h === '/download/'), `every Download Iris opens the download page (${buttons.length})`);
  const direct = await seenLinks('[data-get="platform"]');
  ok(direct.length >= 4 && direct.every((h, i) => h.endsWith(i % 2 ? '/Iris-Setup-x64.exe' : '/Iris.dmg')), 'the Mac and Windows lines beside it download their own file');
  // Testimonials, the sponsor note and the stars.
  ok(/Testimonies\s*✻?\s*From Reddit/i.test(await page.locator('#testimonials-title').innerText()), 'the comments are titled Testimonies, From Reddit');
  const quotes = await seenLinks('#testimonials [data-quote]');
  ok(quotes.length === 8 && new Set(quotes).size === 8 && quotes.every((h) => /^https:\/\/www\.reddit\.com\/r\/\w+\/comments\/\w+\/\w+\/\w+\/$/.test(h)), 'eight quotes, each linked to its own Reddit comment');
  const reply = await seenLinks('#sponsor [data-quote]');
  ok(reply.length === 1 && /^https:\/\/www\.reddit\.com\/r\/\w+\/comments\/\w+\/\w+\/\w+\/$/.test(reply[0]) && !quotes.includes(reply[0]), "the answer under the sponsor's note is a real comment, linked, and not one of the eight");
  const give = await seenLinks('#sponsor [data-sponsor]');
  ok(give.length === 2 && give[0].startsWith('https://github.com/sponsors/') && /buymeacoffee\.com\//.test(give[1]), `two ways to sponsor (${give.join(', ')})`);
  await page.locator('#stars').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => { const s = document.querySelector('#stars'); return !s.hasAttribute('data-dark') && !s.hasAttribute('data-held') && s.querySelector('[data-stars-count]').textContent === s.dataset.stars; }, null, { timeout: 8000 }).then(() => ok(true, 'the star count climbs to its number'), () => ok(false, 'the star count climbs to its number'));
  // The sponsor's note is a picture of handwriting, so its words are on the page as text too.
  const note = await page.evaluate(() => { const n = document.querySelector('#sponsor .fund-leaf-note'); return { said: n.innerText.replace(/\s+/g, ' '), pictures: [...n.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 300) }; });
  ok(['hi, I’m', 'kinda guilty', 'never behind a paywall', 'GPU time', 'cover the costs', 'thank you for even reading'].every((w) => note.said.includes(w)) && note.pictures, 'the handwritten note is there to read, and to hear');
  const outStars = await page.evaluate(() => { const s = document.querySelector('#stars'); return [s.querySelectorAll('[data-star-one]').length, Number(s.dataset.stars)]; });
  ok(outStars[0] === outStars[1], `and the sky holds one star for each (${outStars.join(' of ')})`);
  ok(errors.length === 0, `no errors in the console${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await page.close();
}

// The sponsor and the stars rest while they're off the screen, and carry on when they're back. A moving ::before or
// ::after inside a moving star is redone from scratch 60 times a second in Chrome, so there is none.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: 'no-preference' });
  await page.goto(url, { waitUntil: 'load' });
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' });
  const moving = () => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === 'running' && a.effect.target.closest('#sponsor, #stars')).length);
  const to = async (id) => { await page.evaluate((id) => scrollTo(0, id ? document.getElementById(id).getBoundingClientRect().top + scrollY : 0), id); await page.waitForTimeout(700); };
  await page.waitForTimeout(500);
  const before = await moving();
  await to('sponsor');
  const sponsor = await moving();
  await to('stars');
  await page.waitForFunction(() => !document.querySelector('#stars').hasAttribute('data-dark'), null, { timeout: 8000 });
  const stars = await moving();
  const nested = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.pseudoElement && a.effect.target.closest('.stars-one')).length);
  const together = await page.evaluate(() => { const all = [...document.querySelectorAll('.stars-lit:not(.stars-away)')], t = (e) => getComputedStyle(e).animationDuration; return all.length > 20 && all.every((s) => { const h = s.querySelector('.stars-halo'); return h && getComputedStyle(h).animationName === 'stars-halo' && t(h) === t(s); }); });
  await to();
  const after = await moving();
  await to('stars');
  const again = await moving();
  ok(before === 0 && after === 0, `nothing in the sponsor or the stars moves while they're off the screen (${before}, then ${after})`);
  ok(sponsor > 0 && stars > 100 && again > 100, `and both move when they're on it (${sponsor}, ${stars}, and ${again} on coming back)`);
  ok(nested === 0 && together, `each bright star's halo is an element of its own that keeps its star's time (${nested} are not)`);
  await page.close();
}

// On a phone ⌃ ⌥ G's panel keeps to the paragraph's column: its edges are the text's, and the
// flower stands on the text's top left, inside the column too.
for (const width of [320, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const el = document.querySelector('[data-tones="private"]'); scrollTo(0, el.getBoundingClientRect().top + scrollY - 500); });
  await page.keyboard.press('Control+Alt+KeyG');
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const R = (s) => document.querySelector(s).getBoundingClientRect();
    const t = R('[data-tones="private"]'), p = R('[data-press]'), b = R('[data-press] [data-press-replace]');
    return { left: Math.abs(p.left - t.left), right: Math.abs(p.right - t.right), button: b.right <= p.right + 0.5 };
  });
  ok(r.left < 1 && r.right < 1 && r.button, `at ${width}px ⌃⌥G's panel lines up with the paragraph's edges, its button inside it`);
  await page.close();
}

// At 320px (a phone, or 400% zoom) nothing a person reads or presses runs past the edge.
// The macOS drawing scrolls sideways on purpose, and tilted tape may hang over.
{
  const page = await browser.newPage({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle' });
  const over = await page.evaluate(() =>
    [...document.querySelectorAll('main *, header *, footer *')]
      .filter((el) => el.getBoundingClientRect().right > innerWidth + 1 && el.innerText?.trim() && getComputedStyle(el).position !== 'absolute' && !el.closest('[aria-hidden="true"], [data-scrolls], [data-overhang]'))
      .map((el) => `${el.tagName.toLowerCase()} “${el.innerText.trim().replace(/\s+/g, ' ').slice(0, 30)}”`),
  );
  ok(over.length === 0, `at 320px nothing runs past the edge${over.length ? ': ' + over.slice(0, 3).join(', ') : ''}`);
  await page.close();
}
// The cover's Return, as the app finishes a fix (Garden.tsx, DONE): the panel goes at once, the
// flower's fall lands as a stamp with a tick, and Iris's note says "replaced", Undo with ⌘Z.
// Every part of the garden runs on one 12s clock, so seeking them all to a time shows that beat.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const at = (ms) =>
    page.evaluate((ms) => {
      const g = document.querySelector('[data-garden]');
      for (const a of g.getAnimations({ subtree: true })) (a.pause(), (a.currentTime = ms));
      const cs = (sel) => getComputedStyle(g.querySelector(sel));
      return { panel: +cs('[inert]').opacity, note: +cs('[data-done-note]').opacity, stamp: cs('[data-done-stamp]').scale, words: ((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t = ''; for (let n; (n = w.nextNode()); ) { const o = n.parentElement.closest('[data-os-only]'); if (!o || getComputedStyle(o).display !== 'none') t += n.textContent; } return t; })(g.querySelector('[data-done-note]')) };
    }, ms);
  const open = await at(6000), done = await at(8700), later = await at(11500), rest = await at(0);
  ok(open.panel === 1 && open.note === 0 && rest.stamp === '0', 'the cover shows Iris\'s panel, and no note or stamp before Return');
  ok(done.panel === 0 && done.note === 1 && Math.abs(parseFloat(done.stamp) - 1) < 0.05, `after Return the panel is gone, the stamp is down and Iris's note is up (stamp ${done.stamp})`);
  ok(/replaced/.test(done.words) && /Undo with/.test(done.words), `and the note says what the app's does ("${done.words.replace(/\s+/g, ' ').trim()}")`);
  ok(later.note === 0 && later.stamp === '0', 'and both are gone before the garden comes round again');
  await page.close();
}

// The garden and the air round it keep looping, loop after loop (the panel's pop comes round
// once a loop: told here instead of waited out), and the pause button stays: it holds all of
// it, and lets it go again.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const pauseBtn = page.locator('[data-air-pause]');
  ok(await pauseBtn.isVisible(), 'while the garden plays, the cover offers its pause button');
  await page.evaluate(() => {
    const pop = document.querySelector('[data-garden] [inert]');
    for (let i = 0; i < 8; i++) pop.dispatchEvent(new AnimationEvent('animationiteration'));
  });
  await page.waitForTimeout(200);
  const moving = () => page.locator('header').evaluate((h) => [...h.querySelectorAll('[data-air="live"], [data-garden]')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => a.playState === 'running' && !(a instanceof CSSTransition)).length);
  const loopsOn = await moving();
  ok(loopsOn > 20 && (await pauseBtn.isVisible()), `loop after loop the cover keeps moving (${loopsOn} animations running) and keeps its pause button`);
  await pauseBtn.click();
  const held = await moving();
  ok(held === 0 && (await pauseBtn.getAttribute('aria-label')) === 'Play the animation', `the pause button holds all of it (${held} still running)`);
  await pauseBtn.click();
  const again = await moving();
  ok(again >= loopsOn, `and pressed again it all plays on (${again} running)`);
  await page.close();
}

// The cover's entry (Entry.ts): once, on load, everything in place by about 2s; the garden at
// rest until it's done, then waking. Never under Reduce Motion.
for (const reduce of [false, true]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const entering = () => page.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('enter-')).map((a) => ({ state: a.playState, end: a.effect.getComputedTiming().endTime })));
  const garden = () => page.locator('[data-garden]').evaluate((g) => g.getAnimations({ subtree: true }).filter((a) => !a.animationName?.startsWith('enter-') && !(a instanceof CSSTransition) && a.playState === 'running').length);
  const first = await entering();
  if (reduce) {
    ok(first.length === 0, 'under Reduce Motion the cover has no entry: it is simply there');
  } else {
    const wake = Number(await page.locator('[data-garden]').getAttribute('data-wake'));
    ok(first.length > 20 && Math.max(...first.map((a) => a.end)) <= 3000, `the cover enters: ${first.length} parts, all in place by ${Math.round(Math.max(...first.map((a) => a.end)))}ms`);
    const before = await garden();
    ok(before === 0, `and the garden waits at rest while it does (${before} parts moving)`);
    await page.waitForTimeout(wake + 900);
    const after = await garden();
    ok(after > 20, `then wakes at ${wake}ms (${after} parts moving)`);
    const replayed = await page.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('enter-') && a.playState !== 'finished').length);
    ok(replayed === 0, `and the garden waking never plays the entry again (${replayed} replaying)`);
    // Held and let go, scrolled away and back: still never again.
    await page.locator('[data-air-pause]').click();
    await page.locator('[data-air-pause]').click();
    await page.evaluate(() => window.scrollTo(0, 2400));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const again = await page.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('enter-') && a.playState !== 'finished').length);
    ok(again === 0, `nor pausing and playing, nor scrolling away and back (${again} replaying)`);
    const done = await page.evaluate(() => {
      const els = [...document.querySelectorAll('[data-enter], [data-enter-kids] > *, [data-enter-grandkids] > * > *')].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'contents' && !e.hasAttribute('data-dawn'));
      const off = els.filter((e) => { const cs = getComputedStyle(e); return +cs.opacity < 0.99 || (cs.transform !== 'none' && cs.transform !== 'matrix(1, 0, 0, 1, 0, 0)'); });
      return { all: els.length, off: off.map((e) => e.getAttribute('class')?.slice(0, 24) ?? e.tagName), running: document.getAnimations().filter((a) => a.animationName?.startsWith('enter-') && a.playState === 'running').length, night: +getComputedStyle(document.querySelector('[data-dawn]')).opacity };
    });
    ok(done.night === 0, `and the night over the sky has lifted, all of it (${done.night})`);
    ok(done.running === 0 && done.off.length === 0, `and once it's in, all ${done.all} parts stand where they belong, in full (${done.off.join(', ') || 'none out of place'})`);
  }
  await page.close();
}

// Wide covers (1728, 1920, 2560): after the entry finishes, the headline releases its clip-path
// completely ("TONE" never clips), stays inside the wrap, and keeps clear of the sun.
for (const width of [1728, 1920, 2560]) {
  const page = await browser.newPage({ viewport: { width, height: 960 }, reducedMotion: 'no-preference' });
  await page.goto(url, { waitUntil: 'networkidle' });
  const wake = Number(await page.locator('[data-garden]').getAttribute('data-wake'));
  await page.waitForTimeout(wake + 300);
  const titleCheck = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const lines = [...h1.children];
    const line2 = lines[1];
    const range = document.createRange();
    range.selectNodeContents(line2);
    const tr = range.getBoundingClientRect();
    const wrap = h1.closest('header > div > div:not([aria-hidden])');
    const wr = wrap.getBoundingClientRect();
    const wrapRight = wr.right - parseFloat(getComputedStyle(wrap).paddingRight);
    const sunLeft = document.querySelector('img[src="/sprite/sun-face.png"]').getBoundingClientRect().left;
    return {
      unclipped: lines.every((l) => getComputedStyle(l).clipPath === 'none'),
      fitsWrap: tr.right <= wrapRight + 1,
      gapToSun: Math.round(sunLeft - tr.right),
    };
  });
  ok(titleCheck.unclipped && titleCheck.fitsWrap && titleCheck.gapToSun >= 120, `at ${width}px the headline is unclipped inside the wrap and ${titleCheck.gapToSun}px clear of the sun`);
  await page.close();
}

// On phones and narrow windows Iris's panel in section 03 keeps its tone names on one line and
// its footer on one line, as the app's, with every tone chosen; and on a phone its message is
// still big enough to read.
for (const width of [320, 390, 520, 820]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    const p = document.querySelector('#tones [data-panel]');
    const tabs = [...p.querySelectorAll('[role="tab"]')];
    /** Whether any of `els` starts below where the highest of them ends: a second row. */
    const twoRows = (els) => {
      const v = els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect());
      const end = Math.min(...v.map((b) => b.bottom));
      return v.some((b) => b.top >= end - 1);
    };
    let tonesWrap = false;
    for (const t of tabs) (t.click(), (tonesWrap ||= twoRows(tabs)));
    const foot = [...p.querySelectorAll('[data-panel-keys] button, [data-replace-wrap]')];
    const into = p.querySelector('[data-replace-wrap]').parentElement.firstElementChild; // the app's tape
    const box = p.closest('[data-phone-panel]');
    const msg = p.querySelector('[role="tabpanel"]:not([hidden])');
    return { tonesWrap, footWraps: twoRows([...foot, into]), text: parseFloat(getComputedStyle(msg).fontSize) * (Number(box.querySelector(':scope > div').style.zoom) || 1) };
  });
  ok(!r.tonesWrap && !r.footWraps, `at ${width}px section 03's panel keeps its tones and its footer each on one line`);
  if (width >= 360) ok(r.text >= 11.5, `and its message reads at ${r.text.toFixed(1)}px`);
  await page.close();
}

// The True Iris Riso Meadow Card + Animated `IRIS` Wordmark footer: foreground dune crests
// overlap the bottom of the square paper card while staying strictly clear of `PenRule` and
// credits; the monumental `IRIS` wordmark clears the winding path & pink Iris flower; fly-in
// arcs stay >= 24px below the card bottom; rings fit inside --ring-max; and every plate, tuft
// and native butterfly sprite renders at exact 1:1 CSS px (`naturalWidth === renderedWidth`).
const footerSceneSrc = readFileSync(path.join(root, 'src/footerScene.ts'), 'utf8');
const footerBuckets = JSON.parse(footerSceneSrc.slice(footerSceneSrc.indexOf('= [') + 2, footerSceneSrc.lastIndexOf(']') + 1));
const fgAlphaCache = new Map();
async function getFgHazeTopByCol(bucketId) {
  if (fgAlphaCache.has(bucketId)) return fgAlphaCache.get(bucketId);
  const { data, info } = await sharp(path.join(root, `public/art/footer-v3-${bucketId}-day-fg.webp`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const topByX = new Int32Array(info.width).fill(info.height);
  for (let x = 0; x < info.width; x++) {
    for (let y = 0; y < info.height; y++) {
      // alpha > 16 captures the real rendered grass tuft tips AND optical blur haze above the smooth crest
      if (data[(y * info.width + x) * 4 + 3] > 16) {
        topByX[x] = y;
        break;
      }
    }
  }
  fgAlphaCache.set(bucketId, topByX);
  return topByX;
}
function minHazeYInSpan(topByX, x0, x1) {
  const lo = Math.max(0, Math.floor(x0));
  const hi = Math.min(topByX.length - 1, Math.ceil(x1));
  let best = 99999;
  for (let x = lo; x <= hi; x++) if (topByX[x] < best) best = topByX[x];
  return best;
}

for (const [w, h, pagePath] of [
  [1024, 900, ''],
  [1200, 800, ''],
  [1280, 760, ''],
  [1440, 900, ''],
  [1440, 900, 'tools/grammar-privacy-checker/'],
  [1920, 1000, ''],
  [2560, 1080, ''],
  [820, 1020, ''],
  [390, 844, ''],
  [320, 664, ''],
]) {
  const label = pagePath ? `static-${w}` : `${w}px`;
  const bucket = footerBuckets.find((b) => b.maxW === null || w <= b.maxW);
  const topByX = await getFgHazeTopByCol(bucket.id);
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await page.goto(new URL(pagePath, url).toString(), { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const imgs = [...document.querySelectorAll('footer img')];
    await Promise.all(
      imgs.map((img) => {
        img.loading = 'eager';
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((res) => { img.onload = res; img.onerror = res; });
      }),
    );
  });
  await page.waitForTimeout(200);
  const m = await page.evaluate(({ bucket }) => {
    const ft = document.querySelector('footer');
    const stage = ft.querySelector('[data-foot-stage]');
    const card = ft.querySelector('[data-foot-card]');
    const rule = ft.querySelector('[data-foot-rule]');
    const bottom = ft.querySelector('[data-foot-bottom]');
    const fg = ft.querySelector('[data-foot-fg]');
    const iris = ft.querySelector('[data-foot-iris]');
    const ringsWrap = ft.querySelector('[data-foot-rings]');
    const bfs = [...ft.querySelectorAll('[data-bf]')];
    const titleEl = ft.querySelector('[data-foot-top] h2');
    const creditP = bottom.querySelector('p');
    const keysNote = bottom.querySelector('[data-foot-keys-note]');

    const cr = card.getBoundingClientRect();
    const rr = rule.getBoundingClientRect();
    const sr = fg.getBoundingClientRect();
    const ir = iris.getBoundingClientRect();
    const tr = titleEl ? titleEl.getBoundingClientRect() : null;
    const stageCs = getComputedStyle(stage);
    const ringMax = parseFloat(stageCs.getPropertyValue('--ring-max')) || 0;
    const overlapPx = parseFloat(stageCs.getPropertyValue('--scene-overlap')) || 0;
    const skirtPx = parseFloat(stageCs.getPropertyValue('--card-skirt')) || 0;
    const cardLogicalBottom = cr.bottom - skirtPx;
    const crestTopY = cardLogicalBottom - overlapPx;

    // 1. Card chrome audit: 0px radius, PenRule present, zero radial-gradient / dashed / mask
    let radialCount = 0, dashedCount = 0;
    for (const el of [ft, ...ft.querySelectorAll('*')]) {
      const cs = getComputedStyle(el);
      if ((cs.backgroundImage || '').includes('radial-gradient') || (cs.maskImage || '').includes('radial-gradient')) radialCount++;
      if (cs.borderTopStyle === 'dashed' || cs.borderBottomStyle === 'dashed') dashedCount++;
    }
    const cardCs = getComputedStyle(card);

    // 2. Card bottom-left bay `IRIS` alignment & clearance from PenRule / credits
    const irisLeftDx = tr ? Math.abs(Math.round(ir.left - tr.left)) : 0;
    const irisBelowRule = Math.round(ir.top - rr.bottom);
    const irisBox = {
      left: ir.left - sr.left,
      right: ir.right - sr.left,
      top: ir.top,
      bottom: ir.bottom,
      height: ir.height,
    };

    // 3. Butterfly fly-in arc stays cleanly below PenRule & every sprite renders at 1:1 naturalWidth
    let minArcBelowRule = 9999;
    let spriteScaleOk = true;
    for (const bf of bfs) {
      const bfr = bf.getBoundingClientRect();
      const bfCs = getComputedStyle(bf);
      const ay = parseFloat(bfCs.getPropertyValue('--ay')) || 0;
      const peakTop = bfr.top + ay;
      minArcBelowRule = Math.min(minArcBelowRule, peakTop - rr.bottom);
      const img = bf.querySelector('img');
      if (!img || img.naturalWidth !== Math.round(bfr.width)) spriteScaleOk = false;
    }

    // 4. Outermost ring radius <= ringMax & fg 1:1 naturalWidth === renderedWidth
    const ringRadius = ringsWrap ? ringsWrap.getBoundingClientRect().width / 2 : 0;
    const fgImg = fg.querySelector('img');
    const plateScaleOk = Boolean(fgImg && fgImg.naturalWidth === Math.round(fgImg.getBoundingClientRect().width));

    const creditRect = creditP ? creditP.getBoundingClientRect() : null;
    const keysRect = keysNote ? keysNote.getBoundingClientRect() : null;

    return {
      overlap: Math.round(overlapPx),
      crestToRule: Math.round(crestTopY - rr.bottom),
      fgTop: sr.top,
      fgLeft: sr.left,
      irisLeftDx,
      irisBelowRule,
      irisBox,
      irisClearCreditX: creditRect ? Math.round(creditRect.left - ir.right) : 0,
      irisBelowCreditY: creditRect ? Math.round(ir.top - creditRect.bottom) : 0,
      creditBox: creditRect ? { left: creditRect.left - sr.left, right: creditRect.right - sr.left, bottom: creditRect.bottom } : null,
      keysBox: keysRect ? { left: keysRect.left - sr.left, right: keysRect.right - sr.left, bottom: keysRect.bottom } : null,
      fgAboveCard: Number(getComputedStyle(fg).zIndex) > Number(getComputedStyle(card.parentElement.parentElement).zIndex),
      cardRadius: cardCs.borderRadius,
      radialCount,
      dashedCount,
      minArcBelowRule: Math.round(minArcBelowRule),
      ringOk: ringRadius <= ringMax + 1,
      ringRadius: Math.round(ringRadius),
      ringMax,
      spriteScaleOk,
      plateScaleOk,
    };
  }, { bucket });
  // True rendered pixel clearance (real alpha > 16 grass tuft/haze tops in fg WebP, NOT smooth crest!)
  const creditHazeClear = m.creditBox
    ? Math.round(m.fgTop + minHazeYInSpan(topByX, m.creditBox.left, m.creditBox.right) - m.creditBox.bottom)
    : 0;
  const keysHazeClear = m.keysBox
    ? Math.round(m.fgTop + minHazeYInSpan(topByX, m.keysBox.left, m.keysBox.right) - m.keysBox.bottom)
    : 0;
  // Measure how much of `IRIS` is tucked behind the real rendered green left hill crest!
  const hillTopOverIris = m.fgTop + minHazeYInSpan(topByX, m.irisBox.left, m.irisBox.right);
  const tuckRatio = (m.irisBox.bottom - hillTopOverIris) / Math.max(1, m.irisBox.height);
  const tuckPct = Math.round(tuckRatio * 100);
  ok(m.overlap >= 36 && m.fgAboveCard, `at ${label} the foreground meadow crest overlaps the footer card by ${m.overlap}px`);
  ok(m.cardRadius === '0px' && m.radialCount === 0 && m.dashedCount === 0, `at ${label} the footer card is 0px square paper with zero radial-gradient/dashed rules`);
  ok(
    creditHazeClear >= 16 && keysHazeClear >= 16,
    `at ${label} real rendered grass tufts/haze clear credits by ${creditHazeClear}px and "in any text box" by ${keysHazeClear}px (>= 16px)`,
  );
  ok(
    m.irisLeftDx <= 4 && m.irisBelowRule >= 14 && (w >= 1200 ? m.irisClearCreditX >= 24 : m.irisBelowCreditY >= 14),
    `at ${label} card-bay IRIS aligns flush left (dx=${m.irisLeftDx}px), clears PenRule (${m.irisBelowRule}px) & credits (${w >= 1200 ? `x:${m.irisClearCreditX}px` : `y:${m.irisBelowCreditY}px`})`,
  );
  ok(tuckPct >= 22 && tuckPct <= 58, `at ${label} card-bay IRIS sits half-tucked behind the overlapping green left hill (${tuckPct}% buried)`);
  ok(m.minArcBelowRule >= -4, `at ${label} IRIS butterfly fly-in arcs stay clear of links below PenRule (${m.minArcBelowRule}px)`);
  ok(m.ringOk, `at ${label} the outermost sun ring (${m.ringRadius}px) fits within ring-max (${m.ringMax}px)`);
  ok(m.spriteScaleOk && m.plateScaleOk, `at ${label} fg and native butterfly sprites render at exact 1:1 naturalWidth`);
  await page.close();
}
// 3-plane mountain-to-card scroll parallax + saddle coverage across every scroll beat (--reveal ∈ {0, 0.2, 0.5, 1.0})
// plus laptop viewport sticky fit (1440×760).
{
  const bucket = footerBuckets.find((b) => b.maxW === null || 1440 <= b.maxW);
  const page = await browser.newPage({ viewport: { width: 1440, height: 760 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const check = await page.evaluate(({ saddleRidgeY }) => {
    const ft = document.querySelector('footer');
    const card = ft.querySelector('[data-foot-card]');
    const fg = ft.querySelector('[data-foot-fg]');
    const bg = ft.querySelector('[data-foot-bg]');
    const overlap = Math.max(0, -parseFloat(getComputedStyle(ft).marginTop));
    const visibleFootH = Math.round(ft.offsetHeight - overlap);
    const fitsLaptop = ft.hasAttribute('data-foot-fits');
    const beats = [0, 0.2, 0.5, 1].map((r) => {
      ft.style.setProperty('--reveal', String(r));
      const cr = card.getBoundingClientRect();
      const sr = fg.getBoundingClientRect();
      const br = bg.getBoundingClientRect();
      return {
        r,
        clearPx: Math.round(cr.bottom - (sr.top + saddleRidgeY)),
        gap: sr.top - cr.top,
        skyGap: sr.top - br.top,
      };
    });
    const parallaxPx = Math.round(beats[0].gap - beats[beats.length - 1].gap);
    const skyParallaxPx = Math.round(beats[0].skyGap - beats[beats.length - 1].skyGap);
    return { visibleFootH, fitsLaptop, beats, parallaxPx, skyParallaxPx };
  }, { saddleRidgeY: bucket.saddleRidgeY });
  ok(
    check.fitsLaptop && check.visibleFootH <= 740,
    `at 1440×760 the compact footer fits cleanly (${check.visibleFootH}px) and activates sticky pull`,
  );
  ok(
    check.parallaxPx >= 90 && check.skyParallaxPx >= 60,
    `at 1440px the mountain sweeps with ${check.parallaxPx}px parallax against the card and ${check.skyParallaxPx}px against the sky`,
  );
  ok(
    check.beats.every((b) => b.clearPx >= 12),
    `at 1440px the saddle ridge covers the card bottom by >= 12px across every scroll beat (${check.beats.map((b) => `${b.r}:${b.clearPx}px`).join(', ')})`,
  );
  await page.close();
}
// A phone or tablet can't run Iris: its button sends the page to a Mac instead (parts.tsx,
// GetIris). The share sheet gets the download page's address; closing it does nothing more; with no
// share sheet the link's own email to yourself goes. On the cover the sun stays on the screen.
for (const mode of ['shares', 'closed', 'none']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((mode) => {
    window.__shared = [];
    if (mode === 'none') return void delete Navigator.prototype.share;
    Navigator.prototype.share = function (d) {
      window.__shared.push(d);
      return mode === 'closed' ? Promise.reject(new DOMException('closed', 'AbortError')) : Promise.resolve();
    };
  }, mode);
  const page = await ctx.newPage();
  await page.goto(url + '#install', { waitUntil: 'load' });
  if (mode === 'shares') {
    ok(!(await page.getByRole('link', { name: 'Download Iris' }).count()), 'on a phone there is no Download Iris button');
    ok((await page.getByRole('link', { name: 'Send to my computer' }).count()) === 3, 'but Send to my computer, on the cover, at Install and at the foot');
    const files = await page.evaluate(() => [...document.querySelectorAll('a[href$=".dmg"], a[href$=".exe"]')].filter((a) => a.getClientRects().length).map((a) => a.textContent.trim()));
    ok(files.length === 0, `and no link hands a phone a Mac or Windows file${files.length ? ': ' + files.join(', ') : ''}`);
    ok(await page.locator('header [data-star]').last().isVisible(), 'the cover shows the GitHub stars, though the menu is off');
  }
  const res = await page.evaluate(async () => {
    const a = [...document.querySelectorAll('[data-send-to-mac]')].find((e) => e.getClientRects().length);
    let prevented;
    addEventListener('click', (e) => { prevented = e.defaultPrevented; e.preventDefault(); }, { once: true });
    a.click();
    await new Promise((r) => setTimeout(r, 300));
    return { prevented, shared: window.__shared, href: a.getAttribute('href') };
  });
  if (mode === 'shares') ok(res.prevented && res.shared.length === 1 && res.shared[0].url === `${new URL(url).origin}/download/`, `Send to my computer shares the download page ("${res.shared[0]?.url}")`);
  if (mode === 'closed') ok(res.prevented && res.shared.length === 1, 'closing the share sheet does nothing more');
  if (mode === 'none') ok(!res.prevented && res.href.startsWith('mailto:'), 'with no share sheet, it writes an email to yourself');
  await ctx.close();
}
// Narrow windows: the cover's sun is all on the screen, clear of its top and its right, and the two
// ways to sponsor stay side by side, each on one line.
{
  const cut = [], stacked = [], clash = [];
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  for (const width of [320, 390, 480, 530, 620, 700, 760, 820, 1024, 1100, 1170, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(url, { waitUntil: 'load' });
    const at = await page.evaluate(() => {
      const box = (e) => { const { left, top, right, bottom, height } = e.getBoundingClientRect(); return { left, top, right, bottom, height, middle: top + height / 2 }; };
      const [git, coffee] = [...document.querySelectorAll('#sponsor [data-sponsor]')].map(box);
      const words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      const beside = [...document.querySelectorAll('#sponsor-title > *')].some((t) => { const a = words(t), b = words(document.querySelector('.fund-small')); return Math.max(b.left - a.right, b.top - a.bottom) < 12; });
      return { beside, sun: box(document.querySelector('header img[src="/sprite/sun-face.png"], main img[src="/sprite/sun-face.png"]')), git, coffee };
    });
    if (at.sun.top < 0 || at.sun.left < 0 || at.sun.right > width) cut.push(`${width}: ${Math.round(at.sun.top)}`);
    if (Math.abs(at.git.middle - at.coffee.middle) > 5 || at.git.right > at.coffee.left || at.coffee.right > width || at.git.height > 56) stacked.push(width);
    if (at.beside) clash.push(width);
  }
  ok(cut.length === 0, `the cover's sun is all on the screen at every width${cut.length ? `: cut off at ${cut.join(', ')}` : ''}`);
  ok(clash.length === 0, `the sponsor's title keeps clear of the words beside it${clash.length ? `: not at ${clash.join(', ')}` : ''}`);
  ok(stacked.length === 0, `Sponsor on GitHub and Buy me a coffee sit side by side at every width${stacked.length ? `: not at ${stacked.join(', ')}` : ''}`);
  await page.close();
}
// Pointing at a sponsor button, or reaching it with Tab, brings the hearts or the steam out, clear of
// the title; leaving puts them back. GitHub's mark is only ever moved, never tilted or resized.
for (const width of [1440, 820, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const all = async (which, on) => page.waitForFunction(([which, on]) => {
    const a = document.querySelector(`#sponsor [data-sponsor="${which}"]`);
    return [...a.querySelectorAll('.fund-puff > *')].every((e) => getComputedStyle(e).opacity === on) && a.getAnimations({ subtree: true }).every((n) => !(n instanceof CSSTransition));
  }, [which, on], { timeout: 4000 }).then(() => true, () => false);
  const faults = [];
  for (const which of ['github', 'coffee']) {
    const button = page.locator(`#sponsor [data-sponsor="${which}"]`);
    if (!(await all(which, '0'))) faults.push(`${which}: out before it's pointed at`);
    await button.hover();
    if (!(await all(which, '1'))) faults.push(`${which}: nothing comes out`);
    const { hit, tilt } = await page.evaluate((which) => {
      const title = document.createRange(); title.selectNodeContents(document.querySelector('#sponsor-title'));
      const words = [...title.getClientRects()], puffs = [...document.querySelectorAll(`#sponsor [data-sponsor="${which}"] .fund-puff > *`)].map((e) => e.getBoundingClientRect());
      const cat = document.querySelector('.fund-cat'), m = cat.getScreenCTM();
      return { hit: puffs.some((p) => words.some((w) => p.left < w.right && p.right > w.left && p.top < w.bottom - w.height * 0.2 && p.bottom > w.top)), tilt: Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.a - m.d) };
    }, which);
    if (hit) faults.push(`${which}: over the title`);
    if (tilt > 0.001) faults.push(`${which}: GitHub's mark is tilted or stretched`);
    await page.mouse.move(2, 2);
    if (!(await all(which, '0'))) faults.push(`${which}: stays out`);
    if (which === 'github') { await page.locator('#sponsor-title').evaluate((e) => { e.tabIndex = -1; e.focus(); }); await page.keyboard.press('Tab'); if (!(await all(which, '1'))) faults.push('github: nothing comes out with Tab'); await page.evaluate(() => document.activeElement.blur()); }
  }
  ok(faults.length === 0, `the sponsor buttons answer to being pointed at, at ${width}${faults.length ? `: ${faults.join(', ')}` : ''}`);
  await page.close();
}
// The testimonials turn like pages, round and round, and the black thread behind them never breaks:
// it leaves each page at the height it comes into the next, and never rests on the title.
for (const [width, reducedMotion] of [[1440, 'no-preference'], [530, 'no-preference'], [390, 'reduce']]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#testimonials').scrollIntoView({ behavior: 'instant' }));
  const at = async (n) => page.waitForFunction((n) => {
    const all = [...document.querySelectorAll('[data-voices-page]')], here = all.filter((e) => !e.inert);
    return here.length === 1 && all.indexOf(here[0]) === n - 1 && Math.abs(here[0].getBoundingClientRect().left) < 1 && document.querySelector('[data-voices-now]').textContent === String(n);
  }, n, { timeout: 4000 }).then(() => n, () => 0);
  const next = page.locator('[data-voices-turn="1"]'), went = [await at(1)];
  for (const n of [2, 1]) {
    await next.click();
    went.push(await at(n));
  }
  await page.keyboard.press('ArrowLeft');
  went.push(await at(2));
  ok(went.join() === '1,2,1,2', `${width}: the testimonials turn on, round to the first, and back (${went.join(', ')})`);
  // With two pages both ways lead to the same one, so look at which side it slides in from.
  if (reducedMotion !== 'reduce') {
    const side = (by) => page.evaluate((by) => new Promise((done) => {
      const all = [...document.querySelectorAll('[data-voices-page]')], coming = all.find((e) => e.inert);
      document.querySelector(`[data-voices-turn="${by}"]`).click();
      const look = () => { const x = coming.getBoundingClientRect().left / innerWidth; Math.abs(x) < 0.9 ? done(Math.sign(x)) : requestAnimationFrame(look); };
      requestAnimationFrame(look);
    }), by);
    const back = await side(-1);
    await at(1);
    const on = await side(1);
    await at(2);
    ok(back === -1 && on === 1, `${width}: ← slides the next one in from the left, → from the right (${back}, ${on})`);
  }
  const joined = await page.waitForFunction(() => {
    const canvases = [...document.querySelectorAll('[data-voices-sheet] canvas')];
    if (canvases.length !== 2) return false;
    const edges = canvases.map((c) => {
      const inked = (x) => { const d = c.getContext('2d').getImageData(x, 0, 1, c.height).data, y = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) y.push(((i >> 2) / c.height) * c.clientHeight); return [y[0], y.at(-1)]; };
      return [inked(2), inked(c.width - 3)];
    });
    return edges.every(([, out], i) => { const into = edges[(i + 1) % 2][0]; return out[0] != null && into[0] != null && Math.abs(out[0] - into[0]) < 9 && Math.abs(out[1] - into[1]) < 9; });
  }, null, { timeout: 5000 }).then(() => true, () => false);
  ok(joined, `${width}: the thread runs on from page to page, and from the last into the first`);
  const over = await page.evaluate(() => {
    const words = [...document.querySelectorAll('#testimonials-title > *')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }), s = document.querySelector('#testimonials').getBoundingClientRect();
    return [...document.querySelectorAll('[data-voices-sheet] canvas')].map((c) => {
      const k = c.width / c.clientWidth, g = c.getContext('2d');
      return words.reduce((sum, b) => { const d = g.getImageData((b.left - s.left) * k, (b.top - s.top + b.height * 0.2) * k, b.width * k, b.height * 0.6 * k).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 60; return sum + n; }, 0);
    });
  });
  ok(over.every((n) => n < 60), `${width}: and never lies over the title (${over.join(', ')})`);
  await page.close();
}
// The menu stays on the screen all the way down, on every kind of page, and the download page has
// the site's own menu and foot.
for (const at of ['', 'download/', 'guides/', 'tools/grammar-privacy-checker/']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await page.goto(url + at, { waitUntil: 'load' });
  const menu = await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const gone = [], end = document.documentElement.scrollHeight - innerHeight;
    for (const part of [0, 0.1, 0.35, 0.6, 0.85, 1]) {
      scrollTo(0, end * part);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const link = [...document.querySelectorAll('[data-site-bar] a')].filter((a) => a.getClientRects().length).at(-1);
      const b = link?.getBoundingClientRect();
      if (!b || b.top < 0 || b.bottom > 70 || !link.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) gone.push(part);
    }
    return { gone, foot: !!document.querySelector('footer nav a') };
  });
  ok(menu.gone.length === 0 && menu.foot, `/${at} keeps its menu on the screen all the way down, and has the foot${menu.gone.length ? ` (gone at ${menu.gone.join(', ')})` : ''}`);
  await page.close();
}

// How it works ends each app's turn as the app (and the cover) do (Done.tsx): the panel goes at
// once, the front fall lands on the box's edge as a stamp with a tick, Iris's note says
// "replaced", Undo with ⌘Z, the flower sinks, and nothing of it is left when the next app comes.
// Under Reduce Motion the panel just stays open.
for (const reduce of [false, true]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelector('[data-desk-screen]').scrollIntoView({ block: 'center' }));
  const look = () =>
    page.evaluate(() => {
      const desk = document.querySelector('[data-desk]'), app = desk.querySelector('[data-desk-app][data-on="true"]');
      const cs = (el) => getComputedStyle(el);
      return {
        panel: +cs(app.querySelector('[data-desk-panel]')).opacity,
        stamp: cs(desk.querySelector('[data-desk-done] [data-dd="stamp"]')).scale,
        note: +cs(desk.querySelector('[data-desk-done] [data-done-note]')).opacity,
        words: ((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t = ''; for (let n; (n = w.nextNode()); ) { const o = n.parentElement.closest('[data-os-only]'); if (!o || getComputedStyle(o).display !== 'none') t += n.textContent; } return t; })(desk.querySelector('[data-desk-done] [data-done-note]')),
        fixed: cs(app.querySelector('[data-desk-fixed]')).visibility,
        noteBox: desk.querySelector('[data-desk-done] [data-done-note]').getBoundingClientRect(),
        box: app.querySelector('[data-desk-box]').getBoundingClientRect(),
      };
    });
  if (reduce) {
    await page.waitForTimeout(800);
    const r = await look();
    ok(r.panel === 1 && r.note === 0 && r.stamp === '0', 'under Reduce Motion How it works holds the panel open, with no stamp or note');
    await page.close();
    continue;
  }
  await page.waitForFunction(() => document.querySelector('[data-desk]').dataset.at.includes('s5'), null, { timeout: 30000, polling: 'raf' });
  await page.click('[data-moment-toggle]');
  const seek = (ms) => page.evaluate((ms) => { for (const a of document.querySelector('[data-desk]').getAnimations({ subtree: true })) if (a.animationName !== 'desk-caret') (a.pause(), (a.currentTime = ms)); }, ms);
  await seek(700);
  const done = await look();
  ok(done.panel === 0 && Math.abs(parseFloat(done.stamp) - 1) < 0.05 && done.note === 1 && done.fixed === 'visible', `How it works ends as the app does: the panel gone, the fix in, the stamp down (${done.stamp}) and Iris's note up`);
  ok(done.words === 'replacedUndo with ⌘Z', `and the note says what the app's does ("${done.words}")`);
  ok(Math.abs(done.noteBox.right - done.box.right) < 30 && done.noteBox.bottom <= done.box.top + 8, 'and it sits on the text box\'s top right edge, as the app puts it, not over the text');
  await seek(4000);
  const after = await look();
  ok(after.note === 0 && after.stamp === '0', 'and the stamp and the note are gone before the next app');
  await page.close();
}

// ── The download page: each computer gets its own file; a phone, which can't use any of them,
// sends the page to a computer instead ─────────────────────────────────────────────────────
{
  console.log('\n— the download page');
  const at = `${new URL(url).origin}/download/`;
  const shown = (page, sel) => page.locator(sel).evaluateAll((all) => all.filter((a) => a.getClientRects().length).map((a) => a.getAttribute('href').split('/').pop()));
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.goto(at, { waitUntil: 'networkidle' });
  const files = await shown(page, '[data-picks] [data-get="page"]');
  ok(files.join() === 'Iris.dmg,Iris-Setup-x64.exe,Iris-Setup-arm64.exe', `Mac, Windows and Windows ARM each get their own file (${files.join(', ')})`);
  ok((await shown(page, '[data-picks] [data-get="picture"]')).join() === files.join(), 'and so does each drawing');
  // The butterfly flies to the computer you point at.
  const bug = () => page.locator('[data-pick-visitor]').evaluate((el) => el.getBoundingClientRect().left);
  await page.waitForTimeout(1900);
  const first = await bug();
  await page.locator('[data-pick]').nth(2).hover();
  await page.waitForTimeout(1500);
  ok((await bug()) - first > 300, 'the butterfly follows you to another computer');
  ok(errs.length === 0, `no errors in the console${errs.length ? ': ' + errs.join(' | ') : ''}`);
  const wide = [];
  for (const width of [320, 390, 768, 1024, 1180, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(80);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wide.push(width);
  }
  ok(wide.length === 0, `nothing runs off the side at any width${wide.length ? `: ${wide.join(', ')}` : ''}`);
  await page.close();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const phone = await ctx.newPage();
  await phone.goto(at, { waitUntil: 'load' });
  ok((await shown(phone, 'a[href$=".dmg"], a[href$=".exe"]')).length === 0, 'on a phone no link hands it a Mac or Windows file');
  const sends = await phone.getByRole('link', { name: 'Send to my computer' }).evaluateAll((all) => all.map((e) => (e.closest('footer') ? 'foot' : 'page')).join());
  ok(sends === 'page,foot', `but Send to my computer, once on the page and once at the foot (${sends})`);
  await ctx.close();
}

// ── SEO, canonical 301s, markdown twins, schema & extracted assets ─────────────────────────
{
  console.log('\n— SEO, redirects, schema & guides');
  const origin = new URL(url).origin;
  const req = (path, init = {}) => fetch(`${origin}${path}`, { redirect: 'manual', ...init });

  // Edge HTTP requests (carrying cf-ray) 301 to HTTPS (wrangler dev rewrites Location back to local origin,
  // so verify status 301 and /index.html stripped in a single hop).
  const edgeHttp = await req('/index.html', { headers: { 'cf-ray': 'test-edge-ray' } });
  const edgeLoc = edgeHttp.headers.get('location') ?? '';
  ok(edgeHttp.status === 301 && !edgeLoc.endsWith('/index.html'), `edge http:// /index.html → single-hop 301 (got ${edgeHttp.status} ${edgeLoc})`);

  // Permanent 301 canonicalization (never 307 temporary redirects).
  for (const [from, to] of [
    ['/index.html', '/'],
    ['/guides', '/guides/'],
    ['/download', '/download/'],
    ['/tools/grammar-privacy-checker', '/tools/grammar-privacy-checker/'],
    ['/iris-vs-grammarly', '/iris-vs-grammarly/'],
    ['/iris-vs-grammarly/index.html', '/iris-vs-grammarly/'],
  ]) {
    const r = await req(from);
    const loc = r.headers.get('location') ?? '';
    ok(r.status === 301 && loc.endsWith(to), `${from} → 301 ${to} (got ${r.status} ${loc})`);
  }

  // Nonexistent URLs stay 404 (not redirected to trailing slash).
  const notFound = await req('/nonexistent-seo-check-404');
  ok(notFound.status === 404, `unknown paths return 404 (got ${notFound.status})`);

  // Markdown twins carry X-Robots-Tag: noindex + canonical Link; negotiated / does not noindex.
  for (const [mdPath, canonSuffix] of [
    ['/index.md', '/'],
    ['/guides/index.md', '/guides/'],
    ['/download/index.md', '/download/'],
    ['/tools/grammar-privacy-checker/index.md', '/tools/grammar-privacy-checker/'],
    ['/iris-vs-apple-writing-tools/index.md', '/iris-vs-apple-writing-tools/'],
  ]) {
    const r = await req(mdPath);
    const xrt = (r.headers.get('x-robots-tag') ?? '').toLowerCase();
    const link = r.headers.get('link') ?? '';
    ok(r.status === 200 && xrt.includes('noindex') && link.includes(`${canonSuffix}>; rel="canonical"`), `${mdPath} returns 200 with noindex + canonical Link`);
  }
  const mdNeg = await req('/', { headers: { Accept: 'text/markdown' } });
  ok(
    mdNeg.status === 200 &&
      (mdNeg.headers.get('content-type') ?? '').includes('text/markdown') &&
      (mdNeg.headers.get('vary') ?? '').toLowerCase().includes('accept') &&
      !(mdNeg.headers.get('x-robots-tag') ?? '').toLowerCase().includes('noindex'),
    'Accept: text/markdown on / serves markdown with Vary: Accept and no noindex',
  );

  // Sitemap lists every canonical page, and every page passes HTML weight, canonical & JSON-LD checks.
  const sitemapText = await (await req('/sitemap.xml')).text();
  const locs = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  ok(locs.length >= 21, `sitemap.xml lists ${locs.length} canonical pages`);
  ok(locs.every((l) => l.startsWith('https://') && l.endsWith('/')), 'every sitemap URL is https:// with trailing slash');

  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const res = await req(pathname);
    const html = await res.text();
    const kb = html.length / 1024;
    const cap = pathname === '/' ? 700 : 130;
    const hasCanon = html.includes(`<link rel="canonical" href="${loc}">`);
    const noInlineDataSvg = !html.includes('data:image/svg+xml') && !/var\(--u\d+\)(?:&#x27;|&quot;|%3C)/.test(html) && !html.includes('{⌃');
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    let ldOk = false;
    if (ldMatch) {
      try {
        const parsed = JSON.parse(ldMatch[1]);
        const types = (parsed['@graph'] ?? [parsed]).map((n) => n['@type']);
        if (pathname === '/') ldOk = types.includes('SoftwareApplication') && types.includes('FAQPage') && types.includes('WebSite');
        else if (pathname === '/guides/') ldOk = types.includes('CollectionPage') && types.includes('BreadcrumbList');
        else if (pathname === '/download/') ldOk = types.includes('WebPage') && types.includes('SoftwareApplication') && types.includes('BreadcrumbList');
        else if (pathname === '/tools/grammar-privacy-checker/') ldOk = types.includes('WebApplication') && types.includes('FAQPage') && types.includes('BreadcrumbList');
        else {
          const art = parsed['@graph'].find((n) => n['@type'] === 'Article');
          const bc = parsed['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
          ldOk = Boolean(art?.datePublished && art?.image && types.includes('FAQPage') && bc?.itemListElement?.length === 3);
        }
      } catch {}
    }
    ok(res.status === 200 && kb < cap && hasCanon && noInlineDataSvg && ldOk, `${pathname} (${kb.toFixed(0)} KB < ${cap} KB, canonical, 0 inline SVG data URIs, valid JSON-LD)`);
  }

  // Interactive check on /tools/grammar-privacy-checker/ (desktop + mobile overflow).
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await page.goto(`${origin}/tools/grammar-privacy-checker/`, { waitUntil: 'networkidle' });
    ok((await page.locator('[data-audit-name]').textContent())?.trim() === 'Grammarly (Free)', 'privacy tool opens on Grammarly (Free)');
    await page.locator('[data-pick-tool="iris"]').click();
    await page.locator('[data-pick-use="research"]').click();
    const after = await page.evaluate(() => ({
      name: document.querySelector('[data-audit-name]')?.textContent?.trim(),
      tier: document.querySelector('[data-audit-tier]')?.getAttribute('data-audit-tier'),
      note: document.querySelector('[data-audit-note]')?.textContent ?? '',
      search: location.search,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    ok(
      errs.length === 0 && !after.overflow && after.name === 'Iris' && after.tier === 'local' && after.note.includes('theses') && after.search.includes('tool=iris') && after.search.includes('use=research'),
      `privacy tool switches cleanly to Iris + research (${after.search})`,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'privacy tool has no horizontal overflow at 390px');
    await page.close();
  }

  // Verify extracted /assets/p/*.svg patterns + /guides/ and a new comparison guide render cleanly.
  for (const pathname of ['/', '/download/', '/guides/', '/iris-vs-apple-writing-tools/', '/best-offline-grammar-checkers/']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await page.goto(`${origin}${pathname}`, { waitUntil: 'networkidle' });
    // Force eager decode of lazy pattern images so we verify every extracted /assets/p/*.svg loads cleanly.
    const imgCheck = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('img[src^="/assets/p/"]')];
      for (const img of imgs) img.loading = 'eager';
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
              }),
        ),
      );
      const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'));
      return { total: imgs.length, broken, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    ok(errs.length === 0 && !imgCheck.overflow && imgCheck.broken.length === 0, `${pathname} renders cleanly (0 errors, no overflow, ${imgCheck.total} pattern SVGs loaded)`);
    await page.close();
  }
}

await browser.close();
if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nall checks passed');
