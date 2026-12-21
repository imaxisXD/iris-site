// Guides for the way people now ask: phrases lifted from Google's autocomplete (read 16 December
// 2026) for searches no other guide answered yet: "open source grammarly alternative",
// "make my email sound professional", "local ai grammar checker" / "ollama grammar checker".
// Imported and merged into `guides` in src/guides.ts. Same rule as the rest: a claim without a
// source doesn't go on a guide.
import type { Block, Guide } from './guides';

const readme = 'https://github.com/imaxisXD/iris#readme';
const site = { label: 'Iris website (iris.imabhishek.fyi)', href: '/' };
const readmeSource = { label: 'Iris README on GitHub', href: readme };
const repoSource = { label: 'Iris source code on GitHub (GPL-3.0 license)', href: 'https://github.com/imaxisXD/iris' };
const modelSource = { label: 'Iris’s models on Hugging Face (Apache 2.0)', href: 'https://huggingface.co/ImAXISOG' };
const requirements: Block = { needs: true };
const checked = { iso: '2026-12-16', words: '16 December 2026' };

export const askedGuides: Guide[] = [
  {
    slug: 'open-source-grammarly-alternative',
    category: 'comparison',
    published: '2026-12-16',
    checked,
    title: 'Open source Grammarly alternative for Mac and Windows · Iris',
    description:
      'Iris is a free, open source Grammarly alternative on GitHub (GPL-3.0). It fixes grammar and rewrites tone in any Mac or Windows app with a local AI model: no account, no cloud.',
    h1: ['An open source', 'Grammarly alternative'],
    short: 'Open source Grammarly alternative',
    cover: { art: { kind: 'Leaves things alone', look: 'versus' }, ghost: ['OPEN', 'SOURCE'], tone: 'khaki' },
    answer: [
      'Iris is a free, open source Grammarly alternative for Mac and Windows: its code is on GitHub under the GPL-3.0 license, and it fixes grammar and rewrites tone in any app with one shortcut, {⌃ ⌥ G}.',
      'Its AI model runs on your own computer, so there is no account, no subscription and no cloud: what you type never leaves it.',
    ],
    sections: [
      {
        heading: 'What open source means here',
        blocks: [
          {
            list: [
              'The whole app is on [GitHub](https://github.com/imaxisXD/iris) under the GPL-3.0 license: read it, build it, fork it.',
              'The README explains how to build Iris yourself on a Mac, and a copy built that way updates itself from your checkout.',
              'Iris’s models are trained from Google’s Gemma 4 and Alibaba’s Qwen 3.5. They’re on [Hugging Face](https://huggingface.co/ImAXISOG) under the Apache 2.0 license.',
              'No analytics, no crash reporting and no account. The only network requests are the one-time model download, a quiet update check that sends no user data, and an update if you choose one.',
            ],
          },
        ],
      },
      {
        heading: 'Open source grammar checkers compared',
        blocks: [
          {
            compare: {
              head: ['', 'License and how it runs', 'Best fit'],
              rows: [
                [
                  'Iris',
                  'GPL-3.0. A local AI model on your Mac or Windows PC after a one-time download. No account.',
                  'Grammar, spelling and tone rewrites in any app with a text box: Slack, Mail, Outlook, Word, your browser.',
                ],
                [
                  'Harper',
                  'Apache-2.0. A rule engine in Rust, no AI and no model download.',
                  'Instant underlines inside code editors, Obsidian and browsers.',
                ],
                [
                  'LanguageTool (self-hosted)',
                  'LGPL-2.1 core, run yourself as a local Java or Docker server (its cloud AI features aren’t included).',
                  'Rule-based checks in 25+ languages, for people happy to run a server.',
                ],
              ],
            },
          },
          { p: 'Side by side: [Iris vs Harper](/iris-vs-harper/), [Iris vs LanguageTool](/iris-vs-languagetool/), and every offline option in [Best offline grammar checkers](/best-offline-grammar-checkers/).' },
        ],
      },
      {
        heading: 'What it does that a rule engine can’t',
        art: { kind: 'Learns your words', look: 'tan' },
        blocks: [
          { p: 'Fix corrects spelling, grammar and punctuation and keeps your voice, even your casual “hey”. Press Tab for a tone: Professional, Friendly, Shorter, Clearer, Funny, or one you write yourself.' },
          { p: 'Every fix is marked before anything changes, and nothing is replaced until you press Return. @mentions, links, emoji and the words you add are never touched. More in [Iris vs Grammarly](/iris-vs-grammarly/).' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is Iris really open source?', a: 'Yes. Iris’s code is public on GitHub under the GPL-3.0 license. Its models are trained from Google’s Gemma 4 and Alibaba’s Qwen 3.5, and are public under the Apache 2.0 license.' },
      { q: 'Is it free, or is open source just the free tier?', a: 'It’s all free: no trial, no subscription, no account and no limit on tone rewrites. There is no paid version.' },
      { q: 'Can I build it from source?', a: 'Yes, on a Mac. The README on GitHub lists what you need and the commands to build it, and a copy built from a checkout updates itself from that checkout.' },
      { q: 'Does it work on Windows?', a: 'Yes, as a beta, on Windows 10 or 11 (64-bit), with the same panel and tones.' },
    ],
    sources: [
      site,
      readmeSource,
      repoSource,
      modelSource,
      { label: 'Harper GitHub repository (Apache-2.0, read 16 December 2026)', href: 'https://github.com/Automattic/harper' },
      { label: 'LanguageTool local HTTP server docs (read 7 December 2026)', href: 'https://dev.languagetool.org/http-server' },
    ],
  },

  {
    slug: 'make-email-sound-professional',
    category: 'workflow',
    published: '2026-12-16',
    checked,
    title: 'Make your email sound professional, free, in any app · Iris',
    description:
      'Write the email the way you’d say it, press one shortcut, and Iris rewrites it in a professional tone right in Gmail, Outlook, Mail or Slack. Free, offline, no pasting into ChatGPT.',
    h1: ['Make your email', 'sound professional'],
    short: 'Make an email sound professional',
    cover: { art: { kind: 'Leaves things alone', look: 'sky' }, ghost: ['PRO', 'TONE'], tone: 'sky' },
    answer: [
      'To make an email sound professional with Iris, write it the way you’d say it, press {⌃ ⌥ G}, then press Tab to Professional: Iris rewrites it right in Gmail, Outlook, Mail or Slack, and keeps everything you said.',
      'It’s free with no limit, shows every change before anything is replaced, and runs on your own computer, so the email never goes to a chatbot.',
    ],
    sections: [
      {
        heading: 'Before and after',
        blocks: [
          {
            example: {
              from: 'hey, sorry for the late reply. numbers arent ready yet, can we push the review to thursday? ill send them by wed eod',
              to: 'Hi, apologies for the late reply. The numbers aren’t ready yet. Could we move the review to Thursday? I’ll send them by the end of Wednesday.',
            },
          },
          { p: 'Same message, same facts: the day, the deadline and the ask all stay. Professional changes how it sounds, not what it says.' },
        ],
      },
      {
        heading: 'How to do it',
        art: { kind: 'Learns your words', look: 'khaki' },
        blocks: [
          {
            list: [
              'Write your email in Gmail, Outlook, Apple Mail, Slack or any other app with a text box.',
              'Press {⌃ ⌥ G}. Iris opens on Fix, which only corrects spelling, grammar and punctuation.',
              'Press Tab until you reach Professional. Every change is marked so you can read it first.',
              'Press Return to put it in, or {⌘ Z} to take it back.',
            ],
          },
          { p: 'Want Mail to always open on Professional? Set a tone for each app in Settings › Apps.' },
        ],
      },
      {
        heading: 'Why not paste it into ChatGPT?',
        plate: 'pink',
        blocks: [
          {
            list: [
              'No switching tabs, no prompt and no copy-pasting back: it happens in the box you’re typing in.',
              'Names, @mentions, links, email addresses and the words you add stay exactly as you wrote them.',
              'The model runs on your computer. A client email, an HR note or a salary conversation never leaves it.',
              'Free forever, with no account and no daily limit.',
            ],
          },
        ],
      },
      {
        heading: 'Other tones for other emails',
        blocks: [
          { p: 'Friendly for a warm follow-up, Shorter when it rambles, Clearer when it’s muddled, Funny for the team thread, or a tone you write yourself in plain English. Writing in Hinglish or Spanish first? See [Hinglish to a professional email](/hinglish-to-professional-email/) and [Spanglish to English](/spanglish-to-english/).' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Will it change what I said?', a: 'No. A tone keeps everything you said: your facts, dates, names and asks. You see every change marked before anything is replaced, and nothing changes until you press Return.' },
      { q: 'Does it work in Gmail in the browser?', a: 'Yes. Iris works in any app with a text box, including Gmail and Outlook in Chrome, Safari or Edge. No browser extension needed.' },
      { q: 'Is it really free?', a: 'Yes. No trial, no subscription, no account and no limit on rewrites. Iris is open source under the GPL-3.0 license.' },
      { q: 'Will it make me sound like AI?', a: 'Fix keeps your own voice and only corrects mistakes. Professional is there when you want it. See [fix your grammar without sounding like AI](/fix-grammar-without-sounding-like-ai/).' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'local-ai-grammar-checker',
    category: 'privacy',
    published: '2026-12-16',
    checked,
    title: 'Local AI grammar checker: a private LLM, no Ollama setup · Iris',
    description:
      'Iris is a local AI grammar checker for Mac and Windows: its own models, trained for grammar and tone, run on your computer. No Ollama, no prompts, no API key, and your text never leaves.',
    h1: ['A local AI', 'grammar checker'],
    short: 'Local AI grammar checker',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['LOCAL', 'AI'], tone: 'tan' },
    answer: [
      'Iris is a free local AI grammar checker for Mac and Windows: language models trained for grammar and tone run on your own computer, with MLX on a Mac and as GGUF on Windows.',
      'There is nothing to wire up: no Ollama, no prompt and no API key. Press {⌃ ⌥ G} in any app and your text is fixed without leaving your computer.',
    ],
    sections: [
      {
        heading: 'What runs on your computer',
        blocks: [
          {
            list: [
              'Iris’s own models, trained from Google’s Gemma 4 and Qwen 3.5 on thousands of worked examples of Fix and each tone, so Fix leaves the rest of your message alone and a tone keeps everything you said.',
              'On a Mac they run with Apple’s MLX; on Windows, as GGUF. Setup downloads the one that suits your computer, once, from Hugging Face.',
              'Iris picks the model for your memory: on a Mac, 8 GB runs the lighter model and 16 GB or more runs Best quality. You can switch in Settings › Model & memory.',
              'Iris frees the model’s memory by itself when you haven’t used it for a while.',
            ],
          },
        ],
      },
      {
        heading: 'Versus running a model yourself',
        art: { kind: 'Leaves things alone', look: 'sky' },
        blocks: [
          {
            compare: {
              head: ['', 'A general model you run yourself', 'Iris'],
              rows: [
                ['Setup', 'Install a runner, pick a model, write and tune a prompt.', 'Allow it to read the text box, download the model, try it on a practice sentence.'],
                ['Getting text in and out', 'Copy, paste into a chat or script, copy back.', 'Press {⌃ ⌥ G} in the text box; Return puts the fix in.'],
                ['Names, @mentions, links, code', 'Up to the model and your prompt.', 'Swapped for placeholders before the model sees the text; if an answer drops one, Iris keeps your text.'],
                ['Seeing what changed', 'Compare it yourself.', 'Every fix marked before anything changes.'],
              ],
            },
          },
        ],
      },
      {
        heading: 'Private because it’s local',
        plate: 'pink',
        blocks: [
          { p: 'Iris reads the text box you’re typing in only when you press its keys, and the model runs on your computer. No cloud, no account, no analytics. After setup it works without Wi-Fi.' },
          { p: 'That makes it a fit for text you can’t send to an online AI tool. See [Confidential work & NDAs](/grammar-checker-for-confidential-work/) and [how to check grammar offline](/how-to-check-grammar-offline/).' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Which model does Iris use?', a: 'Iris’s own models, trained for its jobs (Fix and the tones) from Google’s Gemma 4 and Qwen 3.5. They run with MLX on a Mac and as GGUF on Windows.' },
      { q: 'Do I need Ollama or LM Studio?', a: 'No. Iris brings its own model and runs it itself. Setup downloads it once; there’s nothing else to install or configure.' },
      { q: 'Does it need the internet?', a: 'Once, to download the model during setup. After that it checks your writing offline. It also looks for updates in the background, which you can turn off in Settings › Updates.' },
      { q: 'How much memory and disk does it need?', a: 'On a Mac, 8 GB of memory works and 16 GB or more gets Best quality; the model takes 444 MB to 4.8 GB. On Windows, 4 GB works, 8 GB for Fast and 16 GB or more for Best quality; 471 MB to 4.6 GB.' },
    ],
    sources: [site, readmeSource, repoSource, modelSource, { label: 'MLX Swift by Apple on GitHub', href: 'https://github.com/ml-explore/mlx-swift' }],
  },
];
