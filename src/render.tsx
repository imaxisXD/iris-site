// Renders the whole page to HTML at build time. React never reaches the browser.
import { renderToStaticMarkup } from 'react-dom/server';
import assets from './assets.json';
import { GuidePage } from './Guide';
import { checked, guides, type Guide } from './guides';
import { guideMarkdown, markdown } from './markdown';
import { Page } from './Page';

export { guides };

const title = 'Iris: fix your grammar, change your tone';
// Which computer this is, on <html data-os="mac|windows|other"> before anything draws (global.css
// swaps the words and the download on it). ?os=mac|windows|other overrides it, to look at each.
// An iPhone or iPad says Mac; the page's touch rules take those over.
const OS_SCRIPT = `(function(){var d=document.documentElement,q=/[?&]os=(mac|windows|other)\\b/.exec(location.search),o=q&&q[1];if(!o){var n=navigator,p=((n.userAgentData&&n.userAgentData.platform)||n.platform||'')+' '+(n.userAgent||'');o=/Win/.test(p)?'windows':/Mac|iPhone|iPad/.test(p)?'mac':'other'}d.setAttribute('data-os',o)})()`;
const description =
  'A free, private Grammarly alternative for Mac and Windows. Fix grammar and change tone in any app with one shortcut. Works offline and never sends your writing to the cloud.';
// What the share card shows, for people who can't see it.
const cardAlt =
  'Iris: fix your grammar, change your tone. Iris’s panel fixes “cant”, “tmrw” and “their” in a note, under a sun and butterflies.';

// Page analytics: PostHog (project "Iris", US cloud), through our own proxy at /pollen
// (worker/index.js). Cookieless: no cookies or storage, no person profiles, no session replay;
// PostHog counts visitors with a daily hash on its side. It starts once the page has loaded, so it
// never competes with the cover's entry, and only on the site's own address, so `pnpm dev`, the
// checks and the screenshots don't count. The stub loader is PostHog's own snippet, verbatim
// (posthog.com/docs/libraries/js); the real library (array.js) comes through the proxy.
const POSTHOG_TOKEN = 'phc_u4QKuoTRNNFQ5CsZBFcEcFkkzcc55X5AvorQgSDZkNr3';
const POSTHOG_STUB = `!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);`;
const analyticsScript = (origin: string) => {
  if (!origin) return '';
  const host = new URL(origin).host;
  const init = `posthog.init(${JSON.stringify(POSTHOG_TOKEN)},{api_host:location.origin+'/pollen',ui_host:'https://us.posthog.com',defaults:'2026-08-30',cookieless_mode:'always',person_profiles:'never',disable_session_recording:true})`;
  return `<script>(function(){if(location.host!==${JSON.stringify(host)})return;function go(){${POSTHOG_STUB}${init}}document.readyState==='complete'?go():addEventListener('load',go,{once:true})})()</script>`;
};

/** The page as markdown, for agents that ask for it (src/markdown.ts). */
export const renderMarkdown = ({ origin = '' }: { origin?: string }) => markdown({ title, description, origin });

/** `origin` is where the site lives (SITE_URL at build time), for the canonical link and the
 *  share card, which need full addresses. */
export function render({ css, script, origin = '' }: { css: string; script: string; origin?: string }) {
  const body = renderToStaticMarkup(<Page />);
  // Only the faces the first screen sets big; the rest swap in as they arrive.
  const fonts = ['martian', 'londrina', 'knewave'];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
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
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${cardAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${cardAlt}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="preload" as="image" href="/fable/flower.webp" fetchpriority="high">
<link rel="preload" href="/tex/screen.png" as="image">
<script>${OS_SCRIPT}</script>
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Iris',
    operatingSystem: 'macOS 15 or later; Windows 10 or 11 (64-bit, beta)',
    applicationCategory: 'UtilitiesApplication',
    description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    downloadUrl: 'https://github.com/imaxisXD/iris/releases/latest',
  })}</script>
</head>
<body>
${body}
<script type="module">${script}</script>
${analyticsScript(origin)}
</body>
</html>
`;
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Text as it reads on the page, without the [words](links) markup. */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\{([^}]+)\}/g, '$1');

/** A guide (guides.ts), on its own page at /<slug>/. Same paper, faces and share card as the
 *  landing page; no script. */
export function renderGuide({ css, origin = '', guide }: { css: string; origin?: string; guide: Guide }) {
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
        dateModified: checked.iso,
        author: { '@type': 'Person', name: 'Abhishek' },
        publisher: { '@type': 'Organization', name: 'Iris', url: `${origin}/` },
        mainEntityOfPage: url,
        about: { '@type': 'SoftwareApplication', name: 'Iris', operatingSystem: 'macOS 15 or later; Windows 10 or 11 (64-bit, beta)', applicationCategory: 'UtilitiesApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.questions.map((qa) => ({ '@type': 'Question', name: qa.q, acceptedAnswer: { '@type': 'Answer', text: plain(qa.a) } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Iris', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: guide.short, item: url },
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
<meta property="og:image:alt" content="${cardAlt}">
<meta property="article:modified_time" content="${checked.iso}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(guide.title)}">
<meta name="twitter:description" content="${esc(guide.description)}">
<meta name="twitter:image" content="${origin}/og.jpg">
<meta name="twitter:image:alt" content="${cardAlt}">
${fonts.map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<script>${OS_SCRIPT}</script>
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
${body}
${analyticsScript(origin)}
</body>
</html>
`;
}

/** A guide as markdown, for agents that ask for it (src/markdown.ts). */
export const renderGuideMarkdown = ({ origin = '', guide }: { origin?: string; guide: Guide }) => guideMarkdown({ guide, origin });
