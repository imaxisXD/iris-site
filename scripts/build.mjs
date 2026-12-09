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
import { build } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssr = path.join(root, '.ssr');
const assetsDir = path.join(dist, 'assets');
const patternsDir = path.join(assetsDir, 'p');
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
// Under `pnpm dev`, the page reloads itself after each rebuild (scripts/dev.mjs). Never in a
// real build.
const reloadScript = process.env.IRIS_RELOAD
  ? `new EventSource('http://127.0.0.1:${process.env.IRIS_RELOAD}/').onmessage=()=>location.reload();`
  : '';

// 3. Render every HTML page & markdown twin into memory first so shared SVG masks and static
//    pattern SVGs can be extracted and deduplicated once across the entire site.
const { render, renderMarkdown, renderGuidesHub, renderGuidesHubMarkdown, renderPrivacyTool, renderPrivacyToolMarkdown, renderGuide, renderGuideMarkdown, guides } = await import(
  pathToFileURL(path.join(ssr, 'render.js')).href
);
const origin = (process.env.SITE_URL ?? 'https://iris.imabhishek.fyi').replace(/\/$/, '');
const CSS_PLACEHOLDER = '__IRIS_SITE_CSS__';

const outputs = [
  { dir: dist, html: render({ cssHref: CSS_PLACEHOLDER, scriptHref, reloadScript, origin }), md: renderMarkdown({ origin }) },
  { dir: path.join(dist, 'guides'), html: renderGuidesHub({ cssHref: CSS_PLACEHOLDER, reloadScript, origin }), md: renderGuidesHubMarkdown({ origin }) },
  { dir: path.join(dist, 'tools', 'grammar-privacy-checker'), html: renderPrivacyTool({ cssHref: CSS_PLACEHOLDER, toolScriptHref, reloadScript, origin }), md: renderPrivacyToolMarkdown({ origin }) },
  ...guides.map((guide) => ({
    dir: path.join(dist, guide.slug),
    html: renderGuide({ cssHref: CSS_PLACEHOLDER, reloadScript, origin, guide }),
    md: renderGuideMarkdown({ origin, guide }),
  })),
];

mkdirSync(patternsDir, { recursive: true });
cpSync(path.join(root, 'public'), dist, { recursive: true });
writeFileSync(path.join(assetsDir, scriptFile), scriptCode);
writeFileSync(path.join(assetsDir, toolScriptFile), toolScriptCode);

// 4. Extract static decorative Pattern/Wallpaper SVGs (`data-pattern-svg`) into cached
//    `/assets/p/<hash>.svg` files rendered via lazy `<img>`, keeping HTML tiny and pixel-identical.
const patternFiles = new Map();
const extractPatternSvgs = (html) =>
  html.replace(/<svg\b([^>]*\bdata-pattern-svg=""[^>]*)>([\s\S]*?)<\/svg>/g, (_, attrs, inner) => {
    const classMatch = attrs.match(/\bclass="([^"]*)"/);
    const styleMatch = attrs.match(/\bstyle="([^"]*)"/);
    const cleanAttrs = attrs
      .replace(/\s*data-pattern-svg=""/g, '')
      .replace(/\s*class="[^"]*"/g, '')
      .replace(/\s*style="[^"]*"/g, '')
      .trim();
    const svgDoc = `<svg xmlns="http://www.w3.org/2000/svg" ${cleanAttrs}>${inner}</svg>`;
    const h = hashOf(svgDoc);
    const filename = `${h}.svg`;
    if (!patternFiles.has(filename)) {
      patternFiles.set(filename, svgDoc);
      writeFileSync(path.join(patternsDir, filename), svgDoc);
    }
    const cls = classMatch ? ` class="${classMatch[1]}"` : '';
    const st = styleMatch ? ` style="${styleMatch[1]}"` : '';
    return `<img src="/assets/p/${filename}" alt="" aria-hidden="true" loading="lazy" decoding="async"${cls}${st}/>`;
  });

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
  page.html = hoistDataUris(extractPatternSvgs(page.html));
}

// 6. Build the shared immutable stylesheet: global.css + StyleX atomic CSS + hoisted SVG masks.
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
    `# Iris\n\n> ${home.description}\n\n## Pages\n\n${[home, ...rest].map((p) => `- [${p.title}](${p.loc}): ${p.description}`).join('\n')}\n\n## Optional\n\n- [Source code and README](https://github.com/imaxisXD/iris): Iris is open source under the MIT license.\n`,
  );
  console.log(`sitemap.xml + llms.txt  ${pages.length} pages`);
}
rmSync(ssr, { recursive: true, force: true });

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const { gzipSync } = await import('node:zlib');
const homeHtml = readFileSync(path.join(dist, 'index.html'), 'utf8');
console.log(
  `dist/index.html  ${kb(homeHtml.length)}  (gzip ${kb(gzipSync(homeHtml).length)})  + /guides/ + ${guides.length} guides  |  css ${kb(css.length)} (${maskVars.size} masks)  js ${kb(scriptCode.length)}  patterns ${patternFiles.size}`,
);
