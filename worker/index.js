// The site's one bit of server: a first-party proxy for PostHog, so page analytics go to
// iris.imabhishek.fyi/pollen/… rather than a posthog.com address blockers drop. Everything else is
// static assets, served by Cloudflare before this Worker ever runs (wrangler.jsonc sends only
// /pollen/* here).
//
// PostHog's own Cloudflare Worker (posthog.com/docs/advanced/proxy/cloudflare), US region, with
// the /pollen prefix taken off first: theirs expects a host of its own.
const PREFIX = '/pollen';
const API_HOST = 'us.i.posthog.com';
const ASSET_HOST = 'us-assets.i.posthog.com';

async function handleRequest(request, ctx) {
  const url = new URL(request.url);
  const pathname = url.pathname.slice(PREFIX.length) || '/';
  const pathWithParams = pathname + url.search;

  if (pathname.startsWith('/static/') || pathname.startsWith('/array/')) {
    return retrieveAsset(request, pathWithParams, ctx);
  }
  return forwardRequest(request, pathWithParams);
}

async function retrieveAsset(request, pathname, ctx) {
  let response = await caches.default.match(request);
  if (!response) {
    response = await fetch(`https://${ASSET_HOST}${pathname}`);
    ctx.waitUntil(caches.default.put(request, response.clone()));
  }
  return response;
}

async function forwardRequest(request, pathWithSearch) {
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const originHeaders = new Headers(request.headers);
  originHeaders.delete('cookie');
  // Forward PostHog keys (Bearer phc_, phs_ or phx_), which the SDKs need. Strip any other credentials.
  if (!/^Bearer ph[csx]_/.test(originHeaders.get('authorization') ?? '')) {
    originHeaders.delete('authorization');
  }
  originHeaders.set('X-Forwarded-For', ip);

  const originRequest = new Request(`https://${API_HOST}${pathWithSearch}`, {
    method: request.method,
    headers: originHeaders,
    body: request.method !== 'GET' && request.method !== 'HEAD' ? await request.arrayBuffer() : null,
    redirect: request.redirect,
  });

  return await fetch(originRequest);
}

// ── Markdown for agents ─────────────────────────────────────────────────────────────────
// A page asked for with `Accept: text/markdown` (preferred at least as much as HTML) gets its
// markdown twin, the index.md build.mjs writes beside its index.html. Browsers never ask, so they
// get the HTML as before. Both carry `Vary: Accept`, so no cache hands one to the other.
// (Cloudflare's own "Markdown for Agents" does this on paid plans; this is the same, by hand.)
const CONTENT_SIGNAL = 'ai-train=yes, search=yes, ai-input=yes';   // as robots.txt says

/** The q of the first Accept entry that `match` accepts; 0 when none does. */
function quality(accept, match) {
  let best = 0;
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    if (!match(type.trim())) continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    best = Math.max(best, q ? Number(q.slice(2)) || 0 : 1);
  }
  return best;
}

function wantsMarkdown(request) {
  const accept = request.headers.get('accept') ?? '';
  const md = quality(accept, (t) => t === 'text/markdown');
  return md > 0 && md >= quality(accept, (t) => t === 'text/html');
}

function withVary(response) {
  const out = new Response(response.body, response);
  out.headers.append('Vary', 'Accept');
  return out;
}

async function servePage(request, env) {
  const url = new URL(request.url);
  if (wantsMarkdown(request) && url.pathname.endsWith('/')) {
    const md = await env.ASSETS.fetch(new Request(new URL(`${url.pathname}index.md`, url), { method: 'GET' }));
    if (md.ok) {
      const text = await md.text();
      return new Response(request.method === 'HEAD' ? null : text, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
          Vary: 'Accept',
          // An estimate, as Cloudflare's is: about four characters a token.
          'x-markdown-tokens': String(Math.ceil(text.length / 4)),
          'Content-Signal': CONTENT_SIGNAL,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
  }
  return withVary(await env.ASSETS.fetch(request));
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === PREFIX || pathname.startsWith(`${PREFIX}/`)) return handleRequest(request, ctx);
    // A page (wrangler.jsonc sends only / and paths ending in / here): HTML, or its markdown.
    return servePage(request, env);
  },
};
