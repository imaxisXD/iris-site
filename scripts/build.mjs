// Builds dist/: one prerendered HTML page with its CSS inlined and a few KB of script, plus
// public/ as it is. Cloudflare serves dist/ as static assets (wrangler.jsonc).
//
//   SITE_URL=https://iris.imabhishek.fyi node scripts/build.mjs
import { build as esbuild } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { transform as minifyCss } from 'lightningcss';
import { build } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssr = path.join(root, '.ssr');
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

// 2. The CSS: the paper and faces first (it declares the layer order), then StyleX's.
const css = minifyCss({
  filename: 'page.css',
  code: Buffer.from(readFileSync(path.join(root, 'src/global.css'), 'utf8') + '\n' + readFileSync(stylexCss, 'utf8')),
  minify: true,
  targets: { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 },
}).code.toString();

// 3. The script.
const js = await esbuild({
  entryPoints: [path.join(root, 'src/client.ts')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['safari16', 'chrome111', 'firefox113'],
  write: false,
});
// Under `pnpm dev`, the page reloads itself after each rebuild (scripts/dev.mjs). Never in a
// real build.
const reload = process.env.IRIS_RELOAD
  ? `;new EventSource('http://127.0.0.1:${process.env.IRIS_RELOAD}/').onmessage=()=>location.reload();`
  : '';
const script = js.outputFiles[0].text.trim() + reload;

// 4. The HTML.
const { render, renderMarkdown, renderGuide, renderGuideMarkdown, guides } = await import(pathToFileURL(path.join(ssr, 'render.js')).href);
const origin = (process.env.SITE_URL ?? 'https://iris.imabhishek.fyi').replace(/\/$/, '');
const html = render({ css, script, origin });

mkdirSync(dist, { recursive: true });
cpSync(path.join(root, 'public'), dist, { recursive: true });
writeFileSync(path.join(dist, 'index.html'), html);
// The same page as markdown, for agents that send Accept: text/markdown (worker/index.js).
writeFileSync(path.join(dist, 'index.md'), renderMarkdown({ origin }));
// 5. The guides (src/guides.ts): one page each at /<slug>/, the same CSS, no script but the
// analytics, and each with its markdown twin beside it, as the home page has.
for (const guide of guides) {
  mkdirSync(path.join(dist, guide.slug), { recursive: true });
  writeFileSync(path.join(dist, guide.slug, 'index.html'), renderGuide({ css, origin, guide }));
  writeFileSync(path.join(dist, guide.slug, 'index.md'), renderGuideMarkdown({ origin, guide }));
}
// With a known address, tell search engines and assistants where the pages are. Every page in
// dist/ with a canonical link goes in, found by walking dist/ rather than listed by hand, so a
// new page is in the sitemap and llms.txt the moment it's built (a page with `noindex` stays
// out). Its <lastmod> is its own `article:modified_time` when it has one (the guides' checked
// date), else the date of the last commit.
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
  // The home page first, then the rest by address, so the files only change when a page does.
  pages.sort((a, b) => (a.loc === `${origin}/` ? -1 : b.loc === `${origin}/` ? 1 : a.loc.localeCompare(b.loc)));
  const xml = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${xml(p.loc)}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`,
  );
  writeFileSync(path.join(dist, 'robots.txt'), `${readFileSync(path.join(root, 'public/robots.txt'), 'utf8').trimEnd()}\nSitemap: ${origin}/sitemap.xml\n`);
  // llms.txt (llmstxt.org): the same pages as a short Markdown list for AI assistants.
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
console.log(`dist/index.html  ${kb(html.length)}  + ${guides.length} guides  (gzip ${kb(gzipSync(html).length)})  css ${kb(css.length)}  js ${kb(script.length)}`);
