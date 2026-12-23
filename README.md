# Iris site

The landing page for [Iris](https://github.com/imaxisXD/iris), printed like the app: a riso
zine on warm paper, a sky plate under the flower, a pink plate for privacy, pen
lines that wobble and brush marks with frayed ends. Iris's own [DESIGN.md](../grammly-alt/DESIGN.md)
is the rulebook here too; where the web needs something the app doesn't have, it's noted in
the code.

## How it's built

- **React at build time only.** `src/Page.tsx` is rendered to static HTML once
  (`src/render.tsx`). No React, no hydration, no framework in the browser.
- **StyleX** for every style (`@stylexjs/unplugin` in Vite). Its atomic CSS is inlined into
  the page with `src/global.css` (fonts, the paper, base rules), about 18 KB. The testimonials,
  the sponsor, the stars and the download page are drawings placed to the pixel, so theirs is plain
  CSS in `src/sections.css`, which comes last and names every class after its section.
- **About 10 KB of script** (`src/client.ts`): the tone tabs, the shelf of versions (off for now), the
  video and its Pause button, the cover's garden, the foot's sign-off, and ⌃ ⌥ G on the
  page. Everything still reads without it.
- **Page analytics: PostHog**, project "Iris" (its own free org, US cloud). PostHog's stub
  snippet in `src/render.tsx` starts after the page loads and loads the library from our own
  `/pollen/*`, which `worker/index.js` (PostHog's Cloudflare proxy Worker) passes to PostHog;
  every other request is a plain asset (`run_worker_first` in `wrangler.jsonc`). Cookieless: no
  cookies or storage, no person profiles, no session replay. That means no countries either:
  PostHog drops the IP before geo lookup. It only runs on the `SITE_URL` host, so `pnpm dev`,
  the checks and the screenshots never count.
- **A markdown version for AI agents.** `src/markdown.ts` writes the page as markdown
  (`dist/index.md`), from the same data the page draws; the build fails if the page asks a
  question it has no words for. A request that prefers `Accept: text/markdown` gets it from the
  Worker (pages wake it: `/` and any path ending in `/`); browsers get the HTML, both with
  `Vary: Accept`. A page in its own folder gets the same by writing an `index.md` beside its
  `index.html`. `robots.txt` carries a Content Signal welcoming AI search, answers and training.
- **The cover's garden is a storyboard** (`src/Garden.tsx`, first drawn by a Fable 5.2
  agent): Iris's flower, built part by part from the app's own rig
  (`scripts/fable-flower.mjs` ports `IrisRig.swift`), the sun and four butterflies, in depth
  planes. ⌃ ⌥ G goes down, Iris's panel pops out of the bloom, three butterflies each fly
  from their own spot to one of its fixes, and Return finishes as the app does
  (`IrisRig.swift`'s "Done"): the panel goes at once, the flower flicks its front petal onto
  the text, where it lands as a stamp with a tick, and Iris's note says "replaced", Undo
  with ⌘ Z. `TIMING` and one config
  per part sit at the top, and the build fails if a keyframe drifts from them. It plays
  on a loop, pauses while scrolled away or at the cover's pause button, and holds still under
  Reduce Motion.
- **The cover's entry** (`src/Entry.ts`) plays once as the page shows. It opens before
  sunrise: night blue over the sky, the sun climbing up from below the frame. As the day comes
  up, About's camera pulls focus on the sky: the clouds come into focus from their corners, TONE
  prints in, the headline rises line by line and its ✻ spins in, the copy rises and stamps down,
  ⌃ ⌥ G drop in, the flower grows from its foot and the butterflies flutter in; then, at about
  2.4s, the garden wakes. A storyboard, one `TIMING` and a config per element sit at the top;
  its springs are real springs, written into CSS `linear()` easing at build time. CSS only, so
  the words are there without the script, and never under Reduce Motion.
- **The air round both skies** (`src/Atmosphere.tsx`) is About's meadow in the app
  (`MakersJourney.swift`), the same pieces at the same values. On the cover, towering cumulus
  as anime background art paints them, grown and lit as one billowing surface and printed in
  riso through an 8×8 screen in the sky's blues (`scripts/clouds.mjs`): one hanging from each
  top corner, the sun tucked under the right one (from 1024px), and a bank rising behind the
  garden, all a little soft through About's lens and drifting slowly. Their edges run past the
  frame, so they never show a cut; they're held to the frame's edges (the sun's to the sun),
  and at any width they hang behind the wordmark and the nav but keep clear of the headline and
  the copy. Warm beams fall from the sun, each on its own uneven breath and swaying a little about
  it, as light through moving air does; dust drifts through them and petals ride the breeze;
  big soft grainy leaves rise into the bottom corners right in front of the lens (the left ones
  smaller), and small butterflies in five colours flit about the flower and the leaves, a little
  soft, never by the words. On the cover it runs on its own, looping with the
  garden; a paper pause button (About's) stops the garden and the air together (WCAG
  2.2.2), and as the cover scrolls away the clouds lag and the leaves run ahead. On the foot
  it comes out with the day as the page lifts off and follows the scroll: no clouds, the beams
  fan up from the rising sun, its rings, in the pale sky blue, turn slowly with a glow
  running out through them, and a small butterfly flits about over them. Under Reduce Motion it's a still moment.
- **One panel for the whole site** (`src/Panel.tsx`): the app's panel (`PanelView.swift`),
  tone names, the marked message, the keys, "into" an app on tape with its icon, Replace.
  Section 03, the cover and the ⌃ ⌥ G panel all use it. Where its footer would wrap it drops
  its key hints, and on a phone section 03's is laid out wider and zoomed down (`client.ts`),
  so its tones and its footer each stay on one line, as the app's.
- **⌃ ⌥ G works on the page.** The keys go down and the panel opens on the paragraph you're
  reading: Fix says "looks good", Tab tries hand-written tones (`content.ts`), Return puts
  one on the page, ⌘Z takes it back. With Iris installed, Iris takes the keys instead.
- **Every mark is drawn at build time** (`src/pen.tsx`): pen rules, hand boxes, marker
  swipes, the dry-brush button, the brush X. Each is seeded, so it always looks the same.
  Areas of ink are masks over the riso screen texture, never a flat fill.
- **Pictures come from Iris itself.** `scripts/assets.mjs` runs the app's own off-screen
  renders (`--readme-images`, `--snapshot`), lifts the flower, garden, icons and menu off
  their paper, encodes AVIF and WebP, subsets Iris's six fonts to WOFF2 and makes the paper and screen textures (a
  shape's ink is Iris's `PrintedInk` screen, with its lighter touch on dark ink).
  `scripts/sprites.mjs` prints the garden's sun, butterflies and petals the way Iris prints
  its sprites (`RisoArt.print`). `scripts/art.mjs` prints the backdrops behind the panels
  (flat riso plates with Iris's flower and ghost words) and the menu bar Mac's desktop;
  `scripts/app-icons.mjs` draws the apps the page names (Slack, Mail, Notes, 1Password…) in
  Iris's pen and riso, in their own colours, and the two computers Iris is for: a silver laptop
  with Apple's apple on its screen, and a graphite one with Windows' four blue panes. The results are committed, so a build never needs Iris.
- **How it works is drawn, not recorded** (`src/Desk.tsx`): the top left corner of a Mac on a
  torn pink sheet, its desktop a green plate with loops and brush-stroke flowers. Slack, Mail,
  Messages, Notes, Chrome and Safari take turns, simply drawn, each with a made-up reply in its
  box: the shortcut goes down, Iris's own flower grows by the box, the shared panel
  (`src/Panel.tsx`) marks the fixes, and Return puts them in. Every name and sentence is made
  up. Its storyboard is at the top of the file; `client.ts` runs the clock (only while it's on
  screen; Pause holds it), zooms its fixed canvas to the screen, follows the text box on a
  phone, and makes the steps beside it chapters; `global.css` turns the beats into motion.
  Under Reduce Motion it holds Iris's panel open in Slack.
- **Make it yours** shows Iris's own Settings window, as the app draws it, lying on a torn
  sheet of How it works' green. The list beside it (Tones, Words, Apps, Shortcuts) turns the window to that page;
  the pictures are the app's `--snapshot` renders, made by `scripts/assets.mjs` at a higher
  quality than the rest, since they're shown small and are mostly type.
- **Install is a collage** like Fix's: small torn sheets, each with a few drawn pieces on it.
  It shows the disk image
  in Downloads, Iris dragged to Applications in the window it opens, and the first-open dialog over Privacy &
  Security with Done and Open Anyway ringed. Under them, what a Mac needs and what a Windows
  PC will need, and why macOS asks.
- **Every Download Iris opens the download page** (`/download/`, `src/Download.tsx`), where people
  pick their own computer: Mac, Windows or Windows ARM, each with what it needs, its size and its
  file. Nothing guesses. The Mac and Windows lines beside a button (`Platforms` in `src/parts.tsx`)
  still download their own file straight away; Windows wears a stamped "beta" (`BetaStamp`: a
  hollow rubber stamp in ink through the screen, never a pill). A phone or tablet can't use any of
  them, so there the page sends itself to a computer instead (`src/send.ts`). The files and sizes
  are in `downloads` in `src/content.ts`: update the sizes with a release.
- **Testimonials are real Reddit comments** (`src/Voices.tsx`), word for word and each linked to
  the original, set in the system's own sans so they read as somebody else's words. A cut in a
  comment is marked with an ellipsis. The characters beside them are ours, not Reddit's. Each card
  is cut unevenly (`cut` in `LIES`), like the slips under Privacy: never a straight rectangle.
  They're two pages on one long wall, four comments to a page (`src/voices-client.ts`): arrows, ← →, a
  swipe or a sideways scroll (`src/swipes.ts`) turns it, never a clock. A black brushstroke (`src/thread.ts`) runs
  over the title and behind the cards from each page to the next, painted as you get there, and the
  last page's end is the first one's beginning, so it goes round without a break. Its way through
  is in `route`, measured from the title and the cards: with a card more or less, look at it at 390,
  530, 820 and 1440. Without the script the pages are one under another; Reduce Motion doesn't slide.
- **Sponsor and Stars** (`src/Thanks.tsx`, moved by `src/thanks-client.ts`): the app's About
  journal, open on a mended jar and a note in silver pen on a black page, with somebody's answer from
  Reddit taped to its foot (no orange tag there: it fights the pink), and a butterfly that
  brings a coin to the jar. Its two buttons are a pair, each in a soft light printed with the
  plate's grain: a cat on a sticker and a coffee. Point at one and it hops, and hearts or steam come
  out. The cat is GitHub's own mark, which their rules let a link to a GitHub page carry in black or
  white and otherwise untouched. It's never tilted or redrawn. (Their pages disagree on the Octocat
  itself, so it isn't used.) Then a night
  sky with one star for everyone who starred Iris, the count climbing as they come out and one falling now and then. The count is
  asked for at build time (`scripts/build.mjs`). Both rest finished in the HTML, pause off the
  screen, and hold still under Reduce Motion.
- **Those plates are different hours**: yellow at noon, pistachio in the afternoon, orchid at dusk on
  the download page, plum at night. Plates are never plain, never blue here, and never orange beside
  pink. The sponsor's drawings are the journal's: felt pen that dries out and smears, watercolour
  past the lines, never clean. The note is a picture of handwriting with its words as text beside
  it, so a change to `sponsor` in `src/content.ts` needs the picture written again. The biggest
  pictures wait until their plate is near (`data-held`).
- **The menu stays on the screen** (`SiteBar` in `src/ContentChrome.tsx`) on every page; its paper
  comes in as you scroll. On a phone the jump bar takes over once it's gone.
- **Questions** (`Questions` in `src/Page.tsx`) is printed on its own plate, as Privacy is on
  pink: the pale green of About's meadow haze in the app, with the running head, the stair title
  and the questions beside it. Branches hang and rise round it (`src/Branches.tsx`: a seeded dry
  brush, overprinted), seen through a lens as About's meadow is (`MakersJourney.swift`): far ones
  printed toward the haze and a touch soft, a sharp one under the title, and big soft grainy ones
  right in front of the lens at the corners. Scrolling slides the near ones past the far ones
  (`animation-timeline: view()`, where the browser has it). A breeze sways them once as the plate
  comes on screen and every one settles within 5s (WCAG 2.2.2); never under Reduce Motion. Near
  ones never sit over a question, and on a phone only the one under the list stays. One question
  is open at a time (`<details name>`, no script needed), the first to start. The open one lifts
  off the plate as a paper slip with a pink marker swipe under it; with the script the open one
  folds as the tapped one unfolds, on one curve, and the page is never scrolled for you. The
  plate ends the page: its green runs straight into the foot (`client.ts`,
  storyboard at the top of that part). Each is what someone asks
  before they download; Iris answers with a short lead in brush as it
  talks in its notes, then the plain answer. It's where What's new was: the shelf of versions
  is off for now, but `WhatsNew` still builds it (and its checks are commented out in
  `scripts/check.mjs`), so putting it back is one line in `Page`.
- **The foot** (`src/Footer.tsx`) waits under the page, pinned to the bottom of the window;
  at the end the page lifts off it like a sheet, and it comes forward out of the page's
  shade. It's the sky with the IRIS wordmark, big and cut off by the page's edge, drawn as
  the app draws it (`IrisLogo`), and a torn-off back-cover stub with the keys. As it comes into view the sun
  climbs out from behind the S and three butterflies land on the letters; over the foot the
  pointer is a butterfly. ⌃ ⌥ G there plays it again. Its height never changes.
- **Cloudflare Workers, static assets only** (`wrangler.jsonc`). Caching rules are in
  `public/_headers`, and `/code` redirects via `public/_redirects`.

Lighthouse (simulated mobile, slow 4G): performance 95, accessibility, best practices and
SEO 100. About 310 KB for the first view, 0 ms blocking time.

## Commands

```bash
pnpm install
pnpm dev            # build, serve with wrangler dev on :8788, rebuild on save and reload the page
pnpm build          # dist/ (SITE_URL=https://… for the canonical link and share card)
pnpm check          # use the built page in headless Chromium: tones, keys, questions, video
pnpm shoot          # full-page screenshots at 1440 and 390 into /tmp/iris-shots
pnpm garden         # the cover's garden at set times, and under Reduce Motion, into /tmp/iris-garden
pnpm typecheck
pnpm assets         # redo public/ from Iris (needs `swift build` in ../grammly-alt, or IRIS=…)
pnpm sprites        # reprint the garden's sprites into public/sprite
pnpm clouds         # reprint the cover's clouds into public/sprite
node scripts/fable-flower.mjs   # reprint the cover flower's parts from Iris's rig
node scripts/art.mjs            # reprint the backdrops and the menu bar Mac's desktop
node scripts/app-icons.mjs      # redraw the app icons
pnpm deploy         # by hand: build and `wrangler deploy` (needs `wrangler login` first)
pnpm indexnow       # after a deploy is live: tell Bing (ChatGPT search's index) and other IndexNow engines every page changed; or pass paths
```

## Deploying

Cloudflare builds and deploys every push to `main` itself (Workers Builds, connected to this
repo in the `iris-site` Worker's Settings › Builds): `pnpm run build`, then `npx wrangler deploy`.
Nothing runs `pnpm check` first, so run it locally (with `pnpm dev` up) before pushing.

## What's on the page

| Section | What's there |
|---|---|
| Cover | The sky plate, the stair headline, the garden where Iris fixes a note |
| How it works | Press, read, replace; a Mac drawn on the page, Iris fixing a reply in six apps in turn |
| Testimonials | Five real comments from Reddit, on unevenly cut paper over an editor's brush marks, each linked to the original |
| Fix and tones | The panel on a collage of printed sheets; Tab through the tones |
| Fix | Fixes, not rewrites: what Iris leaves alone |
| Privacy | The pink plate: the model runs on your Mac |
| Make it yours | Iris's Settings window on a green sheet; pick Tones, Words, Apps or Shortcuts to turn its page |
| Menu bar | A Mac's corner with Iris's menu open under its flower; setup in three steps |
| Install | Download, drag to Applications, open it once; what a Mac and a Windows PC need, and why macOS asks |
| Sponsor | The Iris fund: the app's journal open on a handwritten note and a mended jar; GitHub Sponsors and Buy Me a Coffee |
| Stars | A night sky with one star for each person who starred Iris on GitHub |
| Questions | A pale green plate, branches round it at three depths: you ask, Iris answers; the open question a paper slip. What it does, free, private, which apps, updates, Windows |
| What's new | Off for now (`WhatsNew` still builds it): each version an issue on a shelf, from Iris's Changelog.md |
| Foot | Go write something: download, links, and IRIS with the sun and butterflies on it |
| Download (`/download/`) | Its own page: pick Mac, Windows or Windows ARM; on a phone, send it to your computer |

The zine itself (`design-reference/` in the Iris checkout) is someone else's work and never
goes in this repo or on the site.
