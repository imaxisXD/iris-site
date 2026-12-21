// The two Mac grammar apps closest to Iris: Refine and Meboki, both running a model on the
// person's own Mac. Imported and merged into `guides` in src/guides.ts. Same rule as the rest: a
// claim without a source doesn't go on a guide. Their words are quoted from their own pages, and
// what they do better than Iris is said as plainly as what Iris does better.
import type { Block, Guide } from './guides';

const site = { label: 'Iris website (iris.imabhishek.fyi)', href: '/' };
const readmeSource = { label: 'Iris README on GitHub', href: 'https://github.com/imaxisXD/iris#readme' };
const licenseSource = { label: 'Iris license, GPL-3.0, on GitHub', href: 'https://github.com/imaxisXD/iris/blob/main/LICENSE' };
const requirements: Block = { needs: true };
const checked = { iso: '2026-12-22', words: '22 December 2026' };
const read = (label: string, href: string) => ({ label: `${label} (read ${checked.words})`, href });

export const rivalGuides: Guide[] = [
  {
    slug: 'iris-vs-refine',
    category: 'comparison',
    published: checked.iso,
    checked,
    title: 'Refine alternative: Iris vs Refine, offline grammar compared · Iris',
    description:
      'Iris and Refine both check your grammar with AI on your own computer. Refine is a Mac app with 38 languages and checks as you type. Iris is free with every feature, open source, and runs on Mac and Windows.',
    h1: ['Iris vs', 'Refine'],
    short: 'Iris vs Refine',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['VS', 'LOCAL'], tone: 'sky' },
    answer: [
      'Iris and Refine both run their AI on your own computer, work offline and need no account. Refine is a Mac app that checks as you type in 38 languages; grammar and fluency checks are free, and its other features need a one-time license, $38 for one Mac.',
      'Iris is free with every feature, open source, and runs on Mac and Windows. It’s built for English and checks when you press its keys.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Refine'],
              rows: [
                ['Where your writing is processed', 'On your computer, always. There’s no cloud option.', '“By default, grammar checking and AI processing happen locally using offline models.” You can also connect an outside AI provider with your own key.'],
                ['Price', 'Free, with every feature.', 'Grammar and fluency checks are free. “Everything else is free for 7 days with no account, then a one-time license: $38 for 1 Mac or $68 for 3 Macs, no subscription.”'],
                ['Computers', 'Mac with Apple Silicon (macOS 15+), and Windows 10 or 11 (beta).', 'Mac, macOS 14 or later. Its site has a waitlist for Windows and Linux.'],
                ['Languages', 'English. Fix also turns Hindi and Hinglish into English.', '“38 languages and 61 regional varieties.”'],
                ['When it checks', 'When you press {⌃ ⌥ G}, or with Quick Fix, which replaces the text straight away.', 'As you type, or only when you press your shortcut.'],
                ['Tones', 'Professional, Friendly, Shorter, Clearer, Funny, and ones you write yourself, in the box you’re typing in.', 'Rewrites in its Floating Editor, “with presets like Professional or Concise”.'],
                ['Reasons for each fix', 'Not yet. Every change is marked, but not explained.', '“Every suggestion shows the rule it’s based on.”'],
                ['What the app sends its maker', 'No analytics and no crash reports. It checks a small version file on GitHub, which you can turn off.', 'Its policy lists “anonymous crash reports when errors occur, a minimal launch ping to understand our user base size, and optional answers you choose to submit in the setup survey.” It says it doesn’t collect your writing.'],
                ['Source code', 'Open source, GPL-3.0.', 'Not stated on the Refine pages we read.'],
              ],
            },
          },
          { p: 'Refine’s quotes are from its [home page](https://refine.sh/), [pricing page](https://refine.sh/pricing), [supported languages](https://refine.sh/supported-languages) and [privacy policy](https://refine.sh/privacy-policy), read on 22 December 2026.' },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You use Windows, or both a Mac and a Windows PC.',
              'You want to change the tone of a message as well as fix it, without paying.',
              'You want an app that sends its maker nothing at all, and whose code you can read.',
              'You’d rather nothing marked up your writing until you ask for it.',
              'You think in Hindi or Hinglish and want English in the box you’re typing in.',
            ],
          },
        ],
      },
      {
        heading: 'Pick Refine if',
        blocks: [
          {
            list: [
              'You write in a language other than English. Refine checks 38; Iris corrects only English.',
              'You want mistakes shown as you type. Iris waits for its keys.',
              'You want to know the rule behind each fix. Iris doesn’t explain its fixes yet.',
              'Your Mac runs macOS 14. Iris needs macOS 15 or later.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is there a free alternative to Refine?', a: 'Yes. Iris is free with every feature, including tones, on Mac and Windows, with no trial and no account. Refine’s own grammar and fluency checks are free too; its other features need a one-time license after 7 days.' },
      { q: 'Is there a Refine for Windows?', a: 'Not on 22 December 2026: Refine’s site has a waitlist for Windows and Linux. Iris runs on Windows 10 and 11 today, as a beta.' },
      { q: 'Do Iris and Refine both work offline?', a: 'Yes. Both run a model on your computer and work without the internet once it’s downloaded.' },
      { q: 'Does Refine send my writing anywhere?', a: 'Refine says it checks your writing on your Mac by default and doesn’t collect it. If you connect an outside AI provider with your own key, requests go from your Mac to that provider.' },
    ],
    sources: [
      site,
      readmeSource,
      licenseSource,
      read('Refine home page', 'https://refine.sh/'),
      read('Refine pricing', 'https://refine.sh/pricing'),
      read('Refine supported languages', 'https://refine.sh/supported-languages'),
      read('Refine privacy policy', 'https://refine.sh/privacy-policy'),
    ],
  },

  {
    slug: 'iris-vs-meboki',
    category: 'comparison',
    published: checked.iso,
    checked,
    title: 'Meboki alternative: Iris vs Meboki, open source grammar apps · Iris',
    description:
      'Iris and Meboki are both open source grammar checkers that run an AI model on your own computer. Meboki underlines mistakes as you type on a Mac. Iris also changes tone, and runs on Mac and Windows.',
    h1: ['Iris vs', 'Meboki'],
    short: 'Iris vs Meboki',
    cover: { art: { kind: 'Leaves things alone', look: 'sky' }, ghost: ['OPEN', 'BOTH'], tone: 'khaki' },
    answer: [
      'Iris and Meboki are both open source grammar checkers under the GPL-3.0 license, and both run an AI model on your own computer with no account and no tracking in the app.',
      'Meboki is a Mac app that underlines mistakes as you type; that part needs a $39 license after a 7-day trial, and checking with its shortcut stays free. Iris is free with every feature, runs on Mac and Windows, and can change the tone of a message too.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Meboki'],
              rows: [
                ['Where your writing is processed', 'On your computer, always. There’s no cloud option.', 'On your Mac by default. A cloud model with your own OpenRouter or OpenAI key is optional: “Off by default.”'],
                ['Price', 'Free, with every feature.', '“$39 per licence, for one Mac”, with a 7-day trial. After that a free mode checks any field with the shortcut, and a license adds checking as you type. You can also build it yourself for free.'],
                ['Computers', 'Mac with Apple Silicon (macOS 15+), and Windows 10 or 11 (beta).', '“Meboki runs on Macs only for now”: Apple Silicon, macOS 14 or later. It has a waitlist for Windows, Linux and iOS.'],
                ['Languages', 'English. Fix also turns Hindi and Hinglish into English.', 'US and UK English, “plus German, Dutch, Italian and Spanish in beta”.'],
                ['When it checks', 'When you press {⌃ ⌥ G}, or with Quick Fix, which replaces the text straight away.', 'As you type, with underlines, or when you press its shortcut, which is also {⌃ ⌥ G}.'],
                ['Tones', 'Professional, Friendly, Shorter, Clearer, Funny, and ones you write yourself.', 'Listed on its site as coming next.'],
                ['The model', 'Its own, trained for fixing and tones. Three sizes, a 0.5 to 5 GB download.', 'Gemma 4, Qwen or Llama, a 2.7 to 4.9 GB download. Or Apple’s built-in model on macOS 26, with no download.'],
                ['What the app sends its maker', 'No analytics and no crash reports. It checks a small version file on GitHub, which you can turn off.', '“The app has no account, no analytics and no telemetry.” It checks for updates once a day, which you can turn off.'],
                ['Source code', 'Open source, GPL-3.0.', 'Open source, GPL-3.0.'],
              ],
            },
          },
          { p: 'Meboki’s details are from its [home page](https://meboki.com/), its [privacy policy](https://meboki.com/privacy) and its [README on GitHub](https://github.com/mebokihq/meboki), read on 22 December 2026.' },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You use Windows, or both a Mac and a Windows PC.',
              'You want to rewrite a message as Professional, Friendly or Shorter as well as fix it.',
              'You don’t want to buy a license for any part of it.',
              'You’d rather nothing marked up your writing until you ask for it.',
              'You think in Hindi or Hinglish and want English in the box you’re typing in.',
            ],
          },
        ],
      },
      {
        heading: 'Pick Meboki if',
        blocks: [
          {
            list: [
              'You want mistakes underlined as you type. Iris waits for its keys.',
              'You write in German, Dutch, Italian or Spanish. Meboki checks them in beta; Iris corrects only English.',
              'You’d rather not download a model. On macOS 26, Meboki can use the one built into your Mac.',
              'Your Mac runs macOS 14. Iris needs macOS 15 or later.',
            ],
          },
        ],
      },
      {
        heading: 'If you have both',
        blocks: [
          { p: 'Both apps start out on {⌃ ⌥ G}, so only one of them can answer it. You can change Iris’s keys in Settings › Shortcuts.' },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is Meboki free?', a: 'Partly. Meboki’s full app is free for 7 days. After that, checking with its shortcut stays free, and checking as you type needs a license: $39, paid once, for one Mac. Its source code is free to build yourself. Iris is free with every feature.' },
      { q: 'Does Meboki run on Windows?', a: 'No. On 22 December 2026 its site says “Meboki runs on Macs only for now”, with a waitlist for Windows. Iris runs on Windows 10 and 11 today, as a beta.' },
      { q: 'Are both apps private?', a: 'Yes. Both run a model on your own computer, and neither app has an account or analytics. Meboki can also use a cloud model if you add your own key; Iris has no cloud option.' },
    ],
    sources: [
      site,
      readmeSource,
      licenseSource,
      read('Meboki home page', 'https://meboki.com/'),
      read('Meboki privacy policy', 'https://meboki.com/privacy'),
      read('Meboki README on GitHub', 'https://github.com/mebokihq/meboki'),
    ],
  },
];
