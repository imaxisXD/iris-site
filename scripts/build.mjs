// Builds dist/: prerendered HTML pages sharing one hashed CSS stylesheet, one hashed client
// script, extracted static pattern SVGs, and deduplicated SVG masks hoisted into CSS custom
// properties so HTML stays lean and cacheable. Cloudflare serves dist/ as static assets.
//
//   SITE_URL=https://iris.imabhishek.fyi node scripts/build.mjs
import { createHash } from 'node:crypto';
import { build as esbuild } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { transform as minifyCss } from 'lightningcss';
import sharp from 'sharp';
import { build } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssr = path.join(root, '.ssr');
const assetsDir = path.join(dist, 'assets');
const patternsDir = path.join(assetsDir, 'p');
const bakeCacheDir = path.join(root, 'node_modules/.cache/iris-bake');
const hashOf = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);

// Empty dist/ but keep the folder, so a running `wrangler dev` keeps serving it.
mkdirSync(dist, { recursive: true });
for (const f of readdirSync(dist)) rmSync(path.join(dist, f), { recursive: true, force: true });
rmSync(ssr, { recursive: true, force: true });

// 1. The page, compiled for Node. StyleX turns every style into atomic classes and writes
//    them to .ssr/assets/stylex.css.
await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'src/render.tsx', outDir: ssr, emptyOutDir: true, minify: false },
});
const stylexCss = path.join(ssr, 'assets/stylex.css');
if (!existsSync(stylexCss)) throw new Error('StyleX wrote no CSS');

// 2. The client script, written as an immutable hashed module so it stays out of index.html.
const js = await esbuild({
  entryPoints: [path.join(root, 'src/client.ts')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['safari16', 'chrome111', 'firefox113'],
  write: false,
});
const scriptCode = js.outputFiles[0].text.trim();
const scriptFile = `app.${hashOf(scriptCode)}.js`;
const scriptHref = `/assets/${scriptFile}`;

const toolJs = await esbuild({
  entryPoints: [path.join(root, 'src/privacy-tool-client.ts')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['safari16', 'chrome111', 'firefox113'],
  write: false,
});
const toolScriptCode = toolJs.outputFiles[0].text.trim();
const toolScriptFile = `privacy-tool.${hashOf(toolScriptCode)}.js`;
const toolScriptHref = `/assets/${toolScriptFile}`;

const pickJs = await esbuild({
  entryPoints: [path.join(root, 'src/download-client.ts')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['safari16', 'chrome111', 'firefox113'],
  write: false,
});
const pickScriptCode = pickJs.outputFiles[0].text.trim();
const pickScriptFile = `download.${hashOf(pickScriptCode)}.js`;
const pickScriptHref = `/assets/${pickScriptFile}`;
// Under `pnpm dev`, the page reloads itself after each rebuild (scripts/dev.mjs). Never in a
// real build.
const reloadScript = process.env.IRIS_RELOAD
  ? `new EventSource('http://127.0.0.1:${process.env.IRIS_RELOAD}/').onmessage=()=>location.reload();`
  : '';

// GitHub's star count, read once here so the page never calls GitHub from a visitor's browser. No
// answer in 4 seconds, or a strange one: the page says the number in content.ts.
try {
  const res = await fetch('https://api.github.com/repos/imaxisXD/iris', { headers: { 'user-agent': 'iris-site-build' }, signal: AbortSignal.timeout(4000) });
  const { stargazers_count: n } = await res.json();
  if (res.ok && Number.isInteger(n) && n > 0) process.env.IRIS_STARS ??= String(n);
} catch {}

// 3. Render every HTML page & markdown twin into memory first so shared SVG masks and static
//    pattern SVGs can be extracted and deduplicated once across the entire site.
const { render, renderMarkdown, renderDownload, renderDownloadMarkdown, renderGuidesHub, renderGuidesHubMarkdown, renderPrivacyTool, renderPrivacyToolMarkdown, renderGuide, renderGuideMarkdown, guides } = await import(
  pathToFileURL(path.join(ssr, 'render.js')).href
);
const origin = (process.env.SITE_URL ?? 'https://iris.imabhishek.fyi').replace(/\/$/, '');
const CSS_PLACEHOLDER = '__IRIS_SITE_CSS__';

const outputs = [
  { dir: dist, html: render({ cssHref: CSS_PLACEHOLDER, scriptHref, reloadScript, origin }), md: renderMarkdown({ origin }) },
  { dir: path.join(dist, 'download'), html: renderDownload({ cssHref: CSS_PLACEHOLDER, scriptHref: pickScriptHref, reloadScript, origin }), md: renderDownloadMarkdown({ origin }) },
  { dir: path.join(dist, 'guides'), html: renderGuidesHub({ cssHref: CSS_PLACEHOLDER, reloadScript, origin }), md: renderGuidesHubMarkdown({ origin }) },
  { dir: path.join(dist, 'tools', 'grammar-privacy-checker'), html: renderPrivacyTool({ cssHref: CSS_PLACEHOLDER, toolScriptHref, reloadScript, origin }), md: renderPrivacyToolMarkdown({ origin }) },
  ...guides.map((guide) => ({
    dir: path.join(dist, guide.slug),
    html: renderGuide({ cssHref: CSS_PLACEHOLDER, reloadScript, origin, guide }),
    md: renderGuideMarkdown({ origin, guide }),
  })),
];

mkdirSync(patternsDir, { recursive: true });
mkdirSync(bakeCacheDir, { recursive: true });
cpSync(path.join(root, 'public'), dist, { recursive: true });
writeFileSync(path.join(assetsDir, scriptFile), scriptCode);
writeFileSync(path.join(assetsDir, toolScriptFile), toolScriptCode);
writeFileSync(path.join(assetsDir, pickScriptFile), pickScriptCode);

// 4. Bake static decorative SVGs (Patterns, Desk Wallpaper, Questions Branches, Cover Lens leaves,
//    and Cover Sunbeams) AND pre-softened sprites (Clouds, DOF/Flutter butterflies) into cached
//    immutable `/assets/p/<hash>.webp` files at build time so the browser runs ZERO live
//    <feTurbulence>, <feDisplacementMap>, <feGaussianBlur>, or per-frame CSS blur filters.
const bakedJobs = new Map();
const queueBake = (key, run) => {
  const filename = `${hashOf(key)}.webp`;
  if (!bakedJobs.has(filename)) bakedJobs.set(filename, run);
  return filename;
};

const parToObjectCss = (par) => {
  if (!par) return '';
  const m = par.match(/x(Min|Mid|Max)Y(Min|Mid|Max)(?:\s+(slice|meet))?/);
  if (!m) return '';
  const ox = m[1] === 'Min' ? 'left' : m[1] === 'Max' ? 'right' : 'center';
  const oy = m[2] === 'Min' ? 'top' : m[2] === 'Max' ? 'bottom' : 'center';
  const fit = m[3] === 'slice' ? 'cover' : 'contain';
  return `object-fit:${fit};object-position:${ox} ${oy}`;
};

const extractAndBakeAssets = (html) => {
  // 4a. Pattern & Wallpaper SVGs (`data-pattern-svg=""`)
  html = html.replace(/<svg\b([^>]*\bdata-pattern-svg=""[^>]*)>([\s\S]*?)<\/svg>/g, (_, attrs, inner) => {
    const classMatch = attrs.match(/\bclass="([^"]*)"/);
    const styleMatch = attrs.match(/\bstyle="([^"]*)"/);
    const vbMatch = attrs.match(/\bviewBox="([^"]*)"/);
    const parMatch = attrs.match(/\bpreserveAspectRatio="([^"]*)"/);
    let outW = 800, outH = 500;
    if (vbMatch) {
      const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        const aspect = parts[2] / parts[3];
        if (aspect >= 1) {
          outW = Math.min(800, Math.max(320, Math.round(parts[2])));
          outH = Math.max(1, Math.round(outW / aspect));
        } else {
          outH = Math.min(800, Math.max(320, Math.round(parts[3])));
          outW = Math.max(1, Math.round(outH * aspect));
        }
      }
    }
    const cleanAttrs = attrs
      .replace(/\s*data-pattern-svg=""/g, '')
      .replace(/\s*class="[^"]*"/g, '')
      .replace(/\s*style="[^"]*"/g, '')
      .replace(/\s*preserveAspectRatio="[^"]*"/g, '')
      .trim();
    const svgDoc = `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" ${cleanAttrs}>${inner}</svg>`;
    const filename = queueBake(`pat:v1:${outW}x${outH}:${svgDoc}`, () =>
      sharp(Buffer.from(svgDoc)).webp({ quality: 80, alphaQuality: 85 }).toBuffer(),
    );
    const cls = classMatch ? ` class="${classMatch[1]}"` : '';
    const objCss = parToObjectCss(parMatch?.[1]);
    const mergedStyle = [styleMatch?.[1], objCss].filter(Boolean).join(';');
    const st = mergedStyle ? ` style="${mergedStyle}"` : '';
    return `<img src="/assets/p/${filename}" alt="" aria-hidden="true" width="${outW}" height="${outH}" loading="lazy" decoding="async"${cls}${st}/>`;
  });

  // 4b. Pre-baked filtered artwork SVGs (`data-bake-svg="padX,padY,outW,outH[,eager]"`)
  html = html.replace(/<svg\b([^>]*\bdata-bake-svg="([^"]+)"[^>]*)>([\s\S]*?)<\/svg>/g, (_, attrs, spec, inner) => {
    const [pxRaw, pyRaw, wRaw, hRaw, loadMode] = spec.split(',');
    const padX = Number(pxRaw) || 0;
    const padY = Number(pyRaw) || 0;
    const outW = Number(wRaw) || 400;
    const outH = Number(hRaw) || 400;
    const eager = loadMode === 'eager';
    const vbMatch = attrs.match(/\bviewBox="([^"]*)"/);
    let cleanAttrs = attrs
      .replace(/\s*data-bake-svg="[^"]*"/g, '')
      .replace(/\s*class="[^"]*"/g, '')
      .replace(/\s*style="[^"]*"/g, '')
      .replace(/\s*preserveAspectRatio="[^"]*"/g, '')
      .trim();
    if (vbMatch && (padX > 0 || padY > 0)) {
      const [vx, vy, vw, vh] = vbMatch[1].trim().split(/[\s,]+/).map(Number);
      const nx = +(vx - vw * padX).toFixed(2);
      const ny = +(vy - vh * padY).toFixed(2);
      const nw = +(vw * (1 + 2 * padX)).toFixed(2);
      const nh = +(vh * (1 + 2 * padY)).toFixed(2);
      cleanAttrs = cleanAttrs.replace(/\bviewBox="[^"]*"/, `viewBox="${nx} ${ny} ${nw} ${nh}"`);
    }
    const svgDoc = `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" ${cleanAttrs}>${inner}</svg>`;
    const filename = queueBake(`bake:v1:${outW}x${outH}:${svgDoc}`, () =>
      sharp(Buffer.from(svgDoc)).webp({ quality: 84, alphaQuality: 90 }).toBuffer(),
    );
    const imgStyle =
      padX > 0 || padY > 0
        ? `position:absolute;left:${+(-padX * 100).toFixed(2)}%;top:${+(-padY * 100).toFixed(2)}%;width:${+((1 + 2 * padX) * 100).toFixed(2)}%;height:${+((1 + 2 * padY) * 100).toFixed(2)}%;max-width:none;pointer-events:none;display:block;object-fit:contain`
        : 'position:absolute;inset:0;width:100%;height:100%;max-width:none;pointer-events:none;display:block';
    return `<img src="/assets/p/${filename}" alt="" aria-hidden="true" width="${outW}" height="${outH}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" style="${imgStyle}"/>`;
  });

  // 4c. Pre-softened sprites (`data-soft-sprite="sigma,hue,sizeOr2x"`)
  html = html.replace(/<img\b([^>]*\bdata-soft-sprite="([^"]+)"[^>]*)\/?>/g, (tag, attrs, spec) => {
    const srcMatch = attrs.match(/\bsrc="([^"]+)"/);
    if (!srcMatch) return tag;
    const srcPath = srcMatch[1];
    const absSrc = path.join(root, 'public', srcPath.replace(/^\//, ''));
    if (!existsSync(absSrc)) return tag;
    const [sigmaRaw, hueRaw, sizeRaw] = spec.split(',');
    const sigma = Number(sigmaRaw) || 0;
    const hue = Number(hueRaw) || 0;
    const rawBuf = readFileSync(absSrc);
    const srcHash = hashOf(rawBuf);
    const filename = queueBake(`soft:v1:${srcHash}:${sigma}:${hue}:${sizeRaw || ''}`, async () => {
      let img = sharp(rawBuf);
      const meta = await img.metadata();
      if (sizeRaw === '2x') {
        img = img.resize((meta.width || 1) * 2, (meta.height || 1) * 2, { kernel: 'nearest' });
      } else if (Number(sizeRaw) > 0) {
        const sz = Number(sizeRaw);
        img = img.resize(sz, sz, { fit: 'contain', kernel: 'nearest', background: { r: 0, g: 0, b: 0, alpha: 0 } });
      }
      if (hue) img = img.modulate({ hue });
      if (sigma >= 0.3) img = img.blur(sigma);
      return img.webp({ quality: 84, alphaQuality: 90 }).toBuffer();
    });
    return tag
      .replace(/\s*data-soft-sprite="[^"]*"/g, '')
      .replace(/\bsrc="[^"]+"/, `src="/assets/p/${filename}"`)
      .replace(/image-rendering:\s*pixelated;?/g, '');
  });

  return html;
};

// 5. Hoist every inline `url("data:image/svg+xml,...")` across all pages into `:root` custom
//    properties in the shared immutable stylesheet (zero extra HTTP requests; huge HTML savings).
const unescapeHtml = (t) => t.replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
const maskVars = new Map();
const hoistDataUris = (html) =>
  html.replace(/url\((?:&quot;(data:image\/svg\+xml,[\s\S]*?)&quot;|"(data:image\/svg\+xml,[^"]*)"|&#x27;(data:image\/svg\+xml,[\s\S]*?)&#x27;|'(data:image\/svg\+xml,[^']*)')\)/g, (_, a, b, c, d) => {
    const uri = unescapeHtml(a ?? b ?? c ?? d);
    let name = maskVars.get(uri);
    if (!name) {
      name = `--u${maskVars.size}`;
      maskVars.set(uri, name);
    }
    return `var(${name})`;
  });

for (const page of outputs) {
  page.html = hoistDataUris(extractAndBakeAssets(page.html));
}

// Run all queued sharp rasterization jobs in parallel (disk-cached by content hash for fast rebuilds).
{
  const entries = [...bakedJobs.entries()];
  const concurrency = 8;
  let next = 0;
  const worker = async () => {
    while (next < entries.length) {
      const [filename, run] = entries[next++];
      const cached = path.join(bakeCacheDir, filename);
      const dest = path.join(patternsDir, filename);
      if (existsSync(cached)) {
        cpSync(cached, dest);
      } else {
        const buf = await run();
        writeFileSync(cached, buf);
        writeFileSync(dest, buf);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));
}

// 6. Build the shared immutable stylesheet: global.css + StyleX atomic CSS + sections.css (plain
//    CSS, last so it wins) + hoisted SVG masks.
const maskCss = maskVars.size
  ? `\n:root{${[...maskVars.entries()].map(([uri, name]) => `${name}:url("${uri}")`).join(';')}}`
  : '';
const css = minifyCss({
  filename: 'page.css',
  code: Buffer.from(
    readFileSync(path.join(root, 'src/global.css'), 'utf8') +
      '\n' +
      readFileSync(path.join(root, 'src/footerBuckets.css'), 'utf8') +
      '\n' +
      readFileSync(stylexCss, 'utf8') +
      '\n' +
      readFileSync(path.join(root, 'src/sections.css'), 'utf8') +
      maskCss,
  ),
  minify: true,
  targets: { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 },
}).code.toString();
const cssFile = `site.${hashOf(css)}.css`;
const cssHref = `/assets/${cssFile}`;
writeFileSync(path.join(assetsDir, cssFile), css);

// 7. Write all HTML pages & markdown twins.
for (const page of outputs) {
  mkdirSync(page.dir, { recursive: true });
  writeFileSync(path.join(page.dir, 'index.html'), page.html.replaceAll(CSS_PLACEHOLDER, cssHref));
  writeFileSync(path.join(page.dir, 'index.md'), page.md);
}

// 8. Sitemap, robots.txt & llms.txt: walk dist/ so every canonical non-noindex HTML page is listed.
if (origin) {
  const { execSync } = await import('node:child_process');
  let committed = new Date().toISOString().slice(0, 10);
  try {
    committed = execSync('git log -1 --format=%cs', { cwd: root, encoding: 'utf8' }).trim() || committed;
  } catch {}
  const meta = (html, re) => html.match(re)?.[1]?.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
  const pages = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const at = path.join(dir, e.name);
      if (e.isDirectory()) walk(at);
      else if (e.name === 'index.html') {
        const page = readFileSync(at, 'utf8');
        const loc = meta(page, /<link rel="canonical" href="([^"]+)"/);
        if (!loc || /<meta name="robots" content="[^"]*noindex/.test(page)) continue;
        pages.push({
          loc,
          lastmod: meta(page, /<meta property="article:modified_time" content="([^"]+)"/)?.slice(0, 10) ?? committed,
          title: meta(page, /<title>([^<]+)<\/title>/) ?? loc,
          description: meta(page, /<meta name="description" content="([^"]+)"/) ?? '',
        });
      }
    }
  };
  walk(dist);
  pages.sort((a, b) => (a.loc === `${origin}/` ? -1 : b.loc === `${origin}/` ? 1 : a.loc.localeCompare(b.loc)));
  const xml = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${xml(p.loc)}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`,
  );
  writeFileSync(path.join(dist, 'robots.txt'), `${readFileSync(path.join(root, 'public/robots.txt'), 'utf8').trimEnd()}\nSitemap: ${origin}/sitemap.xml\n`);
  const [home, ...rest] = pages;
  writeFileSync(
    path.join(dist, 'llms.txt'),
    `# Iris\n\n> ${home.description}\n\n## Pages\n\n${[home, ...rest].map((p) => `- [${p.title}](${p.loc}): ${p.description}`).join('\n')}\n\n## Optional\n\n- [Source code and README](https://github.com/imaxisXD/iris): Iris is open source under the GPL-3.0 license.\n`,
  );
  console.log(`sitemap.xml + llms.txt  ${pages.length} pages`);
}
rmSync(ssr, { recursive: true, force: true });

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const { gzipSync } = await import('node:zlib');
const homeHtml = readFileSync(path.join(dist, 'index.html'), 'utf8');
console.log(
  `dist/index.html  ${kb(homeHtml.length)}  (gzip ${kb(gzipSync(homeHtml).length)})  + /guides/ + ${guides.length} guides  |  css ${kb(css.length)} (${maskVars.size} masks)  js ${kb(scriptCode.length)}  baked ${bakedJobs.size}`,
);
