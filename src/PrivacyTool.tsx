// Interactive Grammar Privacy Checker (/tools/grammar-privacy-checker/):
// Pick any grammar checker and writing scenario to inspect where your text goes, whether it
// trains AI models, whether it works offline, and its primary source — printed like the zine.
import * as stylex from '@stylexjs/stylex';
import { links } from './content';
import { checked } from './guides';
import { panel } from './Panel';
import { GetIris, GhostWord, PageTitle, PenLink, Platforms, RunningHead, Tape, Wordmark } from './parts';
import { PenRule, penLine, seedOf } from './pen';
import { font, ink, tex } from './tokens.stylex';

const MOBILE = '@media (max-width: 760px)';
const NARROW = '@media (max-width: 1000px)';

export type RiskTier = 'local' | 'hybrid' | 'cloud';

export type PrivacyToolEntry = {
  id: string;
  name: string;
  tier: RiskTier;
  verdict: string;
  where: string;
  aiTraining: string;
  offline: string;
  account: string;
  tones: string;
  license: string;
  guideHref?: string;
  guideLabel?: string;
  sourceLabel: string;
  sourceHref: string;
  notes: Record<'nda' | 'regulated' | 'research' | 'personal', string>;
};

export const USE_CASES: { id: 'nda' | 'regulated' | 'research' | 'personal'; label: string }[] = [
  { id: 'nda', label: 'Company NDA / client work' },
  { id: 'regulated', label: 'Legal / healthcare / privileged' },
  { id: 'research', label: 'Unpublished thesis / manuscript' },
  { id: 'personal', label: 'Everyday email & Slack' },
];

export const PRIVACY_TOOLS: PrivacyToolEntry[] = [
  {
    id: 'grammarly-free',
    name: 'Grammarly (Free)',
    tier: 'cloud',
    verdict: 'Uploads every sentence to the cloud',
    where: 'Grammarly’s cloud platform (remote servers).',
    aiTraining: 'Uses user content to train AI models by default on personal plans unless you opt out in account settings.',
    offline: 'No — requires an active internet connection.',
    account: 'Required (“Create account” on the Free plan).',
    tones: 'Basic checks free; full tone rewrites require paid plans.',
    license: 'Closed source.',
    guideHref: '/iris-vs-grammarly/',
    guideLabel: 'Read Iris vs Grammarly',
    sourceLabel: 'Grammarly privacy policy & security page',
    sourceHref: 'https://www.grammarly.com/privacy-policy',
    notes: {
      nda: 'High risk under NDA or corporate AI bans: your drafts leave your device and personal accounts default to AI training unless opted out.',
      regulated: 'Not suited for privileged legal notes or healthcare PHI on personal plans because text is processed on third-party consumer cloud servers.',
      research: 'Unpublished research and manuscripts are transmitted to cloud servers; check institutional IP rules and disable AI training controls.',
      personal: 'Convenient for casual writing if you accept cloud processing and toggle off AI model training in account settings.',
    },
  },
  {
    id: 'grammarly-business',
    name: 'Grammarly (Business)',
    tier: 'cloud',
    verdict: 'Cloud-processed (no AI training on team data)',
    where: 'Grammarly’s cloud platform (remote servers).',
    aiTraining: 'No — Grammarly states Business, Enterprise and Education plans do not train AI models on customer content.',
    offline: 'No — requires an active internet connection.',
    account: 'Required (paid managed team account).',
    tones: 'Included with paid Business / Enterprise subscription.',
    license: 'Closed source.',
    guideHref: '/iris-vs-grammarly/',
    guideLabel: 'Read Iris vs Grammarly',
    sourceLabel: 'Grammarly security page',
    sourceHref: 'https://www.grammarly.com/security',
    notes: {
      nda: 'Better than personal plans due to contractual no-training terms, but text still leaves your device and requires vendor security approval.',
      regulated: 'Requires a signed enterprise agreement / BAA where applicable; cannot be used in air-gapped or zero-cloud workflows.',
      research: 'Text still leaves your laptop for cloud processing, though it is excluded from model training under managed institutional tiers.',
      personal: 'Overkill and costly for individuals when free local tools keep everything on-device.',
    },
  },
  {
    id: 'apple-writing-tools',
    name: 'Apple Writing Tools',
    tier: 'hybrid',
    verdict: 'On-device first, escalates complex tasks to cloud',
    where: 'On-device on Apple Silicon first; complex requests route to Apple’s Private Cloud Compute (PCC) servers.',
    aiTraining: 'Apple states PCC data is processed only to fulfill your request and is not stored or accessible to Apple.',
    offline: 'Partial — short on-device checks work offline; heavier requests requiring PCC need internet.',
    account: 'No separate grammar account (built into Apple Silicon Macs, iPhone and iPad).',
    tones: 'Friendly, Professional, Concise, or a one-off Describe Your Change prompt (no custom saved rules).',
    license: 'Closed source (macOS / iOS only; no Windows).',
    guideHref: '/iris-vs-apple-writing-tools/',
    guideLabel: 'Read Iris vs Apple Writing Tools',
    sourceLabel: 'Apple Private Cloud Compute security blog',
    sourceHref: 'https://security.apple.com/blog/private-cloud-compute/',
    notes: {
      nda: 'Stronger privacy than typical cloud checkers, but long or complex NDA drafts can still escalate off-device to Private Cloud Compute.',
      regulated: 'Because heavier requests can leave the device for PCC, strict zero-egress legal or clinical environments should verify policy.',
      research: 'Works offline for short paragraphs; longer sections may fail without Wi-Fi or route through PCC.',
      personal: 'Great built-in baseline for Apple-only users; lacks word-level diffs, protected dictionaries and Windows support.',
    },
  },
  {
    id: 'languagetool-cloud',
    name: 'LanguageTool (Apps / Web)',
    tier: 'cloud',
    verdict: 'Official apps send text to cloud servers',
    where: 'LanguageTool’s cloud servers by default for official Mac, Windows and browser apps.',
    aiTraining: 'Text is transmitted over the internet for checking; see LanguageTool’s privacy policy for retention and improvement controls.',
    offline: 'No on official apps — offline requires self-hosting the Java/Docker server.',
    account: 'Optional for basic web checks; required for sync and Premium.',
    tones: 'AI paraphrasing and full style checks require LanguageTool Premium.',
    license: 'Core engine LGPL-2.1; hosted AI rewrites are proprietary.',
    guideHref: '/iris-vs-languagetool/',
    guideLabel: 'Read Iris vs LanguageTool',
    sourceLabel: 'LanguageTool privacy policy',
    sourceHref: 'https://languagetool.org/legal/privacy',
    notes: {
      nda: 'Official desktop apps and extensions upload text to remote servers — avoid for strict NDAs unless you self-host the local server.',
      regulated: 'Not zero-egress out of the box; regulated teams must self-host the open-source HTTP server locally.',
      research: 'Uploads drafts on the default apps; self-hosting removes cloud transit.',
      personal: 'Strong choice if you need 25+ languages and are comfortable with cloud checking.',
    },
  },
  {
    id: 'languagetool-local',
    name: 'LanguageTool (Self-Hosted)',
    tier: 'local',
    verdict: 'Stays 100% on your computer (technical setup)',
    where: 'Local HTTP server running via Java or Docker on your own machine or LAN.',
    aiTraining: 'None — nothing leaves your local network.',
    offline: 'Yes, once Java/Docker and local data files are configured.',
    account: 'None.',
    tones: 'Rule-based grammar/style only (cloud AI paraphrasing is not included in the local server).',
    license: 'Open source (LGPL-2.1).',
    guideHref: '/iris-vs-languagetool/',
    guideLabel: 'Read Iris vs LanguageTool',
    sourceLabel: 'LanguageTool local HTTP server docs',
    sourceHref: 'https://dev.languagetool.org/http-server',
    notes: {
      nda: 'Safe for strict NDAs at the network layer once configured — great if you need non-English languages and can maintain Docker/Java.',
      regulated: 'Strong zero-egress fit for technical teams that already self-host internal tools.',
      research: 'Keeps unpublished manuscripts offline across 25+ languages, though lacks local AI tone rewriting.',
      personal: 'Heavier setup than a click-to-install desktop app; official Mac/Windows apps do not point to localhost by default.',
    },
  },
  {
    id: 'quillbot',
    name: 'QuillBot',
    tier: 'cloud',
    verdict: 'Uploads text to cloud servers (opt-out required)',
    where: 'QuillBot’s cloud servers across web, browser extensions and desktop apps.',
    aiTraining: 'Text inputs may be stored by default; account holders can opt out of text storage and AI model training in privacy settings.',
    offline: 'No — requires an internet connection.',
    account: 'Account required for desktop apps and privacy settings.',
    tones: 'Free Paraphraser caps at 125 words and 2 modes; more modes require Premium.',
    license: 'Closed source.',
    guideHref: '/iris-vs-quillbot/',
    guideLabel: 'Read Iris vs QuillBot',
    sourceLabel: 'QuillBot privacy policy',
    sourceHref: 'https://quillbot.com/privacy',
    notes: {
      nda: 'Avoid for confidential client documents: text is uploaded to remote servers and storage/training settings must be manually opted out.',
      regulated: 'Unsuitable for privileged legal or medical drafts due to consumer cloud processing.',
      research: 'Popular for citations and summaries, but unpublished work leaves your device for cloud servers.',
      personal: 'Useful for short 125-word rewrites if you do not mind cloud processing and paywalled modes.',
    },
  },
  {
    id: 'wordtune',
    name: 'Wordtune',
    tier: 'cloud',
    verdict: 'Uploads text to AI21 Labs cloud servers',
    where: 'Cloud servers (AI21 Labs) via browser extensions, Word add-in and web editor.',
    aiTraining: 'Consumer accounts may be used in aggregate/anonymized form to improve models; business tiers offer stricter isolation.',
    offline: 'No — requires an active internet connection.',
    account: 'Required.',
    tones: 'Free Basic plan limits rewrites (~10/day); unlimited requires a paid plan.',
    license: 'Closed source.',
    guideHref: '/iris-vs-wordtune/',
    guideLabel: 'Read Iris vs Wordtune',
    sourceLabel: 'Wordtune privacy policy',
    sourceHref: 'https://www.wordtune.com/privacy-policy',
    notes: {
      nda: 'Not suitable for zero-cloud NDA policies because every sentence is transmitted to remote AI servers.',
      regulated: 'Requires enterprise contractual safeguards; avoid consumer plans for sensitive client or patient text.',
      research: 'Drafts leave your computer for cloud rewriting and hit daily free quotas quickly.',
      personal: 'Handy inside web browsers, but daily rewrite limits push frequent writers to a paid plan.',
    },
  },
  {
    id: 'harper',
    name: 'Harper',
    tier: 'local',
    verdict: 'Stays 100% on your computer (rule engine, no AI)',
    where: '100% local Rust rule engine inside your editor, browser extension or macOS app.',
    aiTraining: 'None — zero cloud, zero telemetry, zero AI model.',
    offline: 'Yes — 100% offline with sub-10ms speed and no model download.',
    account: 'None.',
    tones: 'No tone rewriting or paraphrasing — grammar, spelling and phrasing rules only.',
    license: 'Open source (Apache-2.0).',
    guideHref: '/iris-vs-harper/',
    guideLabel: 'Read Iris vs Harper',
    sourceLabel: 'Harper website & GitHub',
    sourceHref: 'https://writewithharper.com/',
    notes: {
      nda: 'Zero-egress safe for NDA code, docs and notes — especially inside VS Code, Obsidian and browsers.',
      regulated: 'Excellent deterministic offline privacy; zero text leaves the device.',
      research: 'Fast, private local proofreading for drafts without AI rewrites.',
      personal: 'Ideal if you want ultra-lightweight mechanical checks in editors; pair with Iris if you also want tone rewrites or Hinglish.',
    },
  },
  {
    id: 'iris',
    name: 'Iris',
    tier: 'local',
    verdict: 'Stays 100% on your computer (local AI + tones)',
    where: '100% local on your computer (Apple MLX on Mac, GGUF on Windows). 0 bytes of writing ever leave.',
    aiTraining: 'None — no cloud, no account, no app telemetry, no server that ever sees your text.',
    offline: 'Yes — works completely offline after a one-time setup model download.',
    account: 'None. Free forever on Mac and Windows.',
    tones: 'Fix plus Professional, Friendly, Shorter, Clearer, Funny, custom tones and Hinglish-to-English.',
    license: 'Open source (MIT).',
    guideHref: '/offline-grammar-checker/',
    guideLabel: 'Read how Iris works offline',
    sourceLabel: 'Iris source code & README on GitHub',
    sourceHref: 'https://github.com/imaxisXD/iris#readme',
    notes: {
      nda: 'Zero typed text ever leaves your device (and automatic update checks can be disabled in Settings › Updates).',
      regulated: 'Eliminates cloud transmission risk completely because there is no remote text-processing server; always confirm internal IT approval on managed machines.',
      research: 'Check theses, grant drafts and unpublished manuscripts offline while protecting technical terms in Settings › Words.',
      personal: 'Works in Slack, Mail, Outlook, Word, Notes and browsers with one shortcut — free forever with no caps.',
    },
  },
];

export const PRIVACY_TOOL_FAQS: { q: string; a: string }[] = [
  {
    q: 'Does Grammarly send my writing to the cloud or train AI on it?',
    a: 'Yes. Grammarly processes writing inside its cloud platform, and its privacy policy notes that on personal accounts it uses collected information to train AI models unless you adjust the training control in your account settings. Business and Enterprise tiers exclude customer content from model training.',
  },
  {
    q: 'Which grammar checkers work 100% offline without uploading text?',
    a: 'Iris (local AI with grammar fixes, tone rewriting and Hinglish on Mac and Windows), Harper (fast deterministic Rust rule engine without AI), and self-hosted LanguageTool (Java/Docker local HTTP server for 25+ languages) all process text strictly on your own device.',
  },
  {
    q: 'Does Apple Writing Tools keep everything offline?',
    a: 'Not always. Apple runs simpler Writing Tools checks on-device on Apple Silicon hardware, but routes more complex requests to Apple’s Private Cloud Compute servers, which require an internet connection.',
  },
  {
    q: 'How can I verify that Iris really never uploads what I type?',
    a: 'Iris is open source under the MIT license so anyone can inspect its code on GitHub, and once the one-time model downloads during setup, you can switch Wi-Fi off completely and keep fixing grammar and changing tones in any app.',
  },
];

const t = stylex.create({
  sheet: {
    position: 'relative',
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    boxShadow: '0 2px 2px rgb(42 26 22 / 0.1), 0 18px 30px -6px rgb(42 26 22 / 0.28), 0 46px 70px -10px rgb(42 26 22 / 0.3)',
    overflow: 'clip',
  },
  wrap: { position: 'relative', width: '100%', maxWidth: 1280, marginInline: 'auto', paddingInline: 'clamp(20px, 5vw, 72px)' },
  masthead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: { default: 24, [MOBILE]: 18 }, zIndex: 2 },
  home: { display: 'inline-flex', color: ink.i12, textDecoration: 'none' },
  nav: { display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.4vw, 28px)', flexWrap: 'wrap' },
  cover: { position: 'relative', isolation: 'isolate', paddingTop: { default: 'clamp(36px, 5vw, 68px)', [MOBILE]: 24 }, paddingBottom: { default: 'clamp(44px, 6vw, 76px)', [MOBILE]: 36 } },
  ghost: { display: { default: 'contents', [MOBILE]: 'none' } },
  coverStack: { display: 'flex', flexDirection: 'column', gap: { default: 24, [MOBILE]: 18 }, marginTop: { default: 24, [MOBILE]: 18 }, position: 'relative', zIndex: 1, maxWidth: '72ch' },
  lede: { fontSize: { default: 'clamp(15.5px, 1.4vw, 17.5px)', [MOBILE]: 15 }, lineHeight: 1.6, color: ink.i12, margin: 0 },

  // Interactive workbench on the pink plate
  spread: { position: 'relative', paddingBlock: { default: 'clamp(44px, 5.5vw, 80px)', [MOBILE]: 36 } },
  pink: {
    isolation: 'isolate',
    backgroundColor: 'rgb(246 172 207)',
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
  },
  green: {
    isolation: 'isolate',
    backgroundColor: 'rgb(178 216 186)',
    backgroundImage: `${tex.screen}, ${tex.streaks}`,
    backgroundSize: '96px 96px, 128px 128px',
  },
  stack: { display: 'flex', flexDirection: 'column', gap: { default: 'clamp(22px, 3vw, 36px)', [MOBILE]: 18 } },
  toolGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)',
    gap: { default: 'clamp(24px, 4vw, 56px)', [MOBILE]: 24 },
    alignItems: 'start',
    [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  controls: { display: 'flex', flexDirection: 'column', gap: 22 },
  groupLabel: { fontFamily: font.brush, fontSize: { default: 24, [MOBILE]: 21 }, lineHeight: 1.05, color: ink.i12, margin: 0 },
  btnGrid: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  pickBtn: {
    appearance: 'none',
    fontFamily: font.mono,
    fontSize: { default: 13, [MOBILE]: 12.5 },
    lineHeight: 1.3,
    paddingBlock: 9,
    paddingInline: 13,
    color: ink.i12,
    backgroundColor: ink.paper,
    backgroundImage: tex.paper,
    backgroundSize: '64px 64px',
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: 'rgb(42 26 22 / 0.28)',
    cursor: 'pointer',
    boxShadow: '0 2px 4px -2px rgb(42 26 22 / 0.2)',
    transitionProperty: 'transform, background-color, border-color',
    transitionDuration: '140ms',
    ':active': { transform: 'scale(0.98)' },
  },

  // Result paper slip
  resultSlip: {
    padding: { default: 'clamp(22px, 3vw, 34px)', [MOBILE]: '18px 16px' },
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  resultHead: { position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px 16px' },
  resultTitle: { margin: 0, fontFamily: font.brush, fontWeight: 400, fontSize: { default: 34, [MOBILE]: 28 }, lineHeight: 1.05, color: ink.i12 },
  badge: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    paddingBlock: 4,
    paddingInline: 9,
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: ink.i12,
  },
  verdictLine: { position: 'relative', margin: 0, fontSize: { default: 16, [MOBILE]: 14.5 }, fontWeight: 600, lineHeight: 1.5, color: ink.i12 },
  scenarioNote: {
    position: 'relative',
    margin: 0,
    paddingBlock: 12,
    paddingInline: 14,
    backgroundColor: 'rgb(42 26 22 / 0.05)',
    borderLeftWidth: 3,
    borderLeftStyle: 'solid',
    borderLeftColor: ink.pinkText,
    fontSize: { default: 14, [MOBILE]: 13.5 },
    lineHeight: 1.6,
    color: ink.i12,
  },
  factsDl: { position: 'relative', margin: 0, display: 'flex', flexDirection: 'column' },
  factRow: {
    display: 'grid',
    gridTemplateColumns: { default: '150px minmax(0, 1fr)', [MOBILE]: 'minmax(0, 1fr)' },
    gap: { default: '4px 16px', [MOBILE]: 2 },
    paddingBlock: 10,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'rgb(42 26 22 / 0.14)',
    fontSize: { default: 13.5, [MOBILE]: 13 },
    lineHeight: 1.55,
  },
  factDt: { fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: ink.i10, paddingTop: 2 },
  factDd: { margin: 0, color: ink.i12 },
  actionsRow: { position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 20px', paddingTop: 6 },
  shareBtn: {
    appearance: 'none',
    fontFamily: font.mono,
    fontSize: 12.5,
    paddingBlock: 7,
    paddingInline: 12,
    color: ink.i12,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: 'rgb(42 26 22 / 0.45)',
    cursor: 'pointer',
  },

  // Matrix table
  sectionTitle: { fontFamily: font.brush, fontWeight: 400, fontSize: { default: 'clamp(30px, 3.4vw, 44px)', [MOBILE]: 28 }, lineHeight: 1.05, margin: 0, color: ink.i12 },
  tableWrap: { width: '100%', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: { default: 13.5, [MOBILE]: 12.5 }, lineHeight: 1.55, color: ink.i11, minWidth: 640 },
  th: { textAlign: 'left', verticalAlign: 'bottom', paddingBlock: '0 10px', paddingInline: '0 18px', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600, color: ink.i10, borderBottomWidth: 1.5, borderBottomStyle: 'solid', borderBottomColor: 'rgb(42 26 22 / 0.45)' },
  td: { verticalAlign: 'top', paddingBlock: 13, paddingInline: '0 18px', borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: 'rgb(42 26 22 / 0.14)' },
  toolNameCell: { fontWeight: 600, color: ink.i12, whiteSpace: 'nowrap' },

  // FAQ
  qaGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 4fr) minmax(0, 8fr)',
    gap: { default: 'clamp(32px, 5vw, 80px)', [MOBILE]: 24 },
    alignItems: 'start',
    [NARROW]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  qaList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' },
  qaItem: { display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: { default: 14, [MOBILE]: 10 }, rowGap: 8, paddingBlock: { default: 20, [MOBILE]: 16 }, backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 6px' },
  qaNo: { minWidth: '2.2ch', fontSize: 12, letterSpacing: '0.08em', lineHeight: 1.9, color: ink.pinkText },
  q: { margin: 0, fontSize: { default: 'clamp(15px, 1.4vw, 17px)', [MOBILE]: 14.5 }, fontWeight: 560, lineHeight: 1.45, color: ink.i12 },
  a: { gridColumn: 2, margin: 0, fontSize: { default: 14.5, [MOBILE]: 13.5 }, lineHeight: { default: 1.7, [MOBILE]: 1.65 }, color: ink.i12, maxWidth: '60ch' },

  // Foot
  foot: { paddingBlock: { default: 'clamp(44px, 6vw, 72px)', [MOBILE]: 36 }, display: 'flex', flexDirection: 'column', gap: 22 },
  cta: { display: 'flex', flexWrap: 'wrap', alignItems: { default: 'center', [MOBILE]: 'flex-start' }, flexDirection: { default: 'row', [MOBILE]: 'column' }, gap: { default: '18px 24px', [MOBILE]: 10 } },
  ctaMeta: { display: 'flex', flexDirection: 'column', gap: 3, fontSize: { default: 12.5, [MOBILE]: 11.5 }, lineHeight: 1.4, color: ink.i12 },
  footMeta: { display: 'flex', flexWrap: 'wrap', gap: '8px 24px', fontSize: 12.5, color: ink.i12 },
});

const tierLabel = (tier: RiskTier) => (tier === 'local' ? '100% local' : tier === 'hybrid' ? 'Hybrid cloud' : 'Cloud upload');

export function PrivacyToolPage() {
  const initial = PRIVACY_TOOLS[0];
  const seed = seedOf('privacy-checker');
  return (
    <>
      <div {...stylex.props(t.sheet)}>
        <header {...stylex.props(t.wrap, t.masthead)}>
          <a href="/" aria-label="Iris home" {...stylex.props(t.home)}>
            <Wordmark size="34px" />
          </a>
          <nav aria-label="Iris" {...stylex.props(t.nav)}>
            <PenLink href="/#moment" out={false}>
              How it works
            </PenLink>
            <PenLink href="/#install" out={false}>
              Install
            </PenLink>
            <PenLink href="/guides/" out={false}>
              Guides
            </PenLink>
          </nav>
        </header>

        <main>
          <div {...stylex.props(t.cover)}>
            <span {...stylex.props(t.ghost)}>
              <GhostWord lines={['PRI', 'VATE']} tone="pink" style={{ right: '-0.04em', top: 24, fontSize: 'clamp(170px, 24vw, 340px)', zIndex: -1 }} />
            </span>
            <div {...stylex.props(t.wrap)}>
              <RunningHead cols={['Free tool', 'Grammar privacy checker', <time dateTime={checked.iso}>Verified {checked.words}</time>]} seed={seed} />
              <div {...stylex.props(t.coverStack)}>
                <PageTitle level={1} lines={['Grammar privacy', 'checker']} />
                <p {...stylex.props(t.lede)}>
                  Does your grammar checker upload what you type to the cloud or train AI models on your drafts? Pick your tool and what you write to get a sourced, side-by-side privacy audit.
                </p>
              </div>
            </div>
          </div>

          <section aria-label="Interactive privacy audit" {...stylex.props(t.spread, t.pink)} data-privacy-tool>
            <div {...stylex.props(t.wrap, t.stack)}>
              <RunningHead seed={seed + 11} cols={['01 of 02', 'Audit your tool']} />
              <div {...stylex.props(t.toolGrid)}>
                <div {...stylex.props(t.controls)}>
                  <div>
                    <h2 {...stylex.props(t.groupLabel)}>1. Pick your grammar checker</h2>
                    <div role="radiogroup" aria-label="Grammar checker" {...stylex.props(t.btnGrid)} style={{ marginTop: 12 }}>
                      {PRIVACY_TOOLS.map((tool, i) => (
                        <button
                          key={tool.id}
                          type="button"
                          role="radio"
                          aria-checked={i === 0 ? 'true' : 'false'}
                          data-pick-tool={tool.id}
                          {...stylex.props(t.pickBtn)}
                        >
                          {tool.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h2 {...stylex.props(t.groupLabel)}>2. What are you writing?</h2>
                    <div role="radiogroup" aria-label="Writing scenario" {...stylex.props(t.btnGrid)} style={{ marginTop: 12 }}>
                      {USE_CASES.map((u, i) => (
                        <button
                          key={u.id}
                          type="button"
                          role="radio"
                          aria-checked={i === 0 ? 'true' : 'false'}
                          data-pick-use={u.id}
                          {...stylex.props(t.pickBtn)}
                        >
                          {u.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div {...stylex.props(panel.sheet, t.resultSlip)} aria-live="polite" data-audit-card>
                  <span {...stylex.props(panel.grain)} />
                  <Tape style={{ left: '50%', top: -12, width: 96, height: 24, transform: 'translateX(-50%) rotate(-2deg)' }} />
                  <div {...stylex.props(t.resultHead)}>
                    <h3 {...stylex.props(t.resultTitle)} data-audit-name>
                      {initial.name}
                    </h3>
                    <span {...stylex.props(t.badge)} data-audit-tier={initial.tier}>
                      {tierLabel(initial.tier)}
                    </span>
                  </div>
                  <p {...stylex.props(t.verdictLine)} data-audit-verdict>
                    {initial.verdict}
                  </p>
                  <p {...stylex.props(t.scenarioNote)} data-audit-note>
                    {initial.notes.nda}
                  </p>
                  <dl {...stylex.props(t.factsDl)}>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>Where text goes</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-where>
                        {initial.where}
                      </dd>
                    </div>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>AI training</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-training>
                        {initial.aiTraining}
                      </dd>
                    </div>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>Works offline</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-offline>
                        {initial.offline}
                      </dd>
                    </div>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>Account</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-account>
                        {initial.account}
                      </dd>
                    </div>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>Tone rewrites</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-tones>
                        {initial.tones}
                      </dd>
                    </div>
                    <div {...stylex.props(t.factRow)}>
                      <dt {...stylex.props(t.factDt)}>Source code</dt>
                      <dd {...stylex.props(t.factDd)} data-audit-license>
                        {initial.license}
                      </dd>
                    </div>
                  </dl>
                  <div {...stylex.props(t.actionsRow)}>
                    <a href={initial.sourceHref} rel="noopener" data-audit-source style={{ fontSize: 13 }}>
                      Source: {initial.sourceLabel} ↗
                    </a>
                    <a href={initial.guideHref ?? '/guides/'} data-audit-guide style={{ fontSize: 13, fontWeight: 600 }}>
                      {initial.guideLabel ?? 'Read comparison'} →
                    </a>
                    <button type="button" data-copy-audit {...stylex.props(t.shareBtn)}>
                      Copy link to this audit
                    </button>
                  </div>
                </div>
              </div>
              <script
                type="application/json"
                data-privacy-data
                dangerouslySetInnerHTML={{ __html: JSON.stringify(PRIVACY_TOOLS).replace(/</g, '\\u003c') }}
              />
            </div>
          </section>

          <section aria-labelledby="matrix-title" {...stylex.props(t.spread)}>
            <div {...stylex.props(t.wrap, t.stack)}>
              <RunningHead seed={seed + 29} cols={['02 of 02', 'All 9 tools compared', `Checked ${checked.words}`]} />
              <h2 id="matrix-title" {...stylex.props(t.sectionTitle)}>
                Full privacy &amp; offline matrix
              </h2>
              <div {...stylex.props(t.tableWrap)}>
                <table {...stylex.props(t.table)}>
                  <thead>
                    <tr>
                      <th scope="col" {...stylex.props(t.th)}>Tool</th>
                      <th scope="col" {...stylex.props(t.th)}>Processing</th>
                      <th scope="col" {...stylex.props(t.th)}>AI training</th>
                      <th scope="col" {...stylex.props(t.th)}>Works offline</th>
                      <th scope="col" {...stylex.props(t.th)}>Open source</th>
                      <th scope="col" {...stylex.props(t.th)}>Deep dive</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PRIVACY_TOOLS.map((tool) => (
                      <tr key={tool.id}>
                        <th scope="row" {...stylex.props(t.td, t.toolNameCell)}>
                          {tool.name}
                        </th>
                        <td {...stylex.props(t.td)}>{tierLabel(tool.tier)}</td>
                        <td {...stylex.props(t.td)}>{tool.aiTraining}</td>
                        <td {...stylex.props(t.td)}>{tool.offline}</td>
                        <td {...stylex.props(t.td)}>{tool.license}</td>
                        <td {...stylex.props(t.td)}>
                          {tool.guideHref ? (
                            <a href={tool.guideHref}>{tool.guideLabel}</a>
                          ) : (
                            <a href={tool.sourceHref} rel="noopener">
                              Source
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section aria-labelledby="tool-faq-title" {...stylex.props(t.spread, t.green)}>
            <div {...stylex.props(t.wrap, t.stack)}>
              <RunningHead seed={seed + 71} cols={['Questions', 'Grammar privacy']} />
              <div {...stylex.props(t.qaGrid)}>
                <PageTitle id="tool-faq-title" lines={['You ask', 'Iris answers']} small />
                <ol {...stylex.props(t.qaList)}>
                  {PRIVACY_TOOL_FAQS.map((qa, i) => (
                    <li key={qa.q} {...stylex.props(t.qaItem)} style={{ backgroundImage: penLine(seed + 100 + i) }}>
                      <span aria-hidden {...stylex.props(t.qaNo)}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 {...stylex.props(t.q)}>{qa.q}</h3>
                      <p {...stylex.props(t.a)}>{qa.a}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer {...stylex.props(t.wrap, t.foot)}>
        <PageTitle lines={['Keep your words', 'on your computer']} small />
        <div {...stylex.props(t.cta)}>
          <GetIris ribbon="paper" />
          <span {...stylex.props(t.ctaMeta)}>
            <Platforms />
          </span>
        </div>
        <div {...stylex.props(t.footMeta)}>
          <PenLink ribbon="paper" out={false} href="/">
            Home
          </PenLink>
          <PenLink ribbon="paper" out={false} href="/guides/">
            All guides
          </PenLink>
          <PenLink ribbon="paper" out={false} href="/grammar-checker-for-confidential-work/">
            Confidential work &amp; NDAs
          </PenLink>
          <PenLink ribbon="paper" href={links.code}>
            Source code
          </PenLink>
          <span>Made by Abhishek · Free &amp; open source</span>
        </div>
        <PenRule seed={9} color="rgb(42 26 22 / 0.4)" />
      </footer>
    </>
  );
}
