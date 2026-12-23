// The words and examples on the page that aren't written straight into a section.
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const links = {
  download: 'https://github.com/imaxisXD/iris/releases/latest/download/Iris.zip',
  /** Windows' installer, from the same release (the app's update_win.rs checks its signature). */
  downloadWindows: 'https://github.com/imaxisXD/iris/releases/latest/download/Iris-Setup-x64.exe',
  /** The same for a Windows 11 PC with an Arm chip. */
  downloadWindowsArm: 'https://github.com/imaxisXD/iris/releases/latest/download/Iris-Setup-arm64.exe',
  /** The page where people pick their computer (Download.tsx). In full in an email, which has no page to be relative to. */
  pick: '/download/',
  pickFull: 'https://iris.imabhishek.fyi/download/',
  code: 'https://github.com/imaxisXD/iris',
  problem: 'https://github.com/imaxisXD/iris/issues/new',
  source: 'https://github.com/imaxisXD/iris#install',
};

/** How many people have starred Iris on GitHub. build.mjs asks GitHub at build time (so the page
 *  itself never calls anyone); this number is what it says when GitHub doesn't answer. */
export const stars = Number(process.env.IRIS_STARS) || 108;

/** What a Mac needs: from the app's README and ModelChoice (Best quality from 16 GB, as Iris
 *  recommends at setup). The page's Install and the markdown version (markdown.ts) both read it. */
export const macRequirements: [string, string][] = [
  ['Mac', 'M1, M2, M3, or newer (2020+)'],
  ['macOS', '15 (Sequoia) or newer'],
  ['Memory', '8 GB works, 16 GB+ for best quality'],
  ['Storage', '444 MB to 4.8 GB depending on model'],
];

// ── Windows ───────────────────────────────────────────────────────────────────────────
// Iris for Windows is out as a beta (0.5.0): the same panel and tones, from the taskbar, with
// the models as GGUF. What a PC needs is the installer's own rule (Windows 10 1809 or later,
// 64-bit; Arm PCs run it through Windows' emulation) and the models' (Tiny on 4 GB at 471 MB,
// Fast on 8 GB at 1.2 GB, Best quality on 16 GB+ at 4.58 GB). Everything about Windows lives
// here, so it changes in one place.
export const windows = {
  /** Said after "Windows" and its beta stamp, by every Download Iris. */
  status: '10 or 11',
  /** What a Windows PC needs. Empty says "to be announced". */
  requirements: [
    ['Windows', '10 or 11 (64-bit)'],
    ['Processor', 'Intel, AMD or Arm'],
    ['Memory', '4 GB works, 8 GB for fast, 16 GB+ for best'],
    ['Storage', '471 MB to 4.6 GB depending on model'],
  ] as [string, string][],
  /** The Windows action under its requirements; null leaves it out. Never a second brush button. */
  action: null as { label: string; href: string } | null,
};

// ── Testimonials ──────────────────────────────────────────────────────────────────────
// Real comments from Reddit, word for word, each checked against the original it links to. "…"
// marks where a comment goes on, or started earlier. `lit` is what the marker goes over; `face` is
// one of Iris's own chatters, never the person's picture or Reddit's mascot (Reddit keeps that for
// itself). Never reword one, and never add one that has no comment to link to.
const thread1 = 'https://www.reddit.com/r/opensourcealternative/comments/1ykfbsg/i_made_a_free_offline_open_source_grammarly/';
const thread2 = 'https://www.reddit.com/r/opensourcealternative/comments/1yq3nx7/posted_my_free_offline_grammarly_alternative_iris/';
export type Testimonial = { who: string; text: string; lit: string; date: string; url: string; face: string };
export const testimonials = {
  title: ['Testimonies', 'From Reddit'] as [string, string],
  /** Where every one of them was written. */
  where: 'r/opensourcealternative',
  list: [
    { who: 'ysengrin101', text: 'Really like the lightweight, local-first approach of Iris! …', lit: 'Really like the lightweight, local-first approach', date: '16 Dec 2026', url: `${thread1}19u81a1ddifgi/`, face: 'chat-tunes' },
    { who: 'AGNTxDEADPOOL', text: '…UI is insane in this AI SLOP era', lit: 'UI is insane', date: '16 Dec 2026', url: `${thread1}19u7f4vek9ewx/`, face: 'chat-wow' },
    { who: 'Ok_Meeting_2995', text: 'Thumbs up for the great app…', lit: 'Thumbs up for the great app', date: '22 Dec 2026', url: `${thread2}19ui1ylm7ggqt/`, face: 'chat-party' },
    { who: 'yvdjee', text: 'Love this one.', lit: 'Love this one.', date: '16 Dec 2026', url: `${thread1}19u6nouqiy6kh/`, face: 'chat-love' },
    { who: 'chlankboot', text: 'Great project…', lit: 'Great project', date: '14 Dec 2026', url: `${thread1}19u4l7ibztupt/`, face: 'chat-specs' },
    { who: 'Life_Boot3721', text: 'Love the UI!', lit: 'Love the UI!', date: '23 Dec 2026', url: `${thread2}19uk6jcn71yh1/`, face: 'chat-wink' },
    { who: 'WarmDragonfruit4957', text: 'Nice UX. …', lit: 'Nice UX.', date: '15 Dec 2026', url: `${thread1}19u5009ye9vwj/`, face: 'chat-cool' },
    { who: 'Junaid_kh', text: 'Interesting project. I’m downloading it. …', lit: 'I’m downloading it.', date: '14 Dec 2026', url: `${thread1}19u3oj6je7551/`, face: 'chat-beanie' },
  ] as Testimonial[],
};

// ── Sponsor and star ──────────────────────────────────────────────────────────────────
// The note is written the way About's journal is in the app: short lines, no fuss. [ring …] and
// [line …] are where the red pen goes round and under.
export const sponsor = {
  title: ['Sponsor Iris', 'Always free'] as [string, string],
  hello: 'hi, I’m Abhishek.',
  note: ['honestly, I feel [ring kinda guilty] asking.', 'Iris stays free, [line never] behind a paywall.', 'but my day job doesn’t cover all this:'],
  pays: ['GPU time for Spanish, French and more', 'tools to build and release Iris', 'time on Mac, Windows and Linux next'],
  after: 'I just want to [ring cover the costs.]',
  thanks: 'thank you for even reading.',
  name: 'Abhishek',
  /** What somebody wrote back when he asked on Reddit; taped under the note. */
  reply: { who: 'abskvrm', text: 'You’re a single dev, not a corporate leech. Live guilt free…', lit: 'not a corporate leech.', date: '23 Dec 2026', url: `${thread2}19ujwujboo5vo/`, face: 'chat-shades' } as Testimonial,
  github: { label: 'Sponsor on GitHub', href: 'https://github.com/sponsors/imaxisXD' },
  coffee: { label: 'Buy me a coffee', href: 'https://buymeacoffee.com/sunny73508i' },
  small: 'Any amount, once or monthly. Buy Me a Coffee needs no GitHub account.',
};
export const starring = {
  title: ['stars so far', 'Add yours'] as [string, string],
  intro: 'There’s one star per person here, and honestly it means a lot. Starring is free, takes one click with a GitHub account, and helps others find Iris.',
  button: 'Star Iris on GitHub',
};

// ── The download page ─────────────────────────────────────────────────────────────────
// `size` is the latest release's file, as that computer counts it; "about", so a new release
// doesn't make it wrong. `fix` is the typo on its sticky note, put right.
export type Computer = { key: 'mac' | 'pc' | 'arm'; name: string; chip: string; os: string; fix: [string, string]; size: string; href: string; beta: boolean };
export const downloads = {
  title: ['Download Iris', 'Mac or Windows'] as [string, string],
  intro: 'Iris fixes your grammar and changes your tone. Free, offline, no account needed. Pick your computer below.',
  computers: [
    { key: 'mac', name: 'Mac', chip: 'M1 chip or newer', os: 'macOS 15 or later', fix: ['teh', 'the'], size: 'about 22 MB', href: links.download, beta: false },
    { key: 'pc', name: 'Windows', chip: 'Intel or AMD chip', os: 'Windows 10 or 11', fix: ['alot', 'a lot'], size: 'about 33 MB', href: links.downloadWindows, beta: true },
    { key: 'arm', name: 'Windows ARM', chip: 'ARM chip, like Snapdragon', os: 'Windows 11', fix: ['your', 'you’re'], size: 'about 26 MB', href: links.downloadWindowsArm, beta: true },
  ] as Computer[],
  onPhone: 'Iris runs on computers, so send yourself this page and download it there.',
  /** What people ask here. [words](address) is a link. */
  help: [
    { q: 'Not sure which Windows?', a: 'Open Settings, System, About. Under System type, look for x64 or ARM. If you are unsure, pick plain Windows. It works on both.' },
    { q: 'Opening it the first time?', a: 'Your computer asks once if you trust Iris. [See the steps](/#install).' },
    { q: 'On an older Mac?', a: 'Iris needs an M1 chip or newer, so it won’t run on Intel Macs.' },
    { q: 'On Linux?', a: `Not yet, but I’m working on it now. I want to do it properly, and I’ll post news [on GitHub](${links.code}).` },
  ],
};

// ── The panel's example ───────────────────────────────────────────────────────────────
// The practice sentence from Iris's setup, and what each tone makes of it.
export const draft = 'hey, i have checked the draft and its look fine but one thing need to change before we send';
export const tones = [
  // Fix leaves your casual "hey" alone, as the app does.
  { name: 'Fix', text: 'hey, I have checked the draft and it looks fine, but one thing needs to change before we send it' },
  { name: 'Professional', text: 'Hi, I have reviewed the draft and it looks good, but one thing needs to change before we send it.' },
  { name: 'Friendly', text: 'Hey, I checked the draft and it looks great! Just one small thing to change before we send it.' },
  { name: 'Shorter', text: 'Draft looks fine. One change needed before sending.' },
  { name: 'Clearer', text: 'I checked the draft. It looks fine, but one thing needs to change before we send it.' },
] as const;

export { diff, type Seg } from './diff';

// ── What's new ────────────────────────────────────────────────────────────────────────
export type Issue = { no: number; version: string; title: string; date: string; headlines: { title: string; line: string }[]; also: string[] };
export function issues(): Issue[] {
  const text = readFileSync(path.resolve(import.meta.dirname ?? '.', '../src/content/Changelog.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const blocks = text.split(/^# /m).slice(1);
  const list = blocks.map((block) => {
    const [head, ...rest] = block.split('\n');
    const [version, title] = head.split(' · ').map((s) => s.trim());
    const body = rest.join('\n');
    const date = body.match(/^date:\s*(\S+)/m)?.[1] ?? '';
    const headlines = [...body.matchAll(/^## (.+)\n([^\n#-][^\n]*)/gm)].map((m) => ({ title: m[1].trim(), line: m[2].trim() }));
    const also = [...body.matchAll(/^- (.+)$/gm)].map((m) => m[1].trim());
    return { no: 0, version, title, date, headlines, also };
  });
  list.forEach((issue, i) => (issue.no = list.length - i));
  return list;
}

export const month = (iso: string) => {
  const d = new Date(iso + 'T12:00:00Z');
  return Number.isNaN(+d) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

// ── ⌃ ⌥ G on the page itself ──────────────────────────────────────────────────────────
// Press the keys anywhere and Iris's panel opens on the paragraph you're reading. Fix finds
// nothing (the page is already fine: "looks good"); each tone is a version written by hand,
// because no model runs in the browser. Return puts it on the page; ⌘Z takes it back.
export const pressTones = ['Professional', 'Friendly', 'Shorter', 'Funny'] as const;
export const pageTones: Record<string, Record<(typeof pressTones)[number], string>> = {
  lede: {
    Professional: 'Runs 100% locally and stays free forever. No cloud connection required, works offline.',
    Friendly: '100% local on your computer and free forever, with no cloud needed and full offline support.',
    Shorter: '100% local. Free forever. Works offline.',
    Funny: '100% local, free forever, zero cloud, zero Wi-Fi needed. Your words never leave the building.',
  },



  private: {
    Professional: 'Iris runs its AI directly on your computer. Your text is never transmitted: there is no cloud service, no account, and no tracking. After a one-time setup download, it also works without Wi-Fi.',
    Friendly: 'Everything happens right on your computer, with no cloud, no account, and no tracking. After one quick download during setup, your words stay put and it works without Wi-Fi too.',
    Shorter: 'Runs directly on your computer. No cloud, no account, no tracking, and it works offline.',
    Funny: 'Iris lives on your computer and never leaves the house. No cloud, no account, no tracking. Turn off the Wi-Fi and it will not even notice.',
  },
  menu: {
    Professional: 'Iris sits quietly in your menu bar without a window or Dock icon. It runs only when called and sleeps automatically when idle to keep your Mac fast.',
    Friendly: 'Keep an eye on the little flower at the top of your screen. It only wakes up when you need it, then goes back to sleep so your Mac stays fast.',
    Shorter: 'A quiet flower in your menu bar. Runs when you call it, sleeps when you do not.',
    Funny: 'The flower in your menu bar is Iris’s mood ring. It wakes up when you need it, and naps so your Mac stays speedy when you do not.',
  },
  menuWin: {
    Professional: 'Iris sits quietly by the clock in your taskbar, with no window in your way; click it for Settings. It runs only when called and sleeps automatically when idle to keep your PC fast.',
    Friendly: 'Look for the little flower by the clock in your taskbar, and click it for Settings. It only wakes up when you need it, then goes back to sleep so your PC stays fast.',
    Shorter: 'A quiet flower by your clock. Runs when you call it, sleeps when you do not.',
    Funny: 'The flower by your clock is Iris’s mood ring. Click it for Settings. It wakes up when you need it, and naps so your PC stays speedy when you do not.',
  },
  whyWin: {
    Professional: 'Windows warns about apps without a paid code-signing certificate, and this free beta does not have one yet. Confirm Iris once; updates then install from inside Iris, checked against its own signature. The source code is public for anyone to verify.',
    Friendly: 'Windows is cautious about apps without a paid certificate, and this free beta skips it for now. Confirm it once, and updates install from inside Iris after that, checked by its own signature. The code is all public if you want a look.',
    Shorter: 'No paid certificate yet, so Windows asks once. Updates install from inside Iris, checked by its own signature. The code is public.',
    Funny: 'Windows likes apps with a paid certificate. Iris is free, so it asks you once instead. After that, updates check their own signature at the door. The code is public, if you like reading receipts.',
  },
  why: {
    Professional: 'Apple charges an annual fee to remove the first-time security prompt. Because Iris is completely free, we skip that fee. Confirm Iris once and your Mac remembers through future updates. The source code is public for anyone to verify.',
    Friendly: 'Apple charges a yearly fee to remove that first-time popup, and since Iris is free, we skip it. Confirm it once and your Mac remembers through every update. The code is all public if you want to take a look.',
    Shorter: 'Iris is free, so we skip Apple’s yearly fee. Confirm it once and it sticks through updates. The code is public.',
    Funny: 'Apple wants a yearly fee to vouch for apps. Iris is free, so we politely declined. Confirm it once and it remembers through every update. The code is public, if you like reading receipts.',
  },
};
