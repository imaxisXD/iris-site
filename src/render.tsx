// Renders the whole page to HTML at build time. React never reaches the browser.
import { renderToStaticMarkup } from 'react-dom/server';
import { downloads } from './content';
import { DownloadPage } from './Download';
import { GuidePage, GuidesHubPage } from './Guide';
import { checked, checkedOf, guides, type Guide } from './guides';
import { downloadMarkdown, guideMarkdown, guidesHubMarkdown, markdown, privacyToolMarkdown, questionEntries } from './markdown';
import { Page } from './Page';
import { PRIVACY_TOOL_FAQS, PrivacyToolPage } from './PrivacyTool';

export { guides };

const title = 'Iris Grammar App: Free Offline Grammar Checker (Mac & Windows)';
// Which computer this is, on <html data-os="mac|windows|other"> before anything draws (global.css
// swaps the words on it). ?os=mac|windows|other overrides it, to look at each.
// An iPhone or iPad says Mac; the page's touch rules take those over.
const OS_SCRIPT = `(function(){var d=document.documentElement,q=/[?&]os=(mac|windows|other)\\b/.exec(location.search),o=q&&q[1];if(!o){var n=navigator,p=((n.userAgentData&&n.userAgentData.platform)||n.platform||'')+' '+(n.userAgent||'');o=/Win/.test(p)?'windows':/Mac|iPhone|iPad/.test(p)?'mac':'other'}d.setAttribute('data-os',o)})()`;
const description =
  'Iris is a free offline grammar app and Grammarly alternative for Mac & Windows. Fix grammar and tone in any app with one shortcut. Local AI, no account.';
// What the share card shows, for people who can't see it.
const cardAlt =
  'Iris grammar app: fix your grammar, change your tone. Iris’s panel fixes “cant”, “tmrw” and “their” in a note, under a sun and butterflies.';

const APP_VERSION = '0.9.11';
const REPO_URL = 'https://github.com/imaxisXD/iris';
const AUTHOR_URL = 'https://github.com/imaxisXD';
const ENTITY_SAME_AS = [
  REPO_URL,
  'https://huggingface.co/collections/ImAXISOG/iris-writing-models-6afd5f1c54a5d9692f56c625',
  'https://huggingface.co/ImAXISOG',
  'https://alternativeto.net/software/iris-by-abhishek/',
];

// Page analytics: PostHog (project "Iris", US cloud), through our own proxy at /pollen
// (worker/index.js). Cookieless: no cookies or storage, no person profiles, no session replay;
// PostHog counts visitors with a daily hash on its side. It starts once the page has loaded, so it
// never competes with the cover's entry, and only on the site's own address, so `pnpm dev`, the
// checks and the screenshots don't count. The stub loader is PostHog's own snippet, verbatim
// (posthog.com/docs/libraries/js); the real library (array.js) comes through the proxy.
const POSTHOG_TOKEN = 'phc_u4QKuoTRNNFQ5CsZBFcEcFkkzcc55X5AvorQgSDZkNr3';
const POSTHOG_STUB = `!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);`;
// Passive funnel events across landing + guides (still 100% cookieless, zero PII).
const FUNNEL_HOOK = `document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||!window.posthog)return;var h=a.getAttribute('href')||'',p=location.pathname,s=a.closest('[data-site-bar],[data-jump-bar]')?'menu':a.closest('header')?'cover':a.closest('footer')?'footer':a.closest('#install')?'install':a.closest('#questions')?'faq':a.closest('#stars')?'stars':'body';if(a.hasAttribute('data-send-to-mac')){posthog.capture('mobile_send_to_computer',{path:p,surface:s});return}if(/\\.(dmg|zip|exe)$/i.test(h)){posthog.capture('download_click',{os:/\\.exe$/i.test(h)?'windows':'mac',arch:/arm64|(dmg|zip)$/i.test(h)?'arm':'x64',link:a.getAttribute('data-get')||'other',surface:s,path:p});return}if(h==='/download/'){posthog.capture('download_page_click',{path:p,surface:s});return}if(a.hasAttribute('data-quote')){posthog.capture('testimonial_click',{path:p,quote:Number(a.getAttribute('data-quote'))});return}if(a.hasAttribute('data-sponsor')){posthog.capture('sponsor_click',{path:p,where:a.getAttribute('data-sponsor')});return}if(h.charAt(0)==='/'&&h!=='/'&&h.indexOf('/#')!==0){posthog.capture('guide_nav_click',{from:p,to:h,slot:s});return}if(h.indexOf('github.com/imaxisXD/iris')!==-1){posthog.capture('github_click',{path:p,href:h,surface:s,link:a.hasAttribute('data-star')?'star':'other'})}},{passive:true});`;
const analyticsScript = (origin: string) => {
  if (!origin) return '';
  const host = new URL(origin).host;
  const init = `posthog.init(${JSON.stringify(POSTHOG_TOKEN)},{api_host:location.origin+'/pollen',ui_host:'https://us.posthog.com',defaults:'2026-08-30',cookieless_mode:'always',person_profiles:'never',disable_session_recording:true});${FUNNEL_HOOK}`;
  return `<script>(function(){if(location.host!==${JSON.stringify(host)})return;function go(){${POSTHOG_STUB}${init}}document.readyState==='complete'?go():addEventListener('load',go,{once:true})})()</script>`;
};

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Text as it reads on the page, without the [words](links) markup. */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\{([^}]+)\}/g, '$1');
const jsonLd = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c');

function softwareEntity(origin: string) {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${origin}/#software`,
    name: 'Iris',
    alternateName: ['Iris Grammar App', 'Iris Grammar Checker', 'Iris Offline Grammar Checker', 'Iris Writing App'],
    url: `${origin}/`,
    image: `${origin}/og.jpg`,
    screenshot: `${origin}/og.jpg`,
    softwareVersion: APP_VERSION,
    operatingSystem: 'macOS 15 or later (Apple Silicon); Windows 10 or 11 (64-bit, beta)',
    applicationCategory: 'UtilitiesApplication',
    applicationSubCategory: 'Grammar Checker',
    keywords: 'Iris grammar app, Iris grammar checker, offline grammar checker, free Grammarly alternative, local AI writing app, Mac grammar checker, Windows grammar checker, Hinglish to English',
    description,
    isAccessibleForFree: true,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    downloadUrl: `${REPO_URL}/releases/latest`,
    author: { '@type': 'Person', name: 'Abhishek', url: AUTHOR_URL },
    featureList: [
      '100% offline on-device grammar, spelling and punctuation checker',
      'Local AI tone rewriting: Professional, Friendly, Shorter, Clearer, Funny and custom tones',
      'System-wide shortcut in any Mac or Windows app with a text box',
      'Hinglish and Hindi translation into natural English',
      'Custom protected dictionary and per-app default tones',
      'Free and open source under the GPL-3.0 license with no account or cloud upload',
    ],
    sameAs: ENTITY_SAME_AS,
  };
}

function orgEntity(origin: string) {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'Iris',
    alternateName: ['Iris Grammar App', 'Iris Grammar Checker'],
    url: `${origin}/`,
    logo: { '@type': 'ImageObject', url: `${origin}/favicon.png` },
    sameAs: ENTITY_SAME_AS,
  };
}

/** The page as markdown, for agents that ask for it (src/markdown.ts). */
export const renderMarkdown = ({ origin = '' }: { origin?: string }) => markdown({ title, description, origin });

/** `origin` is where the site lives (SITE_URL at build time), for the canonical link and the
 *  share card, which need full addresses. */
export function render({ cssHref, scriptHref, reloadScript = '', origin = '' }: { cssHref: string; scriptHref: string; reloadScript?: string; origin?: string }) {
  const body = renderToStaticMarkup(<Page />);
  // Only the faces the first screen sets big; the rest swap in as they arrive.
  const fonts = ['martian', 'londrina', 'knewave'];
  const faqs = questionEntries();
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'Iris',
        alternateName: ['Iris Grammar App', 'Iris Grammar Checker', 'Iris Offline Grammar Checker'],
        url: `${origin}/`,
        description,
        publisher: { '@id': `${origin}/#organization` },
      },
      orgEntity(origin),
      softwareEntity(origin),
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((qa) => ({
          '@type': 'Question',
          name: qa.q,
          acceptedAnswer: { '@type': 'Answer', text: plain(qa.a) },
        })),
      },
    ],
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#78A2DC">
<meta name="color-scheme" content="light">
${origin ? `<link rel="canonical" href="${origin}/">` : ''}
<link rel="alternate" type="text/markdown" href="/index.md">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Iris">
${origin ? `<meta property="og:url" content="${origin}/">` : ''}
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="preload" as="image" href="/fable/flower.webp" fetchpriority="high">
<link rel="preload" href="/tex/screen.png" as="image">
<link rel="stylesheet" href="${cssHref}">
<script>${OS_SCRIPT}</script>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${body}
<script type="module" src="${scriptHref}"></script>
${reloadScript ? `<script>${reloadScript}</script>` : ''}
${analyticsScript(origin)}
</body>
</html>
`;
}

/** /download/: pick your computer (Download.tsx). */
export function renderDownload({ cssHref, scriptHref, reloadScript = '', origin = '' }: { cssHref: string; scriptHref: string; reloadScript?: string; origin?: string }) {
  const body = renderToStaticMarkup(<DownloadPage />);
  const url = `${origin}/download/`;
  const pageTitle = 'Download Iris for Mac or Windows: Free Offline Grammar App';
  const pageDesc = 'Download Iris, the free offline grammar app, for a Mac with an M1 chip or newer, Windows 10 or 11, or Windows on ARM. No account needed.';
  const fonts = ['martian', 'caveat-brush'];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', name: pageTitle, description: pageDesc, url, isPartOf: { '@id': `${origin}/#website` }, mainEntity: { '@id': `${origin}/#software` } },
      { ...softwareEntity(origin), downloadUrl: downloads.computers.map((c) => c.href) },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Iris', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Download', item: url },
        ],
      },
    ],
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<meta name="theme-color" content="#E6BEDE">
<meta name="color-scheme" content="light">
${origin ? `<link rel="canonical" href="${url}">` : ''}
<link rel="alternate" type="text/markdown" href="/download/index.md">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Iris">
${origin ? `<meta property="og:url" content="${url}">` : ''}
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(pageDesc)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${cssHref}">
<script>${OS_SCRIPT}</script>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${body}
<script type="module" src="${scriptHref}"></script>
${reloadScript ? `<script>${reloadScript}</script>` : ''}
${analyticsScript(origin)}
</body>
</html>
`;
}

export const renderDownloadMarkdown = ({ origin = '' }: { origin?: string }) => downloadMarkdown({ origin });

/** The /guides/ hub page: CollectionPage + ItemList of every comparison & workflow guide. */
export function renderGuidesHub({ cssHref, reloadScript = '', origin = '' }: { cssHref: string; reloadScript?: string; origin?: string }) {
  const body = renderToStaticMarkup(<GuidesHubPage />);
  const url = `${origin}/guides/`;
  const hubTitle = 'Offline Grammar App Guides & Comparisons · Iris';
  const hubDesc =
    'Sourced guides to offline grammar checking, Iris vs Grammarly, Apple Writing Tools, Harper, LanguageTool, and Hinglish-to-English writing on Mac and Windows.';
  const fonts = ['martian', 'londrina', 'knewave'];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Guides & comparisons',
        description: hubDesc,
        url,
        dateModified: checked.iso,
        isPartOf: { '@id': `${origin}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: guides.map((gd, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: gd.short,
            url: `${origin}/${gd.slug}/`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Iris', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: url },
        ],
      },
    ],
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(hubTitle)}</title>
<meta name="description" content="${esc(hubDesc)}">
<meta name="theme-color" content="#78A2DC">
<meta name="color-scheme" content="light">
${origin ? `<link rel="canonical" href="${url}">` : ''}
<link rel="alternate" type="text/markdown" href="/guides/index.md">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Iris">
${origin ? `<meta property="og:url" content="${url}">` : ''}
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(hubTitle)}">
<meta property="og:description" content="${esc(hubDesc)}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta property="article:modified_time" content="${checked.iso}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(hubTitle)}">
<meta name="twitter:description" content="${esc(hubDesc)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${cssHref}">
<script>${OS_SCRIPT}</script>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${body}
${reloadScript ? `<script>${reloadScript}</script>` : ''}
${analyticsScript(origin)}
</body>
</html>
`;
}

export const renderGuidesHubMarkdown = ({ origin = '' }: { origin?: string }) => guidesHubMarkdown({ origin });

/** The interactive Grammar Privacy Checker micro-tool at /tools/grammar-privacy-checker/. */
export function renderPrivacyTool({ cssHref, toolScriptHref, reloadScript = '', origin = '' }: { cssHref: string; toolScriptHref: string; reloadScript?: string; origin?: string }) {
  const body = renderToStaticMarkup(<PrivacyToolPage />);
  const url = `${origin}/tools/grammar-privacy-checker/`;
  const toolTitle = 'Grammar Privacy Checker: Does Your Grammar App Train AI or Upload Text? · Iris';
  const toolDesc =
    'Interactive sourced privacy checker comparing Grammarly, Apple Writing Tools, LanguageTool, QuillBot, Wordtune, Harper and Iris on cloud uploads, AI training and offline support.';
  const fonts = ['martian', 'londrina', 'knewave'];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Grammar Privacy Checker',
        url,
        description: toolDesc,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (Web Browser)',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Person', name: 'Abhishek', url: AUTHOR_URL },
        publisher: orgEntity(origin),
        dateModified: checked.iso,
      },
      {
        '@type': 'FAQPage',
        mainEntity: PRIVACY_TOOL_FAQS.map((qa) => ({
          '@type': 'Question',
          name: qa.q,
          acceptedAnswer: { '@type': 'Answer', text: qa.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Iris', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guides/` },
          { '@type': 'ListItem', position: 3, name: 'Grammar privacy checker', item: url },
        ],
      },
    ],
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(toolTitle)}</title>
<meta name="description" content="${esc(toolDesc)}">
<meta name="theme-color" content="#78A2DC">
<meta name="color-scheme" content="light">
${origin ? `<link rel="canonical" href="${url}">` : ''}
<link rel="alternate" type="text/markdown" href="/tools/grammar-privacy-checker/index.md">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Iris">
${origin ? `<meta property="og:url" content="${url}">` : ''}
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(toolTitle)}">
<meta property="og:description" content="${esc(toolDesc)}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta property="article:modified_time" content="${checked.iso}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(toolTitle)}">
<meta name="twitter:description" content="${esc(toolDesc)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${cssHref}">
<script>${OS_SCRIPT}</script>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${body}
<script type="module" src="${toolScriptHref}"></script>
${reloadScript ? `<script>${reloadScript}</script>` : ''}
${analyticsScript(origin)}
</body>
</html>
`;
}

export const renderPrivacyToolMarkdown = ({ origin = '' }: { origin?: string }) => privacyToolMarkdown({ origin });

/** A guide (guides.ts), on its own page at /<slug>/. Same paper, faces and share card as the
 *  landing page; no app script. */
export function renderGuide({ cssHref, reloadScript = '', origin = '', guide }: { cssHref: string; reloadScript?: string; origin?: string; guide: Guide }) {
  const body = renderToStaticMarkup(<GuidePage guide={guide} />);
  const url = `${origin}/${guide.slug}/`;
  const fonts = ['martian', 'londrina', 'knewave'];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.h1.join(' '),
        description: guide.description,
        image: `${origin}/og.jpg`,
        datePublished: guide.published,
        dateModified: checkedOf(guide).iso,
        author: { '@type': 'Person', name: 'Abhishek', url: AUTHOR_URL },
        publisher: { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'Iris', url: `${origin}/` },
        mainEntityOfPage: url,
        about: { '@type': 'SoftwareApplication', '@id': `${origin}/#software`, name: 'Iris', alternateName: 'Iris Grammar App', url: `${origin}/` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.questions.map((qa) => ({ '@type': 'Question', name: qa.q, acceptedAnswer: { '@type': 'Answer', text: plain(qa.a) } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Iris', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guides/` },
          { '@type': 'ListItem', position: 3, name: guide.short, item: url },
        ],
      },
    ],
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(guide.title)}</title>
<meta name="description" content="${esc(guide.description)}">
<meta name="theme-color" content="#78A2DC">
<meta name="color-scheme" content="light">
${origin ? `<link rel="canonical" href="${url}">` : ''}
<link rel="alternate" type="text/markdown" href="/${guide.slug}/index.md">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Iris">
${origin ? `<meta property="og:url" content="${url}">` : ''}
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(guide.title)}">
<meta property="og:description" content="${esc(guide.description)}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta property="article:published_time" content="${guide.published}">
<meta property="article:modified_time" content="${checkedOf(guide).iso}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(guide.title)}">
<meta name="twitter:description" content="${esc(guide.description)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${cssHref}">
<script>${OS_SCRIPT}</script>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${body}
${reloadScript ? `<script>${reloadScript}</script>` : ''}
${analyticsScript(origin)}
</body>
</html>
`;
}

/** A guide as markdown, for agents that ask for it (src/markdown.ts). */
export const renderGuideMarkdown = ({ origin = '', guide }: { origin?: string; guide: Guide }) => guideMarkdown({ guide, origin });
