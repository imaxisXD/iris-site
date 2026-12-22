// Additional sourced guides (Phase 1 comparisons + Phase 2 OS, app, privacy & multilingual clusters).
// Imported and merged into `guides` in src/guides.ts. Every external claim cites its official source.
import type { Block, Guide } from './guides';

const readme = 'https://github.com/imaxisXD/iris#readme';
const site = { label: 'Iris website (iris.imabhishek.fyi)', href: '/' };
const readmeSource = { label: 'Iris README on GitHub', href: readme };
const requirements: Block = { needs: true };

export const moreGuides: Guide[] = [
  {
    slug: 'iris-vs-quillbot',
    category: 'comparison',
    published: '2026-12-07',
    title: 'Free QuillBot alternative: Iris vs QuillBot compared · Iris',
    description:
      'QuillBot’s free paraphraser caps submissions at 125 words and processes text in the cloud. Iris runs locally on Mac and Windows with unlimited offline grammar fixes and custom tones.',
    h1: ['Iris vs', 'QuillBot'],
    short: 'Iris vs QuillBot',
    cover: { art: { kind: 'Learns your words', look: 'pink' }, ghost: ['VS', 'FREE'], tone: 'pink' },
    answer: [
      'QuillBot processes your text on its cloud servers and caps its free Paraphraser at 125 words per submission across two modes; Iris runs its AI locally on your computer with no word cap, no account and no subscription.',
      'Both offer desktop apps for Mac and Windows, but Iris works 100% offline after a one-time setup download and keeps every draft on your device.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'QuillBot'],
              rows: [
                [
                  'Where your writing is processed',
                  '100% on your computer (MLX on Mac, GGUF on Windows). Nothing is sent to a server.',
                  'Cloud-based AI servers. Text inputs are transmitted online; privacy controls let account holders opt out of storage and AI training.',
                ],
                [
                  'Free rewriting limits',
                  'No word cap, no mode paywall. Fix plus Professional, Friendly, Shorter, Clearer, Funny and custom tones.',
                  'Free Paraphraser is limited to 125 words per submission and 2 basic modes; longer text and extra modes require Premium.',
                ],
                [
                  'Without internet',
                  'Works completely offline after a one-time model download during setup.',
                  'Requires an active internet connection for AI paraphrasing and grammar checks.',
                ],
                [
                  'Account & price',
                  'No account, free forever, open source (GPL-3.0).',
                  'Freemium with account and Premium subscription.',
                ],
                [
                  'Extra writing suite tools',
                  'Focused on grammar fixes, tone rewriting and Hinglish/multilingual-to-English in any text box.',
                  'Includes Summarizer (up to 1,200 words free), Citation Generator, AI Detector and Plagiarism Checker.',
                ],
              ],
            },
          },
          {
            p: 'QuillBot’s details come from [quillbot.com](https://quillbot.com/), its [privacy page](https://quillbot.com/privacy) and its [plans page](https://quillbot.com/upgrade), checked on 7 December 2026. Check how your current tool handles privacy in our [grammar privacy checker](/tools/grammar-privacy-checker/).',
          },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You are tired of splitting messages into 125-word chunks or paying to unlock Formal, Shorter and custom tones.',
              'You want to check and rewrite emails, Slack replies or sensitive drafts without uploading your text to cloud servers.',
              'You want one shortcut ({⌃ ⌥ G}) that fixes mistakes in place while leaving names, @mentions, links and casual phrasing alone.',
              'You need an assistant that works on flights, trains or restricted company networks without Wi-Fi.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'You specifically need academic extras like a citation generator, long-document summarizer or plagiarism scanner — QuillBot bundles those in one web suite.',
              'You want to use a web tool on a Chromebook or phone without installing a Mac or Windows app.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Iris have a 125-word limit like QuillBot Free?', a: 'No. Iris runs locally on your own Mac or Windows PC with no word-count paywall, no daily quota and no subscription.' },
      { q: 'Is Iris a private alternative to QuillBot?', a: 'Yes. Nothing you type leaves your computer, no account is needed, and the source code is public under the GPL-3.0 license.' },
      { q: 'Can Iris rewrite tone like QuillBot’s modes?', a: 'Yes. Press {⌃ ⌥ G} and press Tab to cycle through Fix, Professional, Friendly, Shorter, Clearer, Funny, or custom tones you write yourself.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'QuillBot website (read 7 December 2026)', href: 'https://quillbot.com/' },
      { label: 'QuillBot privacy policy (read 7 December 2026)', href: 'https://quillbot.com/privacy' },
      { label: 'QuillBot plans (read 7 December 2026)', href: 'https://quillbot.com/upgrade' },
    ],
  },

  {
    slug: 'iris-vs-wordtune',
    category: 'comparison',
    published: '2026-12-07',
    checked: { iso: '2026-12-16', words: '16 December 2026' },
    title: 'Free Wordtune alternative: Iris vs Wordtune compared · Iris',
    description:
      'Is Wordtune free? Its Basic plan allows 10 rewrites a day, and changing tone or length needs a paid plan. Iris rewrites in any tone, unlimited and free, in every Mac and Windows app, offline.',
    h1: ['Iris vs', 'Wordtune'],
    short: 'Iris vs Wordtune',
    cover: { art: { kind: 'Leaves things alone', look: 'tan' }, ghost: ['VS', 'TONE'], tone: 'tan' },
    answer: [
      'Wordtune’s free Basic plan allows 10 rewrites and AI suggestions a day, and changing tone (casual or formal) or length needs a paid plan, from $6.99 a month billed annually. Iris rewrites in any tone with no limit, free, in every Mac and Windows app.',
      'Wordtune runs in the cloud through browser extensions, its web editor and an iOS keyboard; Iris runs on your computer, works offline and needs no account. Press {⌃ ⌥ G} in Slack, Mail, Outlook, Word or any browser.',
    ],
    sections: [
      {
        heading: 'Side by side',
        blocks: [
          {
            compare: {
              head: ['', 'Iris', 'Wordtune'],
              rows: [
                ['Free plan', 'Everything, unlimited. There is no paid plan.', 'Basic: 10 rewrites and AI suggestions a day, 3 AI summaries a month, unlimited spelling and grammar checks.'],
                ['Changing tone and length', 'Professional, Friendly, Shorter, Clearer, Funny and tones you write yourself, all free.', 'Casual or formal, shorter or longer: paid plans only. Advanced is $6.99 a month billed annually ($13.99 monthly); Unlimited $9.99 ($19.99).'],
                ['Where your writing is processed', 'On your computer. No cloud upload, no account, no tracking.', 'Wordtune’s servers; its data is stored on Google Cloud in the US.'],
                ['What it may do with your text', 'Nothing: it never leaves your computer.', 'Its terms give Wordtune a perpetual licence to use your content to improve its algorithms. You can ask it to stop aggregating your data by emailing privacy@wordtune.com.'],
                ['Where it works', 'Any Mac or Windows app with a text box (Slack, Mail, Messages, Outlook, Word, Notes, browsers). No extension.', 'Browser extensions (Chrome, Edge, Firefox, Arc), the Wordtune web editor and an iOS keyboard. Its listed integrations are web apps: Gmail, Google Docs, Slack, Outlook on the web.'],
                ['Without internet', 'Works offline after a one-time model download.', 'Needs a connection: text is sent to its servers.'],
                ['Source and account', 'Open source (GPL-3.0), no account.', 'Proprietary models; an account for most use.'],
              ],
            },
          },
          {
            p: 'Wordtune’s details come from its [plans](https://www.wordtune.com/plans), [FAQ](https://www.wordtune.com/faq), [terms](https://www.wordtune.com/terms-of-use) and [privacy policy](https://www.wordtune.com/privacy-policy), read on 16 December 2026.',
          },
        ],
      },
      {
        heading: 'The same sentence, in each tone',
        art: { kind: 'Learns your words', look: 'khaki' },
        blocks: [
          {
            example: {
              from: 'sorry i missed ur call, was in a meeting. can we talk tmrw morning instead?',
              to: 'Apologies for missing your call; I was in a meeting. Could we speak tomorrow morning instead?',
            },
          },
          { p: 'That’s Professional. Tab again for Friendly, Shorter, Clearer or Funny, or a tone you write in plain English in Settings › Tones. On Wordtune’s free plan, switching between casual and formal is the part that needs a subscription; in Iris every tone is free, as often as you like.' },
        ],
      },
      {
        heading: 'Pick Iris if',
        plate: 'pink',
        blocks: [
          {
            list: [
              'You hit Wordtune’s 10-a-day limit, or want tone changes without a subscription.',
              'You write in desktop apps like Apple Mail, Messages, Outlook, Slack or Notes, which a browser extension can’t reach.',
              'You’d rather your drafts weren’t licensed to improve someone else’s algorithms: Iris checks them on your computer, with no account.',
              'You want Fix to keep your own voice rather than rewrite whole sentences.',
            ],
          },
        ],
      },
      {
        heading: 'Iris isn’t for you if',
        blocks: [
          {
            cons: [
              'You need an iPhone keyboard, or a web editor you can open on any computer: Wordtune has both.',
              'You want to summarize articles, PDFs or YouTube videos: Wordtune’s Summarizer and Wordtune Read do that.',
              'You want Wordtune’s Spices (examples, counterarguments and the like), which it offers in Google Docs and its editor.',
            ],
          },
        ],
      },
      {
        heading: 'Comparing more than two?',
        blocks: [
          { p: 'People weighing Wordtune often look at Grammarly and QuillBot too: see [Iris vs Grammarly](/iris-vs-grammarly/) and [Iris vs QuillBot](/iris-vs-quillbot/), or every local option in [Best offline grammar checkers](/best-offline-grammar-checkers/).' },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      { q: 'Is Wordtune free?', a: 'Partly. Its Basic plan is free, with 10 rewrites and AI suggestions a day and 3 AI summaries a month; changing tone or length needs Advanced or Unlimited. Iris has no paid plan: every tone is free and unlimited.' },
      { q: 'Does Wordtune have a desktop app?', a: 'Wordtune’s own pages list browser extensions, a web editor and an iOS app; we found no Mac or Windows desktop app there. Iris is a desktop app, so it works in native apps like Apple Mail, Outlook and the Slack app.' },
      { q: 'Does Wordtune use my writing to train its AI?', a: 'Its terms give Wordtune a licence to use your content to improve its algorithms, and its privacy policy says you can opt out of future aggregation by emailing privacy@wordtune.com. Iris never sends your text anywhere.' },
      { q: 'Does Iris limit how many sentences I can rewrite per day?', a: 'No. The model runs on your Mac or Windows PC, so there are no server costs, no daily caps and no subscription tiers.' },
      { q: 'Does Iris need a Chrome or Edge extension like Wordtune?', a: 'No. Iris runs at the desktop level, so {⌃ ⌥ G} works the same in browsers and desktop apps without a browser extension.' },
      { q: 'Can I make my own tones in Iris?', a: 'Yes. Beyond Fix, Professional, Friendly, Shorter, Clearer and Funny, you can write plain-English tone rules in Settings › Tones and set a default tone for each app.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Wordtune plans (read 16 December 2026)', href: 'https://www.wordtune.com/plans' },
      { label: 'Wordtune FAQ (read 16 December 2026)', href: 'https://www.wordtune.com/faq' },
      { label: 'Wordtune terms of use, updated 16 November 2026 (read 16 December 2026)', href: 'https://www.wordtune.com/terms-of-use' },
      { label: 'Wordtune privacy policy (read 16 December 2026)', href: 'https://www.wordtune.com/privacy-policy' },
      { label: 'Wordtune Read FAQ (read 16 December 2026)', href: 'https://www.wordtune.com/wordtune-read-faq' },
      { label: 'Wordtune browser extension (read 16 December 2026)', href: 'https://www.wordtune.com/extension' },
    ],
  },

  {
    slug: 'free-grammarly-alternative',
    category: 'workflow',
    published: '2026-12-07',
    title: 'Free Grammarly alternative for Mac and Windows, no account · Iris',
    description:
      'Looking for a free Grammarly alternative without subscriptions, account walls or cloud uploads? Iris runs local AI on Mac and Windows in any app with one shortcut.',
    h1: ['A free Grammarly', 'alternative'],
    short: 'Free Grammarly alternative',
    cover: { art: { kind: 'Leaves things alone', look: 'versus' }, ghost: ['FREE', 'FOREVER'], tone: 'pink' },
    answer: [
      'Iris is a free, open-source Grammarly alternative for Mac and Windows that fixes spelling, grammar and tone in any app with one shortcut ({⌃ ⌥ G}) — with no subscription, no account and no cloud upload.',
      'Because its AI model runs locally on your computer, every tone rewrite (Professional, Friendly, Shorter, Clearer, Funny and custom tones) is free forever and works without Wi-Fi.',
    ],
    sections: [
      {
        heading: 'Why people look for a Grammarly alternative',
        blocks: [
          {
            list: [
              'Tone rewrites and clarity suggestions sit behind a paid subscription on most cloud grammar tools.',
              'Cloud checkers upload every draft you write to remote servers — and Grammarly’s privacy policy notes that user content may be used to train AI models unless you opt out in account settings.',
              'Constant red underlines and floating popups interrupt thinking while you type.',
              'Many workplaces, legal teams and researchers forbid pasting confidential drafts into online AI tools.',
            ],
          },
          {
            p: 'See the full sourced breakdown in [Iris vs Grammarly](/iris-vs-grammarly/) or run our [grammar privacy checker](/tools/grammar-privacy-checker/) on the tools you use today.',
          },
        ],
      },
      {
        heading: 'What you get free forever with Iris',
        plate: 'pink',
        blocks: [
          {
            list: [
              'System-wide grammar, spelling and punctuation fixes in Slack, Mail, Messages, Outlook, Word, Notes, Chrome, Safari and Edge — no browser extension needed.',
              'Unlimited tone rewrites: Professional, Friendly, Shorter, Clearer, Funny, plus custom tones with plain-English rules.',
              '100% local AI on your computer (Apple MLX on Mac, GGUF on Windows) that works completely offline after a one-time setup download.',
              'Fix leaves your casual voice, names, @mentions, links and emoji untouched — and when you change a word back, Iris asks if it should keep it.',
            ],
          },
        ],
      },
      {
        heading: 'How Iris compares to other free alternatives',
        art: { kind: 'stickers', look: 'offline' },
        blocks: [
          {
            p: 'If you want a zero-AI rule engine inside VS Code or Obsidian, compare [Iris vs Harper](/iris-vs-harper/). If you write in German, French or 20+ non-English languages, compare [Iris vs LanguageTool](/iris-vs-languagetool/). On an Apple Silicon Mac, see [Iris vs Apple Writing Tools](/iris-vs-apple-writing-tools/).',
          },
          {
            p: 'Or see every major local tool side by side in [Best offline grammar checkers](/best-offline-grammar-checkers/).',
          },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'What is the catch if Iris is free forever?', a: 'There is no subscription, trial or account because Iris runs on your own computer instead of paying for cloud GPU servers. The app is open source under the GPL-3.0 license.' },
      { q: 'Does Iris work in Google Docs, Gmail, Slack and Microsoft Word?', a: 'Yes. Because Iris runs at the desktop level, pressing {⌃ ⌥ G} works in any Mac or Windows app with a text box — native apps and web browsers alike.' },
      { q: 'Will Iris change my casual messages into stiff corporate text?', a: 'No. Fix only corrects grammar, spelling and punctuation while keeping your tone and casual “hey” intact. Switch to Professional only when you press Tab.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Grammarly privacy policy (read 7 December 2026)', href: 'https://www.grammarly.com/privacy-policy' },
    ],
  },

  {
    slug: 'grammar-checker-for-mac',
    category: 'workflow',
    published: '2026-12-07',
    title: 'Free grammar checker for Mac, offline and in every app · Iris',
    description:
      'Iris is a native, free grammar checker and tone rewriter for Apple Silicon Macs (macOS 15+). Runs locally with Apple MLX, sits quietly in your menu bar and works in every Mac app.',
    h1: ['A private grammar', 'checker for Mac'],
    short: 'Grammar checker for Mac',
    cover: { art: { kind: 'Leaves things alone', look: 'sky' }, ghost: ['MAC', 'MLX'], tone: 'sky' },
    answer: [
      'Iris is a free, open-source macOS menu bar app built for Apple Silicon Macs (M1, M2, M3 or newer on macOS 15 Sequoia+) that fixes grammar and rewrites tone offline using Apple’s MLX framework.',
      'Press ⌃ ⌥ G in Mail, Slack, Messages, Notes, Safari, Chrome or any other Mac app to see every fix marked before replacing, with zero cloud uploads and no Dock clutter.',
    ],
    sections: [
      {
        heading: 'Built natively for Apple Silicon Macs',
        blocks: [
          { p: 'Instead of wrapping a web page or calling a remote API, Iris runs its local language model directly on your Mac’s Apple Silicon chip through Apple’s MLX framework.' },
          {
            list: [
              'Lives quietly as a small flower in your top menu bar — no persistent window and no Dock icon.',
              'Wakes only when you press ⌃ ⌥ G (or double-tap Control for 0.3s Quick Fix), then automatically unloads and sleeps when idle so your Mac stays cool and fast.',
              'Works in Apple Mail, Messages, Notes, Slack, Safari, Chrome, VS Code, Obsidian and any other Mac text box.',
              'Automatically ignores password fields and password managers like 1Password.',
            ],
          },
        ],
      },
      {
        heading: 'Why macOS asks once on first open',
        plate: 'pink',
        blocks: [
          { p: 'Apple charges an annual developer fee to remove the first-time Gatekeeper warning for apps distributed outside the Mac App Store. Because Iris is completely free and open source, it skips that yearly fee.' },
          { p: 'The first time you open Iris, click Done, open System Settings › Privacy & Security, and click Open Anyway. After you confirm once, macOS remembers Iris through future updates — and the full source code is public on GitHub to audit.' },
        ],
      },
      {
        heading: 'Mac vs. built-in Apple Writing Tools',
        art: { kind: 'Learns your words', look: 'tan' },
        blocks: [
          { p: 'Unlike Apple Writing Tools, Iris never escalates long or complex drafts to Private Cloud Compute, shows exact word-level diffs before replacing, offers to keep the words you change back, and lets you configure default tones per Mac app. Read the full [Iris vs Apple Writing Tools](/iris-vs-apple-writing-tools/) comparison.' },
        ],
      },
      { heading: 'What your Mac needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Iris work on Intel Macs?', a: 'No. Iris requires an Apple Silicon Mac (M1, M2, M3 or newer) running macOS 15 (Sequoia) or newer because it runs locally on Apple MLX.' },
      { q: 'How much RAM and disk space does Iris use on Mac?', a: '8 GB of unified memory works well (16 GB+ is recommended for the highest-quality model), and storage ranges from 444 MB to 4.8 GB depending on the model you choose during setup.' },
      { q: 'Why does Iris ask for Accessibility permission on macOS?', a: 'macOS requires Accessibility permission so Iris can read the active text box when you press ⌃ ⌥ G and paste your confirmed fix back in. Iris only reads a box when you press its shortcut and never sends text off your Mac.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'grammar-checker-for-windows',
    category: 'workflow',
    published: '2026-12-07',
    title: 'Free offline grammar checker for Windows 10 and 11 · Iris',
    description:
      'Iris for Windows (beta) is a free, private grammar checker and tone rewriter for Windows 10 and 11 (64-bit). Runs local GGUF models from 4 GB RAM in Outlook, Word, Slack and any app.',
    h1: ['An offline grammar', 'checker for Windows'],
    short: 'Grammar checker for Windows',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['WIN', '11'], tone: 'tan' },
    answer: [
      'Iris for Windows (beta) is a free, open-source grammar fixer and tone rewriter for Windows 10 and 11 (64-bit) that runs local GGUF models directly on your PC — working on machines with as little as 4 GB of RAM.',
      'Press Ctrl+Alt+G in Outlook, Microsoft Word, Slack, Teams, Notepad, Chrome or Edge to review word-level fixes and change tone completely offline, with no account and no admin rights needed to install.',
    ],
    sections: [
      {
        heading: 'Fast local AI on everyday Windows PCs',
        blocks: [
          { p: 'Iris runs on Intel, AMD and Arm Windows PCs without needing a dedicated GPU or cloud account. During setup you pick the local GGUF model size that matches your hardware:' },
          {
            list: [
              'Tiny model (471 MB): runs smoothly on PCs with 4 GB RAM.',
              'Fast model (1.2 GB): ideal balance of speed and quality on 8 GB RAM laptops.',
              'Best quality model (4.6 GB): recommended on 16 GB+ RAM machines.',
              'Sits quietly as a flower icon by the clock in your Windows taskbar and sleeps automatically when idle.',
            ],
          },
        ],
      },
      {
        heading: 'Works in Outlook, Word, Slack and browsers',
        plate: 'pink',
        blocks: [
          { p: 'No Word add-in, no Outlook plug-in and no browser extension is required. Highlight a sentence or leave your cursor in any text box, press Ctrl+Alt+G, tab through Fix, Professional, Friendly, Shorter, Clearer or Funny, and press Enter to replace (Ctrl+Z undoes it anytime).' },
          { p: 'For instant fixes without opening the panel, double-tap Ctrl for Quick Fix.' },
        ],
      },
      {
        heading: 'About the Windows SmartScreen prompt',
        blocks: [
          { p: 'Windows warns about installers that do not carry a paid code-signing certificate, and this free beta does not have one yet. Click More info → Run anyway once to install (per-user install, no administrator password required).' },
          { p: 'Future updates install from inside Iris and are verified against Iris’s own cryptographic signature. Every line of the Windows installer and app is open source on GitHub.' },
        ],
      },
      { heading: 'What your Windows PC needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Iris for Windows need an NVIDIA GPU?', a: 'No. Iris runs local GGUF models directly on Intel, AMD or Arm CPUs, starting at 4 GB of RAM with the 471 MB Tiny model.' },
      { q: 'Does installing Iris on Windows require admin permissions?', a: 'No. Iris-Setup-x64.exe installs per-user into your own profile with no administrator elevation required.' },
      { q: 'Does Iris work in Microsoft Outlook and Word without an add-in?', a: 'Yes. Press Ctrl+Alt+G in Outlook, Word, Notepad, Slack, Chrome, Edge or any other Windows text box. See our [Outlook grammar guide](/grammar-checker-for-outlook/) for per-app Professional defaults.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'grammar-checker-for-slack',
    category: 'workflow',
    published: '2026-12-07',
    checked: { iso: '2026-12-16', words: '16 December 2026' },
    title: 'Grammar checker for Slack that keeps your casual voice · Iris',
    description:
      'Slack’s spell check catches typos, not grammar. Iris fixes grammar and tone in the Slack app on Mac and Windows with one shortcut, keeps @mentions, #channels and emoji, and runs offline.',
    h1: ['A grammar checker', 'built for Slack'],
    short: 'Grammar checker for Slack',
    cover: { art: { kind: 'Leaves things alone', look: 'sky' }, ghost: ['SLA', 'CK'], tone: 'sky' },
    answer: [
      'Slack’s built-in spell check underlines misspelled words but doesn’t check grammar or tone. Iris adds both in the Slack app on Mac and Windows: press {⌃ ⌥ G} and it fixes your message while keeping @mentions, #channels, links, emoji and your casual “hey”.',
      'The AI runs on your computer, so private channels, incident threads and client names never leave it, and it works on any Slack plan with no admin approval.',
    ],
    sections: [
      {
        heading: 'An example in Slack',
        blocks: [
          {
            example: {
              from: 'hey @sam, cant make #launch sync tmrw — their moving the deploy to 4pm 🙂',
              to: 'hey @sam, can’t make #launch sync tomorrow — they’re moving the deploy to 4pm 🙂',
            },
          },
          { p: 'Notice what stayed alone: “hey”, @sam, #launch and the emoji. Fix cleans up spelling and grammar without turning a two-line Slack reply into a formal memo. Slack’s spell check would have passed “their”: it’s spelled right, just the wrong word.' },
        ],
      },
      {
        heading: 'A long update, made Shorter',
        blocks: [
          {
            example: {
              from: 'quick update on the login bug, we found the token was expiring early because the server clock was off by about 5 min so weve pushed a fix to staging and are going to watch it for an hour or so before rolling to prod, will keep this thread posted',
              to: 'Login bug update: tokens expired early because the server clock was about 5 minutes off. The fix is on staging; we’ll watch it for an hour, then roll it out to prod. Updates in this thread.',
            },
          },
          { p: 'Press Tab to Shorter for incident threads and stand-up notes. The numbers, the order of events and what happens next all stay; only the padding goes.' },
        ],
      },
      {
        heading: 'Does Slack have spell check or grammar check?',
        blocks: [
          { p: 'Spelling, yes; grammar, no. Slack’s spell check is on by default in the desktop app and underlines misspelled words in red. Slack’s help page describes spelling only, so a correctly spelled wrong word (their, your, its), a missing word or a muddled sentence gets through.' },
          {
            list: [
              'Turn it on or off: click your profile picture › Preferences › Language & region › Enable spellcheck on your messages.',
              'On a Mac, Slack (4.5.0 and later) uses the macOS spellchecker, so its language comes from your Mac’s keyboard settings (Text › Spelling).',
              'On Windows, add spellcheck languages on the same Language & region page.',
              'Spell check not underlining anything? Check that box first, then the spelling language.',
            ],
          },
        ],
      },
      {
        heading: 'Slack’s spell check, Slackbot, Grammarly and Iris',
        blocks: [
          {
            compare: {
              head: ['', 'What it does in the message box', 'What it needs, and where it runs'],
              rows: [
                ['Slack spell check', 'Red underlines for misspelled words. No grammar or tone.', 'Built into the desktop app, on by default, every plan.'],
                ['Slackbot (Slack’s AI)', 'Can help draft replies and suggest clearer wording as you write.', 'Business+ and Enterprise+ (Free and Pro get a limited sample). Language models in Slack’s cloud; admins can turn AI off.'],
                ['Grammarly', 'Grammar, spelling and tone suggestions.', 'The Grammarly for Mac or Windows app; a free account works. Text is checked on Grammarly’s servers.'],
                ['Iris', 'Fixes grammar, spelling and punctuation, or rewrites in a tone. Every change marked first.', 'Free, any Slack plan, no admin. Runs on your computer.'],
              ],
            },
          },
          { p: 'Slack’s details are from its help centre and Grammarly’s from [Grammarly for Slack](https://www.grammarly.com/slack), read 16 December 2026. More on Grammarly in [Iris vs Grammarly](/iris-vs-grammarly/).' },
        ],
      },
      {
        heading: 'Built for fast team messaging',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Double-tap {⌃} for Quick Fix: it fixes the message box and replaces it straight away ({⌘ Z} undoes it). A big rewrite opens the panel so you can look first.',
              'Add internal project names, codenames and acronyms in Settings › Words — or change a word back, press Keep it when Iris asks, and it won’t touch that word again.',
              'Set a default tone just for Slack in Settings › Apps (like Fix or Shorter for channels, while keeping Mail on Professional).',
              '@mentions, #channels, :emoji:, links and code are never touched: if the model would drop one, Iris keeps your text.',
            ],
          },
        ],
      },
      {
        heading: 'Safe for private channels and company DMs',
        art: { kind: 'stickers', look: 'offline' },
        blocks: [
          { p: 'Slack’s own AI runs on language models in Slack’s cloud, and Grammarly checks text on its servers. Iris processes your message on your computer with no cloud requests, so internal threads never touch anyone else’s servers. See [Confidential work & NDAs](/grammar-checker-for-confidential-work/).' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Slack check grammar?', a: 'Slack’s built-in spell check underlines misspelled words; its help centre describes no grammar check. Slackbot can suggest clearer wording on Business+ and Enterprise+ plans. Iris checks grammar on any plan, on your computer.' },
      { q: 'Why isn’t Slack’s spell check working?', a: 'Check Preferences › Language & region › Enable spellcheck on your messages first. On a Mac, Slack uses the macOS spellchecker, so also check the spelling language in your Mac’s keyboard settings. Iris doesn’t depend on either: it reads the message box when you press Iris’s shortcut.' },
      { q: 'Does Iris need to be installed as a Slack app by my workspace admin?', a: 'No. Iris runs on your Mac or Windows computer and works in your Slack message box when you press Iris’s shortcut — no workspace bot or OAuth token is involved.' },
      { q: 'Will Iris break @mentions, #channels or emoji in Slack?', a: 'No. Iris leaves @mentions, #channels, :emoji:, links and code untouched, and nothing replaces your Slack message until you press Return.' },
      { q: 'Can I fix a Slack message after sending it?', a: 'If your workspace allows editing (admins can limit it), hover over the message, click the three dots and choose Edit message. Iris works in any text box, so press Iris’s shortcut in the edit box the same way.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Slack Help: Manage your language preferences (read 16 December 2026)', href: 'https://slack.com/help/articles/215058658-Manage-your-language-preferences' },
      { label: 'Slack Help: Guide to AI features in Slack (read 16 December 2026)', href: 'https://slack.com/help/articles/25076892548883-Guide-to-AI-features-in-Slack' },
      { label: 'Slack: What is Slackbot (read 16 December 2026)', href: 'https://slack.com/resources/using-slack/what-is-slackbot' },
      { label: 'Slack Help: Security for AI features (read 16 December 2026)', href: 'https://slack.com/help/articles/28310650165907-Security-for-AI-features-in-Slack' },
      { label: 'Slack Help: Edit or delete messages (read 16 December 2026)', href: 'https://slack.com/help/articles/202395258-Edit-or-delete-messages' },
      { label: 'Grammarly for Slack (read 16 December 2026)', href: 'https://www.grammarly.com/slack' },
    ],
  },

  {
    slug: 'grammar-checker-for-outlook',
    category: 'workflow',
    published: '2026-12-07',
    checked: { iso: '2026-12-16', words: '16 December 2026' },
    title: 'Free grammar checker for Outlook, offline, no add-in · Iris',
    description:
      'What Outlook’s Microsoft Editor and Copilot already check, how to check spelling before sending, and how Iris fixes grammar and tone in Outlook on Windows and Mac offline, free, with no add-in.',
    h1: ['Offline grammar', 'for Outlook'],
    short: 'Grammar checker for Outlook',
    cover: { art: { kind: 'Learns your words', look: 'tan' }, ghost: ['OUT', 'LOOK'], tone: 'tan' },
    answer: [
      'Outlook checks spelling, and Microsoft Editor adds grammar, but Editor’s grammar and style checks send your sentences to Microsoft. Iris checks grammar and rewrites tone inside Outlook on Windows and Mac when you press {⌃ ⌥ G}, with no add-in and nothing sent anywhere.',
      'You can make Professional the starting tone just for Outlook in Settings › Apps, so rough bullet points or quick replies turn into crisp client emails on your own computer.',
    ],
    sections: [
      {
        heading: 'An example in Outlook',
        blocks: [
          {
            example: {
              from: 'hi team, i checked the Q4 deck and its mostly fine but slide 9 numbers need update before we share with client',
              to: 'Hi team, I reviewed the Q4 deck and it looks good overall, but the numbers on slide 9 need to be updated before we share it with the client.',
            },
          },
          { p: 'Press Tab to switch between Fix (light typo cleanup), Professional (ready for clients and executives), Shorter (tighten long replies) or Clearer.' },
        ],
      },
      {
        heading: 'What Outlook already checks',
        blocks: [
          {
            compare: {
              head: ['', 'Built-in checking', 'Where to find it'],
              rows: [
                ['New Outlook for Windows', 'Microsoft Editor: spelling and grammar as you write.', 'Message › Proofing › Editor › Open Editor. Settings: Editor › Editor Settings.'],
                ['Outlook on the web', 'Microsoft Editor, when you’re signed in with a Microsoft 365 account.', 'Message › Options › Editor.'],
                ['Classic Outlook', 'Microsoft Editor with Microsoft 365; older versions such as 2021 and 2024 may not have it.', 'Review › Spelling & Grammar.'],
                ['Outlook for Mac', 'Checks spelling as you type.', 'Outlook › Settings › Spelling and Grammar.'],
              ],
            },
          },
          { p: 'Editor’s basics are free; its clarity, conciseness and formality refinements need a Microsoft 365 account. To check spelling, Editor sends the word and a few around it (no more than five) to Microsoft; to check grammar or style, one sentence at a time. Offline, or with connected experiences turned off, only Editor’s basic checks run.' },
        ],
      },
      {
        heading: 'How to make Outlook check spelling before sending',
        blocks: [
          {
            list: [
              'Classic Outlook: File › Options › Mail, then under Compose messages tick Always check spelling before sending.',
              'New Outlook and Outlook on the web: Microsoft’s guide describes Editor’s suggestions as you write, not a check when you press Send.',
              'With Iris, in any of them: press {⌃ ⌥ G} before Send. It checks the whole email, grammar included, and marks every fix before anything changes.',
            ],
          },
        ],
      },
      {
        heading: 'Editor, Copilot, Grammarly and Iris',
        blocks: [
          {
            compare: {
              head: ['', 'What it does', 'What it needs, and where it runs'],
              rows: [
                ['Microsoft Editor', 'Spelling and grammar; style refinements with Microsoft 365.', 'Built in. Grammar and style checks send sentences to Microsoft.'],
                ['Copilot in Outlook', 'Draft with Copilot writes a draft from a prompt; Coaching by Copilot suggests tone, clarity and reader sentiment.', 'A Microsoft 365 plan with Copilot. Runs in Microsoft’s cloud, and is off when connected experiences are off.'],
                ['Grammarly', 'Grammar, spelling and tone suggestions, one by one in a widget beside Outlook.', 'The Grammarly for Windows or Mac app; its Office add-in is being retired. Text is checked on Grammarly’s servers.'],
                ['Iris', 'Fixes grammar, spelling and punctuation, or rewrites in a tone. Every change marked first.', 'Free: no add-in, no Microsoft 365 plan. Runs on your computer.'],
              ],
            },
          },
          { p: 'Microsoft’s and Grammarly’s details are from their support pages, read 16 December 2026 (listed under Sources). More on Grammarly in [Iris vs Grammarly](/iris-vs-grammarly/).' },
        ],
      },
      {
        heading: 'Why corporate Outlook users choose local AI',
        plate: 'pink',
        blocks: [
          {
            list: [
              'No Outlook add-in, so nothing for IT to approve in the Microsoft 365 admin center: it works in classic Outlook, new Outlook and Outlook on the web.',
              'Client emails, pricing quotes and internal financials stay on your laptop instead of traveling to a grammar service’s cloud.',
              'Protect client names, SKU codes and product acronyms permanently in Settings › Words.',
              'Per-app default tones let Outlook open on Professional while Slack or Messages open on Fix or Friendly.',
            ],
          },
        ],
      },
      {
        heading: 'Using Iris on a company-managed laptop',
        blocks: [
          { p: 'On Windows, Iris installs per-user with no administrator password required; on a Mac, it uses macOS Accessibility permission. If your company restricts third-party desktop apps or permissions, check with IT first — the full source code (GPL-3.0) is public on GitHub for security review.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Outlook have a grammar checker?', a: 'Yes. Microsoft Editor checks spelling and grammar in new Outlook, Outlook on the web and classic Outlook with Microsoft 365. Its grammar and style checks send your sentences to Microsoft; Iris checks on your computer.' },
      { q: 'How do I make Outlook check spelling before sending?', a: 'In classic Outlook: File › Options › Mail › Always check spelling before sending. Microsoft’s guide describes no such setting for new Outlook, so with Iris, press Iris’s shortcut before Send instead.' },
      { q: 'Does Grammarly work in Outlook?', a: 'Through the Grammarly for Windows or Mac app; Grammarly is retiring its Microsoft Office add-in. Either way your email is checked on Grammarly’s servers. Iris needs no add-in and keeps it on your computer.' },
      { q: 'Does Iris work in both classic Outlook and new Outlook for Windows?', a: 'Yes. Press Ctrl+Alt+G in any Outlook compose box (desktop or web) to open Iris’s panel without installing an Office add-in.' },
      { q: 'Does Iris read my inbox or other emails?', a: 'No. Iris never connects to your mailbox or Microsoft account. It only reads the compose box you’re typing in, at the moment you press Iris’s shortcut.' },
      { q: 'Can I make Outlook default to Professional tone automatically?', a: 'Yes. Open Settings › Apps in Iris and set Outlook’s default tone to Professional, Shorter or a custom tone of your own.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Microsoft Support: How to spell check before sending emails in Outlook (read 16 December 2026)', href: 'https://support.microsoft.com/en-US/Outlook/mail/how-to-spell-check-before-sending-emails-in-outlook' },
      { label: 'Microsoft Support: Check spelling and grammar in Office (read 16 December 2026)', href: 'https://support.microsoft.com/en-us/office/check-spelling-and-grammar-in-office-5cdeced7-d81d-47de-9096-efd0ee909227' },
      { label: 'Microsoft Support: Microsoft Editor (read 16 December 2026)', href: 'https://support.microsoft.com/en-us/word/microsoft-editor-checks-grammar-and-more-in-documents-mail-and-the-web' },
      { label: 'Microsoft Learn: Connected experiences that analyze your content (read 16 December 2026)', href: 'https://learn.microsoft.com/en-us/microsoft-365-apps/privacy/connected-experiences-content' },
      { label: 'Microsoft Support: Email coaching with Copilot in Outlook (read 16 December 2026)', href: 'https://support.microsoft.com/en-us/outlook/copilot-pages/get-email-coaching-with-copilot-in-outlook' },
      { label: 'Microsoft Learn: Copilot license options (read 16 December 2026)', href: 'https://learn.microsoft.com/en-us/microsoft-365/copilot/copilot-license-options' },
      { label: 'Grammarly Support: Grammarly for Microsoft Office will be discontinued (read 16 December 2026)', href: 'https://support.grammarly.com/hc/en-us/articles/39983013416461-Grammarly-for-Microsoft-Office-will-be-discontinued-soon' },
      { label: 'Grammarly Support: Grammarly in Word and Outlook (read 16 December 2026)', href: 'https://support.grammarly.com/hc/en-us/articles/115000271392-How-do-I-add-Grammarly-for-Microsoft-Office-to-Word-and-Outlook-' },
    ],
  },

  {
    slug: 'grammar-checker-for-confidential-work',
    category: 'privacy',
    published: '2026-12-07',
    title: 'Grammar checker for confidential work and NDAs, offline · Iris',
    description:
      'Need to proofread NDA drafts, legal notes, clinical writeups or unpublished research without uploading text to cloud AI? Iris runs 100% locally on Mac and Windows.',
    h1: ['Grammar checking for', 'confidential work'],
    short: 'Confidential work & NDAs',
    cover: { art: { kind: 'stickers', look: 'pink' }, ghost: ['NDA', 'SAFE'], tone: 'pink' },
    answer: [
      'When your company bans pasting sensitive text into online AI tools — or you handle NDAs, legal memos, patient notes or unpublished research — cloud grammar checkers create a data-leak path on every keystroke.',
      'Iris runs its entire AI model locally on your Mac or Windows computer with zero cloud requests, no account and no telemetry, so sensitive drafts never cross the network.',
    ],
    sections: [
      {
        heading: 'What stays on your machine (and what touches the network)',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Typed text: 0 bytes leave your computer. Inference runs locally via Apple MLX (Mac) or GGUF (Windows).',
              'One-time setup: Iris downloads the open-weights model from Hugging Face once; after that, checking works with Wi-Fi completely turned off.',
              'Update checks: the only background request is a signed version manifest check on GitHub sending no user data, ID or text — and you can turn automatic update checks off completely in Settings › Updates.',
              'Password safety: Iris automatically ignores password fields and password managers from the start.',
            ],
          },
        ],
      },
      {
        heading: 'Who uses local-only grammar checking',
        blocks: [
          {
            list: [
              'Lawyers and legal ops reviewing contracts, client correspondence and privileged notes.',
              'Clinicians and healthcare administrators polishing documentation where PHI cannot touch consumer cloud grammar tools.',
              'Engineers, security teams and enterprise employees under strict corporate AI-DLP policies.',
              'Researchers, PhD candidates and authors editing unpublished manuscripts, grant proposals or theses.',
            ],
          },
          {
            p: 'Not sure what your current grammar checker uploads or trains AI on? Test it in our sourced [grammar privacy checker](/tools/grammar-privacy-checker/) or read [Iris vs Grammarly](/iris-vs-grammarly/).',
          },
        ],
      },
      {
        heading: 'Auditing Iris with your security or IT team',
        blocks: [
          { p: 'Iris is open source under the GPL-3.0 license so IT or security teams can inspect every network call in the repository. Note that on company-managed computers, IT policies may restrict non-App-Store binaries or macOS Accessibility permissions, so check internally before installing on a managed device.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Can Iris work on a completely air-gapped or offline computer?', a: 'After the one-time model download during setup (and with automatic update checks disabled in Settings › Updates), Iris runs indefinitely with zero internet connectivity.' },
      { q: 'Does Iris collect analytics or crash reports from inside the app?', a: 'No. The desktop app has no telemetry, no analytics, no crash reporting and no user accounts.' },
      { q: 'Is Iris HIPAA-compliant?', a: 'HIPAA compliance is a property of an organization’s overall policies and safeguards, not a single consumer app label. Because Iris sends zero text over the network and has no cloud server or third-party data processor, it eliminates cloud transmission risk for text checked locally — always confirm with your organization’s compliance officer.' },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Grammarly privacy policy (read 7 December 2026)', href: 'https://www.grammarly.com/privacy-policy' },
    ],
  },

  {
    slug: 'fix-grammar-without-sounding-like-ai',
    category: 'privacy',
    published: '2026-12-07',
    title: 'Fix your grammar without sounding like AI · Iris',
    description:
      'Most AI grammar tools rewrite your personality into generic corporate prose. Iris’s Fix mode corrects only real mistakes and leaves your voice, slang and casual “hey” alone.',
    h1: ['Fix grammar, not', 'your voice'],
    short: 'Keep your voice (not AI-speak)',
    cover: { art: { kind: 'Leaves things alone', look: 'versus' }, ghost: ['YOUR', 'VOICE'], tone: 'khaki' },
    answer: [
      'Most AI writing assistants silently swap natural sentences for stiff, recognizable AI phrasing (“I hope this finds you well”, “delve”, “leverage”).',
      'Iris’s default Fix mode only fixes spelling, grammar and punctuation — keeping your sentence rhythm, your casual “hey”, and every word you meant to write, shown as a transparent word-by-word diff before anything changes.',
    ],
    sections: [
      {
        heading: 'Fixes, not rewrites',
        blocks: [
          {
            example: {
              from: 'hey, i checked the build and its mostly fine, just one thing need to fix before we ship',
              to: 'hey, I checked the build and it’s mostly fine, just one thing needs to be fixed before we ship',
            },
          },
          { p: 'Look at what stayed human: lowercase “hey”, informal pacing and direct wording. If you do want a rewrite, press Tab to preview Professional, Friendly, Shorter or Clearer — it never forces a rewrite on you.' },
        ],
      },
      {
        heading: 'Three guardrails that protect how you sound',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Word-level diff before replacement: struck words and pink highlights show every tiny change; nothing alters your text until you press Return.',
              'Learns your words: if Iris ever alters a brand name, slang term or stylistic choice and you change it back, it asks whether to keep it. Say yes, and it leaves that word alone from then on.',
              'Plain-English tone rules: write your own guardrails in Settings › Tones — such as “never use exclamation marks”, “no buzzwords”, or “keep replies under two sentences”.',
              'Names, @mentions, links and emoji are left untouched by default.',
            ],
          },
        ],
      },
      {
        heading: 'Works locally in any app you write in',
        art: { kind: 'Learns your words', look: 'tan' },
        blocks: [
          { p: 'Because Iris runs on your Mac or Windows PC rather than a cloud chat window, you never have to copy-paste drafts into ChatGPT and beg it not to rewrite your tone. Press {⌃ ⌥ G} in place, review the marks, press Return, or hit {⌘ Z} to undo.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Why do other grammar checkers make my writing sound like AI?', a: 'Many cloud assistants treat proofreading as full-paragraph rewriting, replacing informal openings, contractions and direct verbs with formal templates. Iris separates minimal Fix mode from optional tone rewrites.' },
      { q: 'Can I tell Iris never to use certain words or punctuation?', a: 'Yes. In Settings › Tones you can add plain-English rules like “never use em dashes” or “never use exclamation marks”, and in Settings › Words you can lock exact terms.' },
      { q: 'What if I don’t like a suggestion?', a: 'Press Esc to close the panel untouched, press {⌘ R} to try another phrasing, or press {⌘ Z} anytime after replacing.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'hinglish-to-professional-email',
    category: 'multilingual',
    published: '2026-12-07',
    title: 'Turn Hinglish into a professional English email in any app · Iris',
    description:
      'Type how you naturally think in Hinglish inside Gmail, Outlook or Slack and press one shortcut to turn it into a clear, professional English email — free and 100% offline.',
    h1: ['Hinglish to a', 'professional email'],
    short: 'Hinglish to professional email',
    cover: { art: { kind: 'Any language in', look: 'pink' }, ghost: ['PRO', 'MAIL'], tone: 'pink' },
    answer: [
      'With Iris, you can draft a work email or Slack update the way you think it in Hinglish, press {⌃ ⌥ G}, and switch to Professional tone to get clean, natural English right inside Gmail, Outlook or Slack.',
      'Your original Hinglish stays visible underneath the preview so you can double-check every detail before pressing Return — completely free and 100% offline on Mac and Windows.',
    ],
    sections: [
      {
        heading: 'Before and after in an office email',
        blocks: [
          {
            example: {
              from: 'hi raj, kal client call thoda delay ho gaya tha toh deck aaj shaam 5 baje tak bhej dunga, pls confirm if ok',
              to: 'Hi Raj, yesterday’s client call ran late, so I will share the updated deck by 5 PM today. Please let me know if that works for you.',
            },
          },
          { p: 'Start with Fix for natural everyday English, or press Tab once for Professional when emailing managers, clients or external teams — without sounding overly robotic.' },
        ],
      },
      {
        heading: 'Faster than copy-pasting into a chatbot',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Works right inside Outlook, Gmail, Apple Mail, Slack, Microsoft Teams and WhatsApp Desktop — no switching tabs or writing prompts.',
              'Shows your original Hinglish message underneath the English preview so dates, numbers and intent are easy to verify.',
              'Keeps colleague names, @mentions, ticket numbers and links untouched.',
              '100% local on your laptop: work emails, client details and salary or HR discussions never get uploaded to a cloud server.',
            ],
          },
        ],
      },
      {
        heading: 'Also works for casual chats',
        blocks: [
          { p: 'Need everyday English instead of formal email tone? Stay on Fix or switch to Friendly or Shorter. See the main [Hinglish to English guide](/hinglish-to-english/) for more examples.' },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Does Hinglish-to-English work offline without Wi-Fi?', a: 'Yes. After Iris downloads its local AI model once during setup, converting Hinglish into natural or professional English works completely offline on your Mac or Windows PC.' },
      { q: 'Will it change Indian names or company acronyms?', a: 'Iris keeps names, @mentions and links untouched — and you can save specific names or company terms in Settings › Words so they are never modified.' },
      { q: 'Is there a daily limit on how many emails I can convert?', a: 'No. Iris is free forever with no account, no subscription and no daily cap.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'spanglish-to-english',
    category: 'multilingual',
    published: '2026-12-07',
    title: 'Turn Spanglish or Spanish into natural English in any app · Iris',
    description:
      'Write naturally in Spanglish or Spanish in Slack, Mail, Outlook or Chrome and press one shortcut to get clean English in place, with your original underneath. Free and offline.',
    h1: ['Spanglish into', 'natural English'],
    short: 'Spanglish to English',
    cover: { art: { kind: 'Any language in', look: 'sky' }, ghost: ['ES', 'EN'], tone: 'sky' },
    answer: [
      'Write a message the way it comes to mind in Spanglish or Spanish, press {⌃ ⌥ G} in any Mac or Windows text box, and Iris turns it into natural English right where you are typing.',
      'Your original sentence stays visible underneath the preview so you can verify the nuance before pressing Return — free forever, with no cloud upload and no account.',
    ],
    sections: [
      {
        heading: 'How it looks in practice',
        blocks: [
          {
            example: {
              from: 'hey, voy a llegar late porque el tráfico está horrible, can you start sin mí?',
              to: 'hey, I’ll be late because the traffic is horrible, can you start without me?',
            },
          },
          { p: 'Press Tab to shift the English output to Professional for client emails, Friendly for teammates, or Shorter for quick Slack replies.' },
        ],
      },
      {
        heading: 'Private, fast and in-place',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Works in Slack, Outlook, Apple Mail, Messages, Word, Google Docs and any browser without copy-pasting into a separate translator.',
              'Shows your original message beneath the English output, so you can check nothing was lost.',
              'Names, @mentions, links and emoji stay untouched; {⌘ Z} undoes any replacement instantly.',
              'Runs 100% locally on your computer with zero cloud storage or tracking.',
            ],
          },
        ],
      },
      {
        heading: 'Two honest limits to know',
        blocks: [
          {
            cons: [
              'Iris’s models are trained on Hindi and Hinglish, not Spanish. Everyday messages often come out right, but it can get the meaning wrong, so read the English against your original before you press Return.',
              'Iris is built to produce English output — it translates Spanish or Spanglish into natural English rather than proofreading Spanish grammar. If you need Spanish-to-Spanish grammar correction, consider [LanguageTool](/iris-vs-languagetool/).',
            ],
          },
        ],
      },
      { heading: 'What your computer needs', blocks: [requirements] },
    ],
    questions: [
      { q: 'Can I mix Spanish and English in the same sentence?', a: 'Yes. You can write full Spanish or mixed Spanglish and press {⌃ ⌥ G} to get English back, with your original shown underneath. Check the meaning: Iris isn’t trained on Spanish, so it can get it wrong.' },
      { q: 'Does Iris proofread Spanish if I want to keep my reply in Spanish?', a: 'No. Iris is built for English output. It turns Spanish into English instead of correcting it in place.' },
      { q: 'Does it work offline?', a: 'Yes. After a one-time local model download during setup, translation into English and tone rewriting work completely offline.' },
    ],
    sources: [site, readmeSource],
  },

  {
    slug: 'is-grammarly-safe',
    category: 'privacy',
    published: '2026-12-10',
    title: 'Is Grammarly safe? Does it store or train AI on your writing? · Iris',
    description:
      'What Grammarly’s own security page and privacy policy say about cloud processing, AI training defaults, opt-outs and when an offline grammar app like Iris is safer.',
    h1: ['Is Grammarly safe?', 'What its policy says'],
    short: 'Is Grammarly safe?',
    cover: { art: { kind: 'stickers', look: 'pink' }, ghost: ['SAFE', 'PRIVACY'], tone: 'pink' },
    answer: [
      'Grammarly is a legitimate, widely used cloud service, not malware, but every sentence you check is uploaded to its cloud servers and personal accounts allow AI model training unless you turn the control off in settings.',
      'For everyday emails that may be acceptable; for NDAs, legal drafts, medical notes or strict workplace AI policies, an offline grammar app like Iris keeps your writing strictly on your computer.',
    ],
    sections: [
      {
        heading: 'What Grammarly’s own pages say',
        blocks: [
          {
            compare: {
              head: ['', 'Grammarly (cloud)', 'Iris grammar app (local)'],
              rows: [
                [
                  'Where text is processed',
                  '“All components that process your data operate in Grammarly’s private network inside our secure cloud platform.”',
                  '100% on your own computer via Apple MLX (Mac) or GGUF (Windows). Nothing leaves your device.',
                ],
                [
                  'AI model training',
                  '“We also use information we collect to train our AI models. You can decide whether Superhuman can use your user content to train our AI models by adjusting the available training control(s) in your account settings.”',
                  'Impossible by design: no cloud server receives your text, no account exists, and no telemetry is collected.',
                ],
                [
                  'Account & tracking',
                  'Requires creating an account even on the Free plan.',
                  'No account, no sign-in, no subscription, and no tracking.',
                ],
                [
                  'Auditability',
                  'Closed-source cloud service and desktop/browser clients.',
                  'Open source under the GPL-3.0 license: anyone can read the code on GitHub.',
                ],
              ],
            },
          },
          {
            p: 'Quotes are from Grammarly’s [security page](https://www.grammarly.com/security), [privacy policy](https://www.grammarly.com/privacy-policy) (effective 16 November 2026, written under the Superhuman name), and [plans page](https://www.grammarly.com/plans). Compare nine grammar tools interactively in the [Grammar Privacy Checker](/tools/grammar-privacy-checker/).',
          },
        ],
      },
      {
        heading: 'When cloud grammar checking is fine, and when it isn’t',
        plate: 'pink',
        blocks: [
          {
            list: [
              'Fine for many people: public blog drafts, casual emails and non-confidential notes, especially if you switch off the AI training control in your Grammarly account settings.',
              'Risky or prohibited: client NDAs, unreleased product specs, legal memos, healthcare/HIPAA notes, HR reviews, source code comments or regulated corporate laptops where third-party cloud AI tools are blocked.',
              'If you work with confidential text, read our dedicated [confidential work grammar guide](/grammar-checker-for-confidential-work/) or full [Iris vs Grammarly breakdown](/iris-vs-grammarly/).',
            ],
          },
        ],
      },
      {
        heading: 'How to switch to a 100% offline grammar app',
        art: { kind: 'Leaves things alone', look: 'sky' },
        blocks: [
          {
            p: 'If you want Grammarly-style fixes and tone rewrites without sending keystrokes to remote servers, [Iris](/) runs a local writing model directly on your Mac (Apple Silicon, macOS 15+) or Windows 10/11 PC. Press {⌃ ⌥ G} in Slack, Outlook, Mail, Word or any browser to preview changes before anything is replaced, or double-tap Control for a fast Quick Fix.',
          },
          {
            list: [
              'Reads the active text box only when you press the shortcut, never watching every keystroke continuously.',
              'Automatically ignores password fields and password managers.',
              'Works with Wi-Fi turned completely off after a one-time local model download.',
            ],
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      {
        q: 'Does Grammarly read everything I type?',
        a: 'Grammarly’s browser extension and desktop apps monitor active text fields where enabled and send text to Grammarly’s cloud platform for analysis. Password fields are typically excluded, and you can pause it per site or app.',
      },
      {
        q: 'Does Grammarly train AI on my writing?',
        a: 'Grammarly’s privacy policy states that it uses collected information to train its AI models, and personal-account users must adjust the training control in account settings to opt out.',
      },
      {
        q: 'What is the safest free alternative to Grammarly?',
        a: 'An on-device tool that never uploads text. The Iris grammar app runs local AI completely offline on Mac and Windows with zero accounts (open source, GPL-3.0), and rule-based Harper is another strong offline choice for technical writing.',
      },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Grammarly security page', href: 'https://www.grammarly.com/security' },
      { label: 'Grammarly privacy policy (effective 16 November 2026)', href: 'https://www.grammarly.com/privacy-policy' },
      { label: 'Grammarly plans page', href: 'https://www.grammarly.com/plans' },
    ],
  },

  {
    slug: 'how-to-check-grammar-offline',
    category: 'workflow',
    published: '2026-12-10',
    title: 'How to check grammar offline on Mac and Windows (2026) · Iris',
    description:
      'Step-by-step ways to check spelling, grammar and tone completely offline on Mac and Windows, from built-in OS tools and Harper to the free Iris offline grammar app.',
    h1: ['How to check', 'grammar offline'],
    short: 'Check grammar offline',
    cover: { art: { kind: 'stickers', look: 'offline' }, ghost: ['HOW', 'OFFLINE'], tone: 'tan' },
    answer: [
      'To check grammar offline on Mac or Windows, you can use built-in OS spellcheck for typos, a rule-based linter like Harper for fast local grammar rules, or the free Iris grammar app for full local-AI grammar and tone rewriting without internet.',
      'Unlike cloud checkers such as Grammarly, QuillBot or Wordtune, truly offline tools keep every draft on your device and work on flights, restricted corporate networks or Wi-Fi off.',
    ],
    sections: [
      {
        heading: 'Four ways to check grammar without internet',
        blocks: [
          {
            compare: {
              head: ['Option', 'Truly offline?', 'What it catches'],
              rows: [
                [
                  'Iris grammar app (Mac MLX & Windows GGUF)',
                  'Yes, 100% local after a one-time setup download.',
                  'Full grammar, spelling, punctuation, tone rewrites (Professional, Friendly, Shorter, Clearer) and Hinglish to English in any app.',
                ],
                [
                  'Harper (open-source Rust linter)',
                  'Yes, always local with zero model download.',
                  'Fast rule-based grammar and spelling catches in code editors, Obsidian and browsers; no AI tone rewrites.',
                ],
                [
                  'Apple Writing Tools (macOS 15.1+)',
                  'Partial: simple requests run on-device, while complex requests can route to Apple Private Cloud Compute.',
                  'Proofread and Rewrite inside native Mac apps; Apple Silicon Mac only (no Windows).',
                ],
                [
                  'Built-in OS spellcheck / LibreOffice',
                  'Yes, runs offline natively.',
                  'Basic spelling and simple punctuation; misses phrasing, context-dependent errors and tone.',
                ],
              ],
            },
          },
          {
            p: 'See our full [best offline grammar checkers guide](/best-offline-grammar-checkers/), [Iris vs Harper](/iris-vs-harper/) and [Iris vs Apple Writing Tools](/iris-vs-apple-writing-tools/) for deeper trade-offs.',
          },
        ],
      },
      {
        heading: 'Step-by-step: check grammar offline in any app with Iris',
        plate: 'pink',
        blocks: [
          {
            list: [
              '1. Install Iris: download the free Mac build ([Mac setup guide](/grammar-checker-for-mac/)) or Windows installer ([Windows setup guide](/grammar-checker-for-windows/)). No account or sign-up required.',
              '2. Complete the one-time local model download during setup (Tiny 471 MB for 4 GB PCs, Fast 1.2 GB for 8 GB+ laptops, or Best quality 4.6 GB for 16 GB+ machines).',
              '3. Turn Wi-Fi off if you like. Iris now runs completely locally on your computer.',
              '4. Place your cursor in any text box (Slack, Outlook, Mail, Word, Notes, Chrome or Safari) and press {⌃ ⌥ G}. Review the word-level diff, press Tab to switch tones, and press Return to apply (or {⌘ Z} to undo).',
            ],
          },
        ],
      },
      {
        heading: 'Verify any grammar tool before trusting it offline',
        art: { kind: 'Learns your words', look: 'sky' },
        blocks: [
          {
            p: 'The fastest real-world test: turn off Wi-Fi and run a grammar check on a paragraph with deliberate grammar mistakes. Cloud apps fail or fall back to basic red squiggles; an offline grammar app like Iris completes both Fix and tone rewrites at full speed.',
          },
          {
            p: 'Want to check whether your current tool uploads drafts or trains AI? Test it in our sourced [Grammar Privacy Checker](/tools/grammar-privacy-checker/).',
          },
        ],
      },
      { heading: 'What your computer needs for Iris', blocks: [requirements] },
    ],
    questions: [
      {
        q: 'Can I check grammar completely offline without Grammarly?',
        a: 'Yes. Install the Iris grammar app on Mac (Apple Silicon) or Windows 10/11, finish the one-time local model download, and press {⌃ ⌥ G} in any app with Wi-Fi turned off.',
      },
      {
        q: 'Does Microsoft Word check grammar offline?',
        a: 'Desktop Word provides basic offline spelling and simple grammar checks, while Microsoft Editor’s advanced clarity, formality and rewriting suggestions rely on cloud connectivity.',
      },
      {
        q: 'How much disk space and RAM does offline AI grammar checking need?',
        a: 'Iris runs on as little as 4 GB RAM and 471 MB of disk space on Windows using its Tiny local model, or 444 MB to 4.8 GB on Apple Silicon Macs depending on the model quality you pick.',
      },
    ],
    sources: [
      site,
      readmeSource,
      { label: 'Apple Intelligence overview', href: 'https://www.apple.com/apple-intelligence/' },
      { label: 'Apple Private Cloud Compute security', href: 'https://security.apple.com/blog/private-cloud-compute/' },
      { label: 'Harper GitHub repository', href: 'https://github.com/Automattic/harper' },
    ],
  },
];
