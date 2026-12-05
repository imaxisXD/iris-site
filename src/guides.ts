// The guides: one page each, for the questions people ask an assistant before they find Iris.
// Each is data, rendered by Guide.tsx and written to dist/<slug>/index.html by build.mjs.
//
// Every fact here comes from Iris's own pages (this site and the README at
// github.com/imaxisXD/iris) or, for Grammarly, from Grammarly's own pages, read on the date in
// `checked`. A claim without a source doesn't go on a guide. Words between [ and ](…) are links,
// and keys between { and } are keycaps (KeyRow, which shows Windows' keys on Windows).

import type { FactLook } from './Backdrop';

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
};

/** When these pages were last checked against their sources. */
export const checked = { iso: '2026-12-05', words: '5 December 2026' };

const readme = 'https://github.com/imaxisXD/iris#readme';
const site = { label: 'Iris website (iris.imabhishek.fyi)', href: '/' };
const readmeSource = { label: 'Iris README on GitHub', href: readme };

const requirements: Block = { needs: true };

export const guides: Guide[] = [
  {
    slug: 'offline-grammar-checker',
    title: 'A free offline grammar checker that keeps your writing on your computer · Iris',
    description:
      'Iris is a free grammar checker for Mac and Windows that runs its AI on your computer. What you type never leaves it, it works without Wi-Fi after a one-time download, and it needs no account.',
    h1: ['An offline', 'grammar checker'],
    short: 'Offline grammar checker',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['OFF', 'LINE'], tone: 'tan' },
    answer: [
      'Iris is a free grammar checker for Mac and Windows that runs its AI directly on your computer, so nothing you type ever leaves it.',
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
          { p: 'Names, @mentions, links and emoji stay untouched, and so do the words you tell Iris never to change. Change a word back once and Iris remembers it.' },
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
      { q: 'Is Iris really free?', a: 'Yes. Free forever on Mac and Windows: no trial, no subscription and no account. Iris is open source under the MIT license.' },
      { q: 'Does anything I type leave my computer?', a: 'No. The model runs on your computer. Nothing you type goes to the cloud, and nobody tracks you.' },
      { q: 'Does it need the internet at all?', a: 'Once, during setup, to download its model. After that it checks your writing offline. It also looks for updates in the background, which you can turn off.' },
      { q: 'Does it check other languages?', a: 'Iris is built for English. Write in Hindi, Hinglish, Spanish or another language and Fix translates it into English, with your original shown underneath. It doesn’t correct the other language.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'iris-vs-grammarly',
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
                ['Source code', 'Open source, MIT license.', 'Not stated on the Grammarly pages we read.'],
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
              'You need corrections in a language other than English. Iris is built for English and translates other languages into English rather than correcting them.',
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
    title: 'Turn Hinglish into natural English in any app · Iris',
    description:
      'Write in Hinglish, Hindi or another language and Iris turns it into natural English in the app you’re typing in, with your original underneath. Free, and it runs on your computer.',
    h1: ['Hinglish into', 'natural English'],
    short: 'Hinglish to English',
    cover: { art: { kind: 'Any language in', look: 'pink' }, ghost: ['HIN', 'GLISH'], tone: 'khaki' },
    answer: [
      'Iris turns a message you write in Hinglish, Hindi, Spanish or another language into natural English, right in the app you’re typing in, and shows your original underneath so you can check it reads right.',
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
      { q: 'Which languages can I write in?', a: 'Hindi, Hinglish (Hindi in English letters), Spanish or another language. Iris gives it back in English, with your original shown underneath.' },
      { q: 'Does Iris correct my Hindi?', a: 'No. Iris is built for English. It translates other languages into English rather than correcting them.' },
      { q: 'Is it free?', a: 'Yes. Free forever on Mac and Windows, with no trial, no subscription and no account.' },
    ],
    sources: [site, readmeSource],
  },
];
