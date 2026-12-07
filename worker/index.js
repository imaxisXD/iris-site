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
const DOCS_LINK = '<https://github.com/imaxisXD/iris#readme>; rel="service-doc"';
const SITEMAP_LINK = '</sitemap.xml>; rel="sitemap"';

function isLocalHost(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname.endsWith('.local');
}

function redirect301(location) {
  return new Response(null, {
    status: 301,
    headers: {
      Location: location,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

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

function pageLinkHeader(pathname) {
  return `<${pathname}index.md>; rel="alternate"; type="text/markdown", ${SITEMAP_LINK}, ${DOCS_LINK}`;
}

function decoratePage(response, url, isHttps) {
  const out = new Response(response.body, response);
  out.headers.append('Vary', 'Accept');
  if (response.ok) {
    out.headers.set('Link', pageLinkHeader(url.pathname));
    out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  }
  if (isHttps) {
    out.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return out;
}

async function serveMarkdownTwin(request, env, url) {
  const res = await env.ASSETS.fetch(request);
  if (!res.ok) return res;
  const canonicalPath = url.pathname.slice(0, -'index.md'.length) || '/';
  const out = new Response(res.body, res);
  out.headers.set('Content-Type', 'text/markdown; charset=utf-8');
  out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  out.headers.set('X-Robots-Tag', 'noindex, follow');
  out.headers.set('Link', `<${url.origin}${canonicalPath}>; rel="canonical"`);
  out.headers.set('Content-Signal', CONTENT_SIGNAL);
  out.headers.set('X-Content-Type-Options', 'nosniff');
  return out;
}

async function servePage(request, env, url) {
  const isHttps = url.protocol === 'https:';
  if (wantsMarkdown(request) && url.pathname.endsWith('/')) {
    const md = await env.ASSETS.fetch(new Request(new URL(`${url.pathname}index.md`, url), { method: 'GET' }));
    if (md.ok) {
      const text = await md.text();
      return new Response(request.method === 'HEAD' ? null : text, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
          Vary: 'Accept',
          Link: `<${url.origin}${url.pathname}>; rel="canonical"`,
          // An estimate, as Cloudflare's is: about four characters a token.
          'x-markdown-tokens': String(Math.ceil(text.length / 4)),
          'Content-Signal': CONTENT_SIGNAL,
          'X-Content-Type-Options': 'nosniff',
          ...(isHttps ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}),
        },
      });
    }
  }
  return decoratePage(await env.ASSETS.fetch(request), url, isHttps);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === PREFIX || pathname.startsWith(`${PREFIX}/`)) return handleRequest(request, ctx);

    // 1. Force HTTPS with a permanent 301 on live Cloudflare edge requests (which always carry
    //    cf-ray; local wrangler dev rewrites Host to the custom_domain without cf-ray), collapsing
    //    /index.html in the same hop so crawlers never see HTTP 200 duplicates or multi-hop chains.
    if (url.protocol === 'http:' && request.headers.has('cf-ray') && !isLocalHost(url.hostname)) {
      const target = new URL(url.href);
      target.protocol = 'https:';
      if (target.pathname === '/index.html' || target.pathname.endsWith('/index.html')) {
        target.pathname = target.pathname.slice(0, -'index.html'.length) || '/';
      }
      return redirect301(target.href);
    }

    // 2. Permanent 301 canonicalization for /index.html and non-trailing-slash directory pages
    //    (replacing Cloudflare's default 307 temporary redirects).
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (pathname === '/index.html' || pathname.endsWith('/index.html')) {
        const clean = pathname.slice(0, -'index.html'.length) || '/';
        return redirect301(`${url.origin}${clean}${url.search}`);
      }
      if (!pathname.endsWith('/') && !pathname.split('/').pop().includes('.')) {
        // Leave _redirects (/download, /code) untouched; only 301 when a directory page exists.
        const probe = await env.ASSETS.fetch(new Request(new URL(`${pathname}/`, url), { method: 'HEAD' }));
        if (probe.ok) {
          return redirect301(`${url.origin}${pathname}/${url.search}`);
        }
        return env.ASSETS.fetch(request);
      }
    }

    // 3. Explicit markdown twin files (/index.md, /<slug>/index.md): welcome for agents, noindex
    //    for search engines with a canonical Link back to the HTML page.
    if (pathname === '/index.md' || pathname.endsWith('/index.md')) {
      return serveMarkdownTwin(request, env, url);
    }

    // 4. Directory pages (/ and /<slug>/): HTML for browsers, or markdown when Accept prefers it.
    if (pathname.endsWith('/')) {
      return servePage(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
};
