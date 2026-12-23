// The page as markdown, for AI agents. A request that prefers `Accept: text/markdown` gets this
// instead of the HTML (worker/index.js); build.mjs writes it to dist/index.md, and the page links
// it as its markdown alternate.
//
// Facts come from the same data the page draws (content.ts, the questions in Page.tsx), so they
// can't drift apart. Where the page's words are JSX, they're written out here once, and the build
// fails if a question is added or renamed without its words here.
import { downloads, draft, links, macRequirements, sponsor, stars, testimonials, tones, windows } from './content';
import { checked, checkedOf, guides, type Block, type Guide } from './guides';
import { PRIVACY_TOOLS, PRIVACY_TOOL_FAQS } from './PrivacyTool';
import { QUESTIONS } from './Page';
import { windowsKeys } from './parts';

/** The answers that are JSX on the page (keys, links, a Mac and a Windows version), in words. */
const ANSWERS: Record<string, string> = {
  'What does the Iris grammar app do?':
    'Iris is a free, offline grammar app and alternative to Grammarly that runs on your own computer. Press Control-Option-G (⌃⌥G) on a Mac, or Ctrl+Alt+G on Windows, in any text box and it fixes your spelling, grammar and punctuation, or rewrites your message as Professional, Friendly, Shorter, Clearer or Funny.',
  'Is the Iris grammar app safe and open source?': `Yes. Iris is open source under the GPL-3.0 license, runs locally on your computer with zero cloud calls or accounts, and ignores password fields automatically. Inspect the code on GitHub (${links.code}) or compare tools in the Grammar Privacy Checker (/tools/grammar-privacy-checker/).`,
  'Does what I write leave my computer?':
    'Never. Everything runs directly on your computer. Nothing goes to the cloud, nobody tracks you, and it works without Wi-Fi.',
  'Which apps does it work in?':
    'Any app with a text box: on a Mac, Slack, Mail, Messages, Notes, Chrome, Safari and more; on Windows, Slack, Outlook, Word, Notepad, Chrome, Edge and more. No browser extension or plugin needed. Highlight text to fix just that part.',
  'Will it change how I sound?':
    'Fix only corrects mistakes and keeps your voice intact, even your casual “hey.” Names, @mentions, links, and emoji stay untouched. Nothing changes until you press Return, and ⌘Z (Ctrl+Z on Windows) takes it back.',
  'Can I write in Hindi, Hinglish, or other languages?':
    'Type in Hindi or Hinglish (Hindi in English letters) and Iris translates it into natural English, with your original shown underneath. Spanish and other European languages often work too, but Iris isn’t trained on them, so check the meaning.',
  'How do I get updates?':
    'On a Mac, click the Iris flower in your top menu bar and choose Check for Updates… Iris downloads the new version and reopens itself. On Windows, click the Iris flower by your clock, go to Updates and press Check for updates, then Update & reopen. Iris downloads the new version, checks it really is Iris, and reopens itself.',
  'Is there a Windows version?': `Yes. Iris for Windows is out as a beta, for Windows 10 or 11 (64-bit): the same panel and tones, from a flower by your clock. [Download the installer](${links.downloadWindows}).`,
};

/** Plain-text Q&A pairs for both markdown and homepage FAQPage JSON-LD, guaranteed in sync. */
export function questionEntries(): { q: string; a: string }[] {
  const asked = new Set(QUESTIONS.map((x) => x.q));
  const stale = Object.keys(ANSWERS).filter((q) => !asked.has(q));
  if (stale.length) throw new Error(`markdown.ts answers questions the page no longer asks: ${stale.join('; ')}`);
  return QUESTIONS.map(({ q, a }) => {
    const words = typeof a === 'string' ? a : ANSWERS[q];
    if (!words) throw new Error(`markdown.ts has no words for the page's question "${q}": add them to ANSWERS`);
    return { q, a: words };
  });
}

function questions() {
  return questionEntries()
    .map(({ q, a }) => `### ${q}\n\n${a}`)
    .join('\n\n');
}

const table = (rows: [string, string][]) => ['| | |', '| --- | --- |', ...rows.map(([k, v]) => `| ${k} | ${v} |`)].join('\n');

/** `origin` is where the site lives (SITE_URL at build time). */
export function markdown({ title, description, origin }: { title: string; description: string; origin: string }) {
  const win = windows.requirements.length ? windows.requirements : ([['Needs', 'To be announced']] as [string, string][]);
  return `# ${title}

> ${description}

Iris is a free, open-source offline grammar app and writing assistant for Mac and Windows (beta). Its AI runs on your own computer: no cloud, no account, no tracking, and it works offline.

- Download for Mac (Apple silicon, macOS 15+): ${links.download}
- Download for Windows (beta, 10 or 11, 64-bit): ${links.downloadWindows}
- Download for a Windows 11 PC with an Arm chip (beta): ${links.downloadWindowsArm}
- Pick your computer: ${origin}/download/
- Source code: ${links.code}
- Website: ${origin}/

## How it works

1. **Press the shortcut.** Control-Option-G (⌃⌥G) on a Mac, Ctrl+Alt+G on Windows, in any app: Slack, Mail, Messages, Notes, Chrome, Safari, Outlook, Word, Notepad and more. Highlight text to fix just that part.
2. **Read.** See every fix highlighted before anything changes.
3. **Replace.** Press Return (Enter) to swap it in. ⌘Z (Ctrl+Z) undoes it anytime.

## Testimonials

${testimonials.list.map((q) => `- “${q.text}” ([u/${q.who} in ${testimonials.where}, ${q.date}](${q.url}))`).join('\n')}

## Fix or change tone

Fix corrects mistakes only. Or change the tone: ${tones.filter((t) => t.name !== 'Fix').map((t) => t.name).join(', ')}, or your own. Tab moves to the next tone, ⌘R (Ctrl+R) tries again, and nothing pastes until you press Return.

For example, “${draft}” becomes:

${table(tones.map((t) => [t.name, t.text]))}

- **Leaves things alone.** Names, @mentions, links, and emoji stay untouched.
- **Learns your words.** Change a word back and Iris asks if it should keep it. Say yes, and it leaves that word alone from then on.
- **Hinglish in, English out.** Write in Hinglish or Hindi. Iris turns it into natural English, with your original underneath.
- **Quick Fix.** Tap Control twice to skip the popup and fix your text right away, in 0.3 seconds. ⌘Z (Ctrl+Z) undoes it.

## Privacy: your words stay on your computer

Iris runs its AI directly on your computer. No cloud, no account, and no tracking. After a one-time download during setup, nothing you type ever leaves your computer, and it works without Wi-Fi. It automatically ignores password fields and password managers.

## Make it yours

- **Tones.** Add rules in plain English (“never use exclamation marks”) or make your own tones.
- **Words.** Names, brands, and special terms you never want Iris to change.
- **Apps.** Pick a default tone per app, like Professional in Mail or Friendly in Messages.
- **Shortcuts.** Change the keyboard shortcuts to whatever feels natural.

## Out of your way

Iris sits quietly as a little flower in the Mac menu bar, or by the clock in the Windows taskbar, with no cluttered window or Dock icon. It only runs when you call it, then goes to sleep automatically so it won’t slow your computer down. Setup takes about five minutes: allow access (on a Mac), a one-time download of the built-in AI so it works offline, and a practice sentence.

## Install

### On a Mac

1. Download [Iris.dmg](${links.download}) and double-click it. A window opens with Iris in it.
2. In that window, drag Iris onto the Applications folder so it can update itself.
3. Open it. The first time, macOS shows a warning: click Done, open System Settings › Privacy & Security, click Open Anyway, and confirm. After that, it opens normally.

Apple charges developers a yearly fee to remove that first-time warning. Since Iris is completely free, it skips the fee. Your Mac asks you to confirm just once and remembers through future updates.

${table(macRequirements)}

### On Windows (beta)

1. Download [Iris-Setup-x64.exe](${links.downloadWindows}). If your browser says it isn’t commonly downloaded, keep it (in Edge: ••• › Keep › Keep anyway). It installs just for you, with no administrator needed.
2. The first time, Windows may say “Windows protected your PC”. Click More info, then Run anyway. After that, it opens normally.
3. Click Install, then Finish. Iris opens and sets itself up, and lives by your clock from then on.

Windows warns about apps without a paid code-signing certificate, and this free beta doesn’t have one yet. Updates install from inside Iris, checked against Iris’s own signature.

${table(win)}

**Price:** free forever on Mac and Windows. The code is public, so anyone can check it’s safe: ${links.code}

## Sponsor or star Iris

Iris stays free, never behind a paywall. Sponsorship pays for ${sponsor.pays.join('; ')}: [${sponsor.github.label}](${sponsor.github.href}) or [${sponsor.coffee.label}](${sponsor.coffee.href}). ${sponsor.small}

> “${sponsor.reply.text}” ([u/${sponsor.reply.who} on Reddit, ${sponsor.reply.date}](${sponsor.reply.url}))

${stars} people have starred Iris on GitHub so far: ${links.code}

## Questions

${questions()}

## About

Made by Abhishek. Free and open source, built with Gemma 4 and Apple MLX. Report a problem: ${links.problem}
`;
}

/** /download/ in markdown. */
export function downloadMarkdown({ origin }: { origin: string }) {
  const full = (text: string) => text.replace(/\]\(\//g, `](${origin}/`);
  return `# ${downloads.title[0]}: ${downloads.title[1]}

> Iris fixes your grammar and changes your tone. Free, offline, no account needed.

${downloads.computers.map((c) => `- **${c.name}${c.beta ? ' (beta)' : ''}:** ${c.chip}, ${c.os}. ${c.size[0].toUpperCase()}${c.size.slice(1)}. [Download for ${c.name}](${c.href})`).join('\n')}

${downloads.help.map(({ q, a }) => `**${q}** ${full(a)}`).join('\n\n')}

More about Iris: ${origin}/
`;
}

// ── The guides (guides.ts), each as its own markdown twin at /<slug>/index.md ─────────────
/** A guide's words in markdown: its links stay links, and its {keys} are written out with
 *  Windows' own after them, as the page shows one or the other. */
const words = (text: string) =>
  text.replace(/\{([^}]+)\}/g, (_, k: string) => {
    const mac = k.split(' ');
    const win = windowsKeys(mac);
    return win.join('') === mac.join('') ? mac.join('') : `${mac.join('')} (${win.join('+')} on Windows)`;
  });

function block(b: Block): string {
  if ('p' in b) return words(b.p);
  if ('list' in b) return b.list.map((li) => `- ${words(li)}`).join('\n');
  if ('cons' in b) return b.cons.map((li) => `- ${words(li)}`).join('\n');
  if ('example' in b) return `You write: “${b.example.from}”\n\nIris gives you: “${b.example.to}”`;
  if ('needs' in b) {
    const win = windows.requirements.length ? windows.requirements : ([['Needs', 'To be announced']] as [string, string][]);
    return `**On a Mac**\n\n${table(macRequirements)}\n\n**On Windows (beta)**\n\n${table(win)}\n\nPrice: free forever on Mac and Windows.`;
  }
  const { head, rows } = b.compare;
  return [`| | ${head[1]} | ${head[2]} |`, '| --- | --- | --- |', ...rows.map((r) => `| ${r.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`)].join('\n');
}

export function privacyToolMarkdown({ origin }: { origin: string }) {
  const rows = [
    '| Tool | Processing | AI training | Works offline | License |',
    '| --- | --- | --- | --- | --- |',
    ...PRIVACY_TOOLS.map((x) => `| ${x.name} | ${x.tier === 'local' ? '100% local' : x.tier === 'hybrid' ? 'Hybrid cloud' : 'Cloud upload'} | ${x.aiTraining.replaceAll('|', '\\|')} | ${x.offline.replaceAll('|', '\\|')} | ${x.license.replaceAll('|', '\\|')} |`),
  ].join('\n');
  return `# Grammar privacy checker · Iris

> Check whether Grammarly, Apple Writing Tools, LanguageTool, QuillBot, Wordtune, Harper or Iris uploads your writing to the cloud or trains AI models on your drafts.

- Interactive tool: ${origin}/tools/grammar-privacy-checker/ (checked ${checked.words})
- Download Iris for Mac (Apple Silicon, macOS 15+): ${links.download}
- Download Iris for Windows (beta, 10 or 11, 64-bit): ${links.downloadWindows}

## Comparison matrix

${rows}

## Questions

${PRIVACY_TOOL_FAQS.map((qa) => `### ${qa.q}\n\n${qa.a}`).join('\n\n')}
`;
}

export function guidesHubMarkdown({ origin }: { origin: string }) {
  return `# Guides & comparisons · Iris

> Sourced guides to offline grammar checking, Iris vs Grammarly, Apple Writing Tools, Harper, LanguageTool, and Hinglish-to-English writing on Mac and Windows.

- Website: ${origin}/
- This page: ${origin}/guides/ (updated ${checked.words})
- Download for Mac (Apple silicon, macOS 15+): ${links.download}
- Download for Windows (beta, 10 or 11, 64-bit): ${links.downloadWindows}
- Download for a Windows 11 PC with an Arm chip (beta): ${links.downloadWindowsArm}

## Guides

${guides.map((g) => `- [${g.short}](${origin}/${g.slug}/): ${g.answer[0]}`).join('\n')}
`;
}

export function guideMarkdown({ guide, origin }: { guide: Guide; origin: string }) {
  return `# ${guide.h1.join(' ')}

> ${guide.description}

${guide.answer.join('\n\n')}

- Download for Mac (Apple silicon, macOS 15+): ${links.download}
- Download for Windows (beta, 10 or 11, 64-bit): ${links.downloadWindows}
- Download for a Windows 11 PC with an Arm chip (beta): ${links.downloadWindowsArm}
- This page: ${origin}/${guide.slug}/ (updated ${checkedOf(guide).words})

${guide.sections.map((s) => `## ${s.heading}\n\n${s.blocks.map(block).join('\n\n')}`).join('\n\n')}

## Questions

${guide.questions.map((qa) => `### ${qa.q}\n\n${words(qa.a)}`).join('\n\n')}

## Sources

Checked on ${checkedOf(guide).words}.

${guide.sources.map((s) => `- [${s.label}](${/^https?:/.test(s.href) ? s.href : origin + s.href})`).join('\n')}
`;
}
