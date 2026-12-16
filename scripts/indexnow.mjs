// Tell Bing (and every other IndexNow engine: Yandex, Seznam, Naver…) which pages changed, so
// they recrawl now instead of whenever. Bing's index is what ChatGPT search and Copilot read, so
// this is how a new guide reaches them. Run it by hand after a deploy is live:
//
//   pnpm indexnow                 every page in dist/sitemap.xml
//   pnpm indexnow /some-guide/    just these paths
//
// The key is public by design: it's the file public/<key>.txt, which proves we own the host.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = (process.env.SITE_URL ?? 'https://iris.imabhishek.fyi').replace(/\/$/, '');
const host = new URL(origin).host;

const keyFile = readdirSync(path.join(root, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key in public/ (a 32-hex-character <key>.txt holding the key).');
const key = keyFile.slice(0, -4);

const args = process.argv.slice(2);
const urlList = args.length
  ? args.map((p) => new URL(p, origin).href)
  : [...readFileSync(path.join(root, 'dist/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

// The key must be live before an engine will take the list.
const live = await fetch(`${origin}/${keyFile}`);
if (!live.ok || (await live.text()).trim() !== key) throw new Error(`${origin}/${keyFile} isn't live yet: deploy first.`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `${origin}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URL(s)`);
if (res.status >= 400) process.exit(1);
