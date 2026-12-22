// The guides: one page each, for the questions people ask an assistant before they find Iris.
// Each is data, rendered by Guide.tsx and written to dist/<slug>/index.html by build.mjs.
//
// Every fact here comes from Iris's own pages (this site and the README at
// github.com/imaxisXD/iris) or, for Grammarly, from Grammarly's own pages, read on the date in
// `checked`. A claim without a source doesn't go on a guide. Words between [ and ](…) are links,
// and keys between { and } are keycaps (KeyRow, which shows Windows' keys on Windows).

import type { FactLook } from './Backdrop';
import { moreGuides } from './guides-more';
import { askedGuides } from './guides-asked';
import { rivalGuides } from './guides-rivals';

export type Block =
  | { p: string }
  | { list: string[] }
  | { cons: string[] }
  | { compare: { head: [string, string, string]; rows: [string, string, string][] } }
  /** What each computer needs: the landing page's own list (Page.tsx's Needs), so they never drift. */
  | { needs: true }
  /** A message before and after, on two paper slips. */
  | { example: { from: string; to: string } };

/** A drawing beside the words: one of the landing page's fact drawings (Page.tsx's FIX_FACTS, by
 *  title) on a FactStage, or the privacy stickers. Decoration: the words say it all. */
export type Art = { kind: 'Leaves things alone' | 'Learns your words' | 'Any language in' | 'stickers'; look: FactLook };
export type Guide = {
  slug: string;
  /** Group on the /guides/ hub page. */
  category: 'comparison' | 'workflow' | 'privacy' | 'multilingual';
  /** First publication date (ISO YYYY-MM-DD), for Article JSON-LD datePublished. */
  published: string;
  /** The <title> and the share card's title. */
  title: string;
  description: string;
  /** The stair headline's two lines, in the searcher's words. */
  h1: [string, string];
  /** What the running head calls the page. */
  short: string;
  /** The answer, first: two sentences a reader (or an assistant) can quote as they are. */
  answer: string[];
  /** The cover's drawing, and the ghost word behind it. */
  cover: { art: Art; ghost: [string, string]; tone: 'khaki' | 'sky' | 'pink' | 'tan' };
  /** `plate: 'pink'` prints the section on the pink plate, as the landing page's Private. */
  sections: { heading: string; blocks: Block[]; art?: Art; plate?: 'pink' }[];
  questions: { q: string; a: string }[];
  sources: { label: string; href: string }[];
  /** When this guide was last checked against its sources, if later than `checked`. */
  checked?: { iso: string; words: string };
};

/** When these pages were last checked against their sources. */
export const checked = { iso: '2026-12-10', words: '10 December 2026' };
/** A guide's own checked date, else the site-wide one. */
export const checkedOf = (guide: Guide) => guide.checked ?? checked;

const readme = 'https://github.com/imaxisXD/iris#readme';
const site = { label: 'Iris website (iris.imabhishek.fyi)', href: '/' };
const readmeSource = { label: 'Iris README on GitHub', href: readme };

const requirements: Block = { needs: true };

const coreGuides: Guide[] = [
  {
    slug: 'offline-grammar-checker',
    category: 'workflow',
    published: '2026-12-05',
    title: 'Free offline grammar checker app for Mac and Windows · Iris',
    description:
      'Iris is a free grammar checker for Mac and Windows that runs its AI on your computer. What you type never leaves it, it works without Wi-Fi after a one-time download, and it needs no account.',
    h1: ['An offline', 'grammar checker'],
    short: 'Offline grammar checker',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['OFF', 'LINE'], tone: 'tan' },
    answer: [
      'Iris is a free offline grammar app for Mac and Windows that runs its AI directly on your computer, so nothing you type ever leaves it.',
      'After a one-time model download during setup, it works without Wi-Fi, in any app with a text box, with no account and no tracking.',
    ],
    sections: [
      {
        heading: 'What offline means here',
        blocks: [
          { p: 'Iris’s model runs on your own computer: on a Mac, with Apple’s MLX. Your text is never sent anywhere. There’s no cloud, no account and no tracking.' },
          { p: 'Setup downloads the model once (from Hugging Face). From then on Iris checks your writing without an internet connection.' },
          {
            list: [
              'Iris reads the text box you’re typing in only when you press its keys.',
              'The only other network requests are a quiet check of a signed version file on GitHub, which sends no user data, identifier or version number, and the new version itself if you choose Update & reopen. You can turn automatic checks off in Settings › Updates.',
              'No analytics, no crash reporting, no account.',
              'Iris never reads password fields, and password managers are turned off for it from the start.',
            ],
          },
        ],
      },
      {
        heading: 'It works in the apps you already write in',
        art: { kind: 'Leaves things alone', look: 'sky' },
        blocks: [
          { p: 'Press {⌃ ⌥ G} in any text box. Iris shows every fix marked before anything changes, and nothing is replaced until you press Return. {⌘ Z} takes it back.' },
          { p: 'On a Mac: Slack, Mail, Messages, Notes, Chrome, Safari and any other app with a text box. On Windows: Slack, Outlook, Word, Notepad, Chrome, Edge and any other app with a text box. No browser extension or plug-in needed.' },
        ],
      },
      {
        heading: 'What it fixes, and what it leaves alone',
        art: { kind: 'Learns your words', look: 'tan' },
        blocks: [
          { p: 'Fix corrects spelling, grammar and punctuation and keeps your voice, even your casual “hey”. Or press Tab to rewrite in a tone: Professional, Friendly, Shorter, Clearer, Funny, or one you write yourself.' },
          { p: 'Names, @mentions, links and emoji stay untouched, and so do the words you tell Iris never to change. Change a word back and Iris asks if it should keep it that way from then on.' },
        ],
      },
      {
        heading: 'Writing you can’t upload',
        plate: 'pink',
        blocks: [
          { p: 'Because nothing you type leaves your computer, Iris is a fit for text you’d rather not send to an online tool: a thesis with unpublished data, a manuscript, private notes, or work email when your company has banned pasting its information into online AI tools.' },
          { p: 'If you work on a company-managed computer, check with IT first: it may block apps from outside the App Store, or the Accessibility permission Iris uses to read the text box you’re in.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is Iris really free?', a: 'Yes. Free forever on Mac and Windows: no trial, no subscription and no account. Iris is open source under the GPL-3.0 license.' },
      { q: 'Does anything I type leave my computer?', a: 'No. The model runs on your computer. Nothing you type goes to the cloud, and nobody tracks you.' },
      { q: 'Does it need the internet at all?', a: 'Once, during setup, to download its model. After that it checks your writing offline. It also looks for updates in the background, which you can turn off.' },
      { q: 'Does it check other languages?', a: 'Iris is built for English. Write in Hindi or Hinglish and Fix translates it into English, with your original shown underneath. Spanish and other European languages often work too, but Iris isn’t trained on them, so check the meaning. It doesn’t correct the other language.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'iris-vs-grammarly',
    category: 'comparison',
    published: '2026-12-05',
    title: 'Iris vs Grammarly: a private, offline grammar checker compared · Iris',
    description:
      'Iris runs its AI on your computer and never sends what you type anywhere. Grammarly processes your writing in its cloud. A side-by-side of privacy, accounts, price and where each works, with sources.',
    h1: ['Iris vs', 'Grammarly'],
    short: 'Iris vs Grammarly',
    cover: { art: { kind: 'Leaves things alone', look: 'versus' }, ghost: ['VS', ''], tone: 'pink' },
    answer: [
      'Iris runs its AI on your computer, so what you type never leaves it; Grammarly says that all of its components that process your data operate inside its secure cloud platform.',
      'Both have a free desktop version for Mac and Windows. Iris needs no account, works offline after a one-time download, and is open source.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Grammarly'],
              rows: [
                [
                  'Where your writing is processed',
                  'On your computer. “Nothing you type ever leaves your computer.”',
                  '“All components that process your data operate in Grammarly’s private network inside our secure cloud platform.”',
                ],
                [
                  'Training AI on your writing',
                  'Your text is never sent anywhere: no cloud, no account, no tracking.',
                  '“We also use information we collect to train our AI models. You can decide whether Superhuman can use your user content to train our AI models by adjusting the available training control(s) in your account settings.”',
                ],
                ['Account', 'None. “No trial, no subscription, and no account.”', 'The Free plan on its plans page starts with “Create account”.'],
                ['Price', 'Free forever on Mac and Windows.', '“You can use the free version of Grammarly for Windows and Macs for as long as you’d like.” Paid plans add more.'],
                ['Without internet', 'Works offline after a one-time model download during setup.', 'Not stated on the Grammarly pages we read.'],
                ['Where it works', 'Any app with a text box. No browser extension or plug-in.', '“Word, Pages, email clients, desktop applications, and web browsers.”'],
                ['Computers', 'Mac with Apple Silicon (macOS 15+) and Windows 10 or 11 (64-bit).', 'Mac and Windows.'],
                ['Source code', 'Open source, GPL-3.0 license.', 'Not stated on the Grammarly pages we read.'],
              ],
            },
          },
          { p: 'Grammarly’s quotes are from its [security page](https://www.grammarly.com/security), its [privacy policy](https://www.grammarly.com/privacy-policy) (effective 16 November 2026, written under the Superhuman name), its [plans page](https://www.grammarly.com/plans) and its [desktop page](https://www.grammarly.com/desktop), read on 5 December 2026.' },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You don’t want your drafts on someone else’s servers: client notes, unpublished work, or company information you’ve been told not to paste into online AI tools.',
              'You want to check your writing without signing up for anything.',
              'You often write without a reliable connection.',
              'You want fixes, not rewrites: Iris corrects mistakes and leaves your words, your style and your casual “hey” alone.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'Your Mac has an Intel chip or runs a macOS older than 15. Iris needs Apple Silicon and macOS 15 or newer.',
              'You need corrections in a language other than English. Iris is built for English. It turns Hindi and Hinglish into English rather than correcting them.',
            ],
          },
        ],
      },
      {
        heading: 'Moving from Grammarly to Iris',
        art: { kind: 'Learns your words', look: 'tan' },
        blocks: [
          { p: 'Download Iris, open it, and its setup walks you through three steps: allow it to read the text box you’re typing in, download the model once, and try it on a practice sentence. Then press {⌃ ⌥ G} in any app.' },
          { p: 'Add the names, product names and terms you never want changed in Settings › Words, and set a starting tone per app, like Professional in Mail.' },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is Iris a free Grammarly alternative?', a: 'Yes. Iris is free forever on Mac and Windows, with no trial, no subscription and no account, and it runs on your own computer.' },
      { q: 'Does Iris send my writing to the cloud?', a: 'No. Iris runs its AI directly on your computer. Nothing you type goes to the cloud, and it works without Wi-Fi.' },
      { q: 'Does Iris work in the same apps as Grammarly?', a: 'Iris works in any app with a text box: on a Mac, Slack, Mail, Messages, Notes, Chrome and Safari; on Windows, Slack, Outlook, Word, Notepad, Chrome and Edge. No browser extension or plug-in.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Grammarly security page (read 5 December 2026)', href: 'https://www.grammarly.com/security' },
      { label: 'Grammarly privacy policy, effective 16 November 2026 (read 5 December 2026)', href: 'https://www.grammarly.com/privacy-policy' },
      { label: 'Grammarly plans page (read 5 December 2026)', href: 'https://www.grammarly.com/plans' },
      { label: 'Grammarly for desktop (read 5 December 2026)', href: 'https://www.grammarly.com/desktop' },
    ],
  },

  {
    slug: 'hinglish-to-english',
    category: 'multilingual',
    published: '2026-12-05',
    title: 'Hinglish to English converter that works in any app · Iris',
    description:
      'Hinglish to English translation in the app you’re typing in: write in Hinglish or Hindi and Iris turns it into natural English, with your original underneath. Free and offline.',
    h1: ['Hinglish into', 'natural English'],
    short: 'Hinglish to English',
    cover: { art: { kind: 'Any language in', look: 'pink' }, ghost: ['HIN', 'GLISH'], tone: 'khaki' },
    answer: [
      'Iris turns a message you write in Hinglish or Hindi into natural English, right in the app you’re typing in, and shows your original underneath so you can check it reads right.',
      'It’s free, it runs on your computer, and nothing you type is uploaded.',
    ],
    sections: [
      {
        heading: 'How it works',
        art: { kind: 'Leaves things alone', look: 'sky' },
        blocks: [
          { p: 'Write your message the way you think it, in Slack, Mail, Outlook or any other app with a text box. Press {⌃ ⌥ G}. Fix turns it into natural English, with what you wrote shown underneath, and a note to check it reads right.' },
          { p: 'Press Return to put the English in your text box, or {⌘ Z} to take it back. Quick Fix (tap {⌃} twice) opens the panel for a translation so you can look first.' },
        ],
      },
      {
        heading: 'An example',
        blocks: [
          { example: { from: 'bhai order kal tak aa jayega, customer ko bol do', to: 'The order will arrive by tomorrow, tell the customer.' } },
        ],
      },
      {
        heading: 'Your words stay yours',
        plate: 'pink',
        art: { kind: 'stickers', look: 'pink' },
        blocks: [
          { p: 'Names, @mentions, links and emoji stay as you typed them, and so do the words you tell Iris never to change. Nothing changes until you press Return.' },
          { p: 'Iris runs its AI directly on your computer. No cloud, no account and no tracking, so work messages stay on your computer.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Which languages can I write in?', a: 'Hindi and Hinglish (Hindi in English letters). Iris gives it back in English, with your original shown underneath. Spanish and other European languages often work too, but Iris isn’t trained on them, so check the meaning.' },
      { q: 'Does Iris correct my Hindi?', a: 'No. Iris is built for English. It translates Hindi into English rather than correcting it.' },
      { q: 'Is it free?', a: 'Yes. Free forever on Mac and Windows, with no trial, no subscription and no account.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'iris-vs-apple-writing-tools',
    category: 'comparison',
    published: '2026-12-07',
    title: 'Apple Intelligence Writing Tools vs Iris: grammar compared · Iris',
    description:
      'Iris runs 100% locally on Mac and Windows with word-level diffs, custom tones and a protected dictionary. Apple Writing Tools is built into Apple devices and escalates complex requests to Private Cloud Compute.',
    h1: ['Iris vs Apple', 'Writing Tools'],
    short: 'Iris vs Apple Writing Tools',
    cover: { art: { kind: 'Leaves things alone', look: 'sky' }, ghost: ['VS', 'MAC'], tone: 'sky' },
    answer: [
      'Apple Writing Tools is built into Apple Silicon Macs and runs many checks on-device, but routes heavier requests to Apple’s Private Cloud Compute servers and is limited to Apple hardware.',
      'Iris runs every check 100% locally on both Mac and Windows, shows word-by-word diffs before anything changes, lets you save custom tones and protected words, and never escalates to a cloud server.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Apple Writing Tools'],
              rows: [
                [
                  'Where your writing is processed',
                  'Always on your computer (Apple MLX on Mac, GGUF on Windows). Never escalates to a server.',
                  'On-device first; Apple says more complex requests use its Private Cloud Compute servers.',
                ],
                [
                  'Without internet',
                  'Works offline for every check after a one-time model download during setup.',
                  'On-device proofreading works offline; requests requiring Private Cloud Compute need internet.',
                ],
                [
                  'Diff & voice control',
                  'Marks every change with strikethrough and highlight before replacing; leaves casual “hey”, names, @mentions, links and emoji alone.',
                  'Rewrites or proofreads in Apple’s popover without a custom protected-word list or per-app default tones.',
                ],
                [
                  'Custom tones & rules',
                  'Fix, Professional, Friendly, Shorter, Clearer, Funny, plus custom tones and plain-English rules per app.',
                  'Proofread, Friendly, Professional, Concise, or a one-off Describe Your Change prompt.',
                ],
                [
                  'Computers & devices',
                  'Mac (Apple Silicon, macOS 15+) and Windows 10 or 11 (64-bit, beta).',
                  'Apple Silicon Macs, compatible iPhones and iPads only. No Windows.',
                ],
                [
                  'Source code & price',
                  'Free forever, open source under the GPL-3.0 license.',
                  'Included free with compatible Apple devices; closed source.',
                ],
              ],
            },
          },
          {
            p: 'Apple’s details come from the [Apple Intelligence overview](https://www.apple.com/apple-intelligence/) and Apple Security Engineering’s [Private Cloud Compute documentation](https://security.apple.com/blog/private-cloud-compute/), checked on 7 December 2026.',
          },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You want a strict guarantee that nothing you type ever escalates off-device, even on long drafts.',
              'You want to see every fix marked side-by-side and keep your casual voice, jargon, product names and @mentions untouched.',
              'You want reusable custom tones and default tones per app (like Professional in Mail, Friendly in Messages).',
              'You work across both a Mac and a Windows PC, or write in Hinglish and want natural English back.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'You need proofreading on iPhone or iPad. Iris is for Mac and Windows desktops only.',
              'You mainly want Apple Intelligence features beyond grammar and tone, such as document summaries, Mail Priority Messages, or Siri integration.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Apple Writing Tools work completely offline?', a: 'Apple runs simpler proofreading on-device, but routes more complex requests to Apple’s Private Cloud Compute servers, which require an internet connection. Iris runs every check locally with zero cloud fallback.' },
      { q: 'Can I use Iris alongside Apple Writing Tools on macOS 15?', a: 'Yes. Iris lives in your menu bar and only runs when you press {⌃ ⌥ G} (or double-tap {⌃} for Quick Fix). It does not replace or conflict with macOS system tools.' },
      { q: 'Why install Iris if my Mac already has Writing Tools?', a: 'Iris gives you word-level diffs before replacing text, a list of words it never changes, which it offers to add to when you change one back, custom per-app tones, Hinglish-to-English translation, open-source code, and the same workflow on Windows.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Apple Intelligence overview (read 7 December 2026)', href: 'https://www.apple.com/apple-intelligence/' },
      { label: 'Apple Security Research: Private Cloud Compute (read 7 December 2026)', href: 'https://security.apple.com/blog/private-cloud-compute/' },
    ],
  },

  {
    slug: 'iris-vs-harper',
    category: 'comparison',
    published: '2026-12-07',
    title: 'Iris vs Harper: local AI vs rule-based offline grammar checkers · Iris',
    description:
      'Both Iris and Harper are free, open-source and 100% offline. Harper is a fast Rust rule engine for editors and browsers; Iris runs a local AI model system-wide to fix grammar, rewrite tone and translate Hinglish.',
    h1: ['Iris vs', 'Harper'],
    short: 'Iris vs Harper',
    cover: { art: { kind: 'Learns your words', look: 'tan' }, ghost: ['VS', 'RUST'], tone: 'tan' },
    answer: [
      'Iris and Harper are both free, open-source grammar checkers that run 100% locally on your computer with no cloud and no account.',
      'Harper is a deterministic, rule-based Rust engine built for sub-10ms proofreading in code editors and browsers without AI; Iris runs an on-device language model across any Mac or Windows app so it can also rewrite tone and translate Hinglish into English.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Harper'],
              rows: [
                [
                  'How it works',
                  'On-device AI model (Apple MLX on Mac, GGUF on Windows). Understands full sentence context.',
                  'Deterministic rule-based engine written in Rust. No AI or LLM.',
                ],
                [
                  'Tone rewriting',
                  'Professional, Friendly, Shorter, Clearer, Funny, plus custom tones and rules per app.',
                  'Grammar, spelling and phrasing checks only; not a tone rewriter.',
                ],
                [
                  'Speed & disk size',
                  'Quick Fix in ~0.3s; one-time model download (444 MB to 4.8 GB depending on quality).',
                  'Instant rule checks (milliseconds) with a tiny footprint and no model download.',
                ],
                [
                  'Where it works',
                  'System-wide shortcut ({⌃ ⌥ G}) in any Mac or Windows app with a text box. No extensions needed.',
                  'Browser extensions (Chrome, Firefox, Edge), editors (VS Code, Obsidian, Neovim, Zed) and a macOS app.',
                ],
                [
                  'Hinglish & other languages',
                  'Turns Hinglish and Hindi into natural English in place.',
                  'Built for English dialects (US, UK, Canadian, Australian, Indian); no translation.',
                ],
                [
                  'Privacy & license',
                  '100% offline, no account, GPL-3.0 license.',
                  '100% offline, no account, Apache-2.0 license.',
                ],
              ],
            },
          },
          {
            p: 'Harper’s details come from the [Harper website](https://writewithharper.com/) and the [Automattic/harper GitHub repository](https://github.com/Automattic/harper), checked on 7 December 2026.',
          },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You want both grammar fixes and tone rewriting (Professional, Friendly, Shorter, Clearer, Funny, or custom tones) completely offline.',
              'You want one keyboard shortcut that works in Slack, Mail, Outlook, Word, Notes and browsers without installing separate extensions.',
              'You sometimes think in Hinglish or Hindi and want natural English back inside the box you’re typing in.',
              'You want context-aware phrasing fixes that rule engines miss, while still leaving names, @mentions and casual style alone.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'You write mostly in VS Code, Neovim, Zed or Obsidian and want live inline underlines as you type with near-zero RAM and disk usage — Harper shines there.',
              'You want a strictly deterministic, non-AI linter with zero language model download.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Are both Iris and Harper truly offline?', a: 'Yes. Neither sends your writing to a cloud server, and neither requires an account. Iris downloads its local AI model once during setup; Harper uses a compiled Rust rule engine.' },
      { q: 'Can I use Harper in my editor and Iris everywhere else?', a: 'Yes. Many developers use Harper as a language server inside VS Code or Obsidian for live squiggles, and press {⌃ ⌥ G} in Iris when polishing emails, Slack replies or shifting tone.' },
      { q: 'Which catches more nuanced phrasing issues?', a: 'Because Iris runs an on-device language model, it handles context-heavy grammar, tone shifts and Hinglish-to-English rewrites that deterministic rules cannot. Harper is faster and lighter for mechanical typos and code comments.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Harper website (read 7 December 2026)', href: 'https://writewithharper.com/' },
      { label: 'Automattic/harper on GitHub (read 7 December 2026)', href: 'https://github.com/Automattic/harper' },
    ],
  },

  {
    slug: 'iris-vs-languagetool',
    category: 'comparison',
    published: '2026-12-07',
    title: 'Iris vs LanguageTool: offline grammar checking without Docker · Iris',
    description:
      'LanguageTool’s official Mac and Windows apps send text to its cloud unless you self-host a local Java/Docker server. Iris runs locally out of the box with free AI tone rewriting and no account.',
    h1: ['Iris vs', 'LanguageTool'],
    short: 'Iris vs LanguageTool',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['VS', 'LOCAL'], tone: 'khaki' },
    answer: [
      'LanguageTool’s core engine is open source (LGPL-2.1) and checks 25+ languages, but its official Mac, Windows and browser apps process your text in the cloud unless you set up and run a local Java or Docker server yourself.',
      'Iris runs its AI locally on your computer out of the box—no server setup, no account and no paid tier—with full tone rewriting included free forever.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'LanguageTool'],
              rows: [
                [
                  'Default privacy',
                  '100% local on your computer from the first launch. Nothing is uploaded.',
                  'Official web, browser and desktop apps transmit text to LanguageTool’s cloud servers.',
                ],
                [
                  'Offline setup',
                  'Install the app, download the local model once in setup, and use offline anywhere.',
                  'Requires self-hosting the open-source HTTP server via Java or Docker and configuring compatible clients.',
                ],
                [
                  'Price & AI rewrites',
                  'Free forever on Mac and Windows, including all built-in and custom tone rewrites.',
                  'Freemium: free tier has character limits; Premium subscription unlocks full style checks and AI paraphrasing.',
                ],
                [
                  'Languages corrected',
                  'Built for English; translates Hinglish and Hindi into English.',
                  'Natively checks grammar and spelling in 25+ languages (including German, French, Spanish, Dutch and Portuguese).',
                ],
                [
                  'Open source scope',
                  'Entire desktop app is open source under the GPL-3.0 license.',
                  'Core rule engine is open source (LGPL-2.1); cloud AI rewrites and premium rules are proprietary.',
                ],
              ],
            },
          },
          {
            p: 'LanguageTool’s details come from the [LanguageTool website](https://languagetool.org/), its [privacy policy](https://languagetool.org/legal/privacy), its [Premium page](https://languagetool.org/premium), the [local HTTP server documentation](https://dev.languagetool.org/http-server) and the [languagetool-org/languagetool repository](https://github.com/languagetool-org/languagetool), checked on 7 December 2026.',
          },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You want true offline privacy on Mac or Windows without managing Java, Docker containers or localhost endpoints.',
              'You want free tone rewriting (Professional, Friendly, Shorter, Clearer, Funny or custom) with no character caps or Premium paywall.',
              'You write in English (or Hinglish into English) across Slack, Mail, Outlook, Word and browsers with one shortcut.',
              'You prefer clean fixes shown on demand rather than red underlines following every keystroke.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'You need native grammar and spelling corrections in German, French, Spanish, Portuguese or other non-English languages — LanguageTool supports 25+ languages natively.',
              'You want live as-you-type inline underlines inside browser text fields.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does LanguageTool work offline by default?', a: 'No. LanguageTool’s official desktop apps and browser extensions send text to its cloud servers by default. Offline use requires running the open-source LanguageTool HTTP server locally via Java or Docker, which also excludes cloud-only AI rewrites.' },
      { q: 'Does Iris have a character limit or paid plan?', a: 'No. Iris is free forever on Mac and Windows with no character paywall, no subscription and no account.' },
      { q: 'Which should I pick for non-English grammar checking?', a: 'Pick LanguageTool if you need corrections in German, French, Spanish or 20+ other languages. Pick Iris if your output is English (including translating Hinglish or Hindi into English locally).' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'LanguageTool website (read 7 December 2026)', href: 'https://languagetool.org/' },
      { label: 'LanguageTool privacy policy (read 7 December 2026)', href: 'https://languagetool.org/legal/privacy' },
      { label: 'LanguageTool Premium (read 7 December 2026)', href: 'https://languagetool.org/premium' },
      { label: 'LanguageTool local HTTP server docs (read 7 December 2026)', href: 'https://dev.languagetool.org/http-server' },
      { label: 'languagetool-org/languagetool on GitHub (read 7 December 2026)', href: 'https://github.com/languagetool-org/languagetool' },
    ],
  },

  {
    slug: 'best-offline-grammar-checkers',
    category: 'comparison',
    published: '2026-12-07',
    title: 'Best free offline grammar checkers for Mac and Windows (2026) · Iris',
    description:
      'A sourced comparison of the best free offline grammar checkers that keep your writing off the cloud: Iris, Harper, self-hosted LanguageTool and Apple Writing Tools.',
    h1: ['Best offline', 'grammar checkers'],
    short: 'Best offline grammar checkers',
    cover: { art: { kind: 'stickers', look: 'pink' }, ghost: ['NO', 'CLOUD'], tone: 'pink' },
    answer: [
      'The best free offline grammar checkers in 2026 fall into four distinct categories: Iris for system-wide local AI grammar and tone rewriting on Mac and Windows, Harper for instant rule-based linting in code editors and browsers, self-hosted LanguageTool for 25+ languages, and Apple Writing Tools for built-in Apple convenience.',
      'Unlike cloud assistants such as Grammarly, local tools let you check confidential emails, manuscripts and work drafts without uploading your keystrokes to third-party servers.',
    ],
    sections: [
      {
        heading: 'The four best offline options',
        blocks: [
          {
            compare: {
              head: ['', 'How it runs offline', 'Best fit'],
              rows: [
                [
                  'Iris',
                  '100% local AI model (MLX on Mac, GGUF on Windows) after a one-time setup download. Free, open source (GPL-3.0), no account.',
                  'Writing in any Mac or Windows app (Slack, Mail, Outlook, Word, Notes) with word-level diffs, custom tones and Hinglish-to-English.',
                ],
                [
                  'Harper',
                  '100% local Rust rule engine (no AI, no model download). Free, Apache-2.0 open source, no account.',
                  'Developers and writers who want sub-10ms live underlines in VS Code, Obsidian, Neovim, Zed or browsers.',
                ],
                [
                  'LanguageTool (self-hosted)',
                  'Open-source LGPL-2.1 rule engine run locally via Java or Docker HTTP server (cloud AI features excluded).',
                  'Technical users who need offline grammar checks in 25+ non-English languages (German, French, Spanish, etc.).',
                ],
                [
                  'Apple Writing Tools',
                  'Built into Apple Silicon Macs; simple checks run on-device, heavier requests escalate to Private Cloud Compute.',
                  'Apple-only users who want built-in proofreading on Mac, iPhone and iPad without installing another app.',
                ],
              ],
            },
          },
          {
            p: 'Read the individual side-by-sides: [Iris vs Grammarly](/iris-vs-grammarly/), [Iris vs Apple Writing Tools](/iris-vs-apple-writing-tools/), [Iris vs Harper](/iris-vs-harper/) and [Iris vs LanguageTool](/iris-vs-languagetool/).',
          },
        ],
      },
      {
        heading: 'How to choose quickly',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Need offline grammar + tone rewriting across every Mac or Windows app with zero setup hassle? Pick [Iris](/offline-grammar-checker/).',
              'Need ultra-fast, zero-AI linting inside VS Code, Obsidian or Chrome? Pick Harper.',
              'Need offline corrections in German, French, Spanish or another non-English language and don’t mind Docker/Java? Self-host LanguageTool.',
              'Need mobile proofreading on iPhone or iPad and accept Apple’s Private Cloud Compute fallback? Use Apple Writing Tools.',
            ],
          },
        ],
      },
      {
        heading: 'Why cloud grammar checkers are a risk for private drafts',
        art: { kind: 'Leaves things alone', look: 'sky' },
        blocks: [
          {
            p: 'Cloud grammar checkers transmit every sentence you check to remote servers. Grammarly’s [privacy policy](https://www.grammarly.com/privacy-policy) (effective 16 November 2026) notes that user content may be used to train AI models unless you adjust the training control in account settings.',
          },
          {
            p: 'With a local tool like Iris or Harper, nothing leaves your machine at the network layer — which makes offline checking safe for client NDAs, unpublished research, legal notes, medical drafts and company computers where online AI tools are blocked.',
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Which free offline grammar checker works on both Mac and Windows?', a: 'Iris runs locally on both Apple Silicon Macs (macOS 15+) and Windows 10 or 11 (64-bit, beta) with one system-wide shortcut. Harper also supports Mac and Windows via browsers, editors and binaries, and LanguageTool can be self-hosted on either OS.' },
      { q: 'Can an offline grammar checker rewrite tone like Grammarly?', a: 'Rule-based offline tools like Harper and self-hosted LanguageTool only catch grammar and spelling rules. Iris runs a local language model on your computer so it can also rewrite text as Professional, Friendly, Shorter, Clearer, Funny or custom tones completely offline.' },
      { q: 'Do offline grammar checkers require creating an account?', a: 'Iris, Harper and self-hosted LanguageTool all work with zero account, no subscription and no trial.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Grammarly privacy policy (read 7 December 2026)', href: 'https://www.grammarly.com/privacy-policy' },
      { label: 'Harper website (read 7 December 2026)', href: 'https://writewithharper.com/' },
      { label: 'LanguageTool local HTTP server docs (read 7 December 2026)', href: 'https://dev.languagetool.org/http-server' },
      { label: 'Apple Security Research: Private Cloud Compute (read 7 December 2026)', href: 'https://security.apple.com/blog/private-cloud-compute/' },
    ],
  },
];

export const guides: Guide[] = [...coreGuides, ...moreGuides, ...askedGuides, ...rivalGuides];
