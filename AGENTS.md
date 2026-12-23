# Portfolio agent instructions

Canonical instructions for any coding agent (Codex, Claude Code, others) working in this repository. `CLAUDE.md` only imports this file.

## What this is

The personal portfolio of **Ahmed Hamdan**, a cybersecurity graduate and full-stack developer (Laravel + React) who also writes poetry. The site is a radio: a full physical radio on the left (seven-segment LED display, a five-band FM dial from 88 to 108 MHz printed on six lines (WORK takes two), a tuning knob, a speaker), and a full-bleed LED wall plus content panel on the right. Tuning the dial is the navigation. Each station is a real static page.

The only live site is https://ahmedhamdan.pages.dev/ on Cloudflare Pages.

## Read before working

1. `PRODUCT.md`: who it is for, brand commitments, constraints (Impeccable product brief).
2. `docs/README.md`: map of the docs.
3. `docs/PLAN.md`: the build plan, phases, requirements (FR/QR IDs) and acceptance checks. Work phase by phase.
4. `docs/design/direction.md`: the design contract: tokens, anatomy, motion, sound, the wall animations, and the exact tuning numbers.
5. `docs/design/reference/g-radio-wall.html`: the approved interactive mock. **It is the visual and behavioural spec.** Port it faithfully; do not redesign it.
6. `docs/CONTENT.md`: what content exists, what is a placeholder, what Ahmed still has to supply.
7. `docs/DECISIONS.md`: decisions already made. Do not reopen them without Ahmed.

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server (background) | `npx astro dev --background`, then `npx astro dev status`, `npx astro dev logs`, `npx astro dev stop` |
| Type and template check | `npm run check` |
| Unit tests (tuning math, `node:test`) | `npm test` |
| Production build | `npm run build` (outputs `dist/`) |
| Preview the build | `npm run preview` |

Node >= 22.23.4 (Cloudflare uses Node 24). The dev and preview servers bind to `127.0.0.1` (see `astro.config.mjs`). Stop any server you start before you finish.

## Project map

```
src/
  content.config.ts        station collection schema (band, key, freq, title, ...) with build-time guards
  content/stations/<band>/<slug>.md   one file per station; id = URL (/work/elancer/), me/about is "/", a frontmatter slug overrides it (/poetry/, /contact/); `hidden: true` keeps one off the dial (security/morse at 99.9)
  content/reads/<path>.md  long reads outside the dial, each its own page opened in a new tab; id = URL (/work/elancer/security/, /manual/)
  content/ar/stations/<band>/<slug>.md   the Arabic words of a station (stationsAr), merged over the English file, which keeps pictures, links and layout; served under /ar/
  content/ar/reads/<path>.md   the Arabic words of a long read (readsAr), merged the same way; /ar/manual/, /ar/work/elancer/security/
  lib/dial.ts              dial constants (88–108 MHz, 4 MHz per band, the dial's six lines with WORK on two, the end of the dial, tuning numbers), the wall's scenes, and spacing guard
  lib/stations.ts          getStations() in dial order (with guards), stationPath(), HOME_ID, neighbours, spokenName, stationInfo() (with the billboard image)
  lib/reads.ts             getReads(lang): the long reads, the Arabic merged over the English (with guards); readPath()
  lib/tuning.ts            pure tuning math (nearest, strength, lock, AFC, seek, readouts, antenna); tests in tuning.test.ts
  lib/scale.ts             dial scale geometry shared by Radio.astro (build) and scripts/dial.ts and tuner.ts (run time: the needle, the frequency under a pointer); tests in scale.test.ts
  lib/morse.ts             the hidden station's Morse timeline (marks, letters, what is through at a moment); tests in morse.test.ts
  lib/roll.ts              the timing of a rolling wall picture (ELANCER, JAWLA: in, hold, out, dark); tests in roll.test.ts
  lib/cloud.ts             the wall's picture as a cloud of lights at different depths that the dial turns: it lines up only at the station's frequency; tests in cloud.test.ts
  lib/waves.ts             the wall's surface: real waves (the wave equation, one height per LED) from the pointer, a lock and the bass; tests in waves.test.ts
  lib/i18n.ts              the two languages: langOf(url), dir, localPath (/ar/...), englishPath, locales
  lib/bits.ts              dots packed as bits (MSB first, row by row) for the page data; tests in bits.test.ts
  lib/lcd.ts               the Arabic LCD row (54 × 14 dots): the name against the right edge, its searching flicker, the volume; tests in lcd.test.ts
  lib/sound.ts             pure sound and player math (per-frame sound targets, marquee, time, the volume ring and LCD readout, fades); tests in sound.test.ts
  lib/ui.ts                interface strings in one place: the English and the Arabic tables (UI, strings(lang))
  data/tracks.ts           the playlist in playing order (title, artist, file, colours); songs Ahmed approved only (docs/CONTENT.md, Music); a git-ignored tracks.local.ts may list local files for development
  scripts/main.ts          client entry: state, one rAF loop that sleeps when idle and while the tab is hidden, and the power-on (the radio opens switched off and tunes in to the page's station; the first page of a visit waits for its power button, then the full power-up with a segment test)
  scripts/state.ts         the one shared state object (tuner writes, everything else reads)
  scripts/tuner.ts         inputs (knob, dial drag, wheel, keys, links, back/forward, a swipe across the phone's LED strip), easing, AFC, lock
  scripts/dial.ts          moves the SVG scale: needle, lit row, marks, preset keys, seek links; on a phone, the needle's one-time hint that the dial moves
  scripts/readouts.ts      LCD (and the docked LCD, and VOLUME while it moves), lamps, meter, knob slider, antenna, stage head, speaker cone
  scripts/dock.ts          phones: the LCD docked at the top once the dial scrolls away, seek follow (and the next station's), the panel's height held between stations
  scripts/panel.ts         panel swap from <template>, decode, pixel resolve, static, idle, URL/title/announcement
  scripts/wall.ts          LED wall: band animations, billboards, the stations' scenes (PHOTOS' camera, CAPRI's face in a chat, JARVIS's growing graph, the hidden station's Morse lamp and tape), the cloud the dial turns, the waves over it, noise, music spectrum, the goodbye at the end of the dial; one canvas pixel per dot, scaled and masked by CSS; its LED colour follows the song
  scripts/ledfont.ts       the wall's 5×7 dot-matrix font (1×, or 2×/3× smoothed with Scale2x/Scale3x)
  scripts/audio.ts         Web Audio graph (music through the radio, its fader, static, whistle, lock click, the hidden station's beeps) and its per-frame tick; made when the music first plays
  scripts/player.ts        "What I listen to" playlist: started by the power button or tried at open, else by the first click or tap, with its fades; play/pause, previous/next, the song list, the song's position (a popover of LEDs), marquee, time, DIAL FX, each song's colours, and the volume in the speaker (and the phone's row)
  scripts/rotary.ts        turning a knob by hand (pointer capture, angle deltas): the tuning knob and the speaker
  scripts/photos.ts        photos open large: a modal dialog, the zoom out of and back into the frame, ← → and swipes
  scripts/note.ts          the note in the browser's console ("the back of the radio")
  scripts/lang.ts          the page's language (from <html lang>) and its string table, for every client script
  scripts/carry.ts         the language keys' switch keeps the moment: a note in sessionStorage so the other page opens on, tuned, with the song playing on
  og/card.ts               each station's link-preview card (1200×630 PNG), drawn at build time with sharp; og/woff.ts turns the self-hosted WOFF into TTF for it
  build/arabic.ts          build time: Arabic words in LED dots (Noto Kufi through sharp's Pango, nuqtas set apart); tests in arabic.test.ts
  build/app.ts             build time: the home-screen app: a web app manifest per language and its icons (the favicon drawn with sharp)
  layouts/Base.astro       html shell, fonts, meta
  layouts/RadioLayout.astro      every station page: radio left, program right; complete without JS
  layouts/ReadLayout.astro       a long read, laid out like a page of the radio's manual; no script
  components/Radio.astro   the radio object at rest (LCD, dial scale SVG, links, speaker grille built at build time), its phone head unit and the docked LCD
  components/Program.astro LED wall (dot grid, canvas, mask), stage head, panel, footer hint and player
  components/Player.astro  music player markup and the song list (a popover), rendered only when tracks.ts lists a song
  components/Panel*.astro  panel layouts: about, story, gallery, case, list, covers, projects, contact, signal (the hidden station) (+ PanelHead, Lede, Pic, Actions)
  components/NextStation.astro   the end of a station's panel on a phone: a link to the next station on the dial
  pages/index.astro        home (ME · ABOUT), with the schema.org WebSite and Person data
  pages/[...slug].astro    every other station, and the long reads
  pages/ar/                the Arabic pages: index.astro (/ar/) and [...slug].astro (the stations and the long reads)
  pages/404.astro          "NO SIGNAL" (not indexed)
  pages/og/[name].png.ts   the cards, at /og/<id>.png (og:image)
  pages/sitemap.xml.ts, pages/robots.txt.ts   the sitemap (every printed station and the long reads) and robots.txt
  pages/manifest.webmanifest.ts, pages/ar/manifest.webmanifest.ts, pages/icons/[name].png.ts, pages/apple-touch-icon.png.ts   the home-screen app's manifests and icons (src/build/app.ts)
  styles/global.css        design tokens, @font-face for DSEG, segment readout classes
  styles/panel.css         panel layout styles (global, scoped under .view; container queries)
public/fonts/              DSEG7 Classic Bold woff2 + SIL OFL licence (keep the licence file), RadioDot.woff2 (the LCD's dot-matrix letters)
tools/make-radiodot.py     builds RadioDot.woff2 from the wall's glyphs in src/scripts/ledfont.ts (Python, fonttools + brotli)
public/papers/             the research PDF RESEARCH links to (Ahmed's own, published at his request)
docs/                      plan, design contract, reference mock, content inventory, decisions
functions/audio/[file].ts  Cloudflare Pages byte ranges for static songs, so browsers can seek
.github/workflows/         legacy CI workflow, disabled in repository settings
```

Client modules load from one `<script>` in `RadioLayout.astro` (entry `src/scripts/main.ts`); each returns a render function that reports whether it still needs frames. Sound and the player start only when the page has a player. Keep them framework-free TypeScript.

## Hard rules

### Identity and copy
- Public name is **Ahmed Hamdan**. No nickname, handle or call sign anywhere in the site, metadata, alt text, or commit-visible copy.
- Describe him as a **cybersecurity graduate**, never a student.
- Gaza appears only in the ME band (About/Story), never as a headline or tagline.
- Never invent testimonials, clients, metrics, awards, employers, dates or project claims. Unknown content stays a visible placeholder with `placeholder: true`.
- English first, with an Arabic (RTL) page for every station under `/ar/` (2026-12-07). Arabic copy is casual Palestinian Arabic, Ahmed's own voice, not formal Arabic. Keep text out of images and canvases (the wall's and the LCD's Arabic dots are made at build time from strings): use logical CSS properties (`margin-inline`, `inset-inline-start`) in new CSS.

### Privacy and safety (public repository)
- Never commit audio files, unreleased photos, private notes, credentials or `.env` files. `public/audio/` and `*.mp3` are git-ignored on purpose; the exceptions are allowed by name in `.gitignore`: the excerpt Ahmed approved, `public/audio/lock-in.mp3`, and the nine full songs he chose on 2026-11-27 and 2026-12-01 for the playlist (He's My Man left it on 2026-12-02), accepting the takedown risk (list in `docs/CONTENT.md`, "Music"). Any other music ships only after Ahmed confirms it. Push each song in its own commit (his upload is slow).
- Never commit Ahmed's phone number, student ID, or local machine paths. Contact details are added only when Ahmed confirms them: he confirmed the email address on the Contact station for publication (2026-12-01); do not use it anywhere else.
- Lab write-ups only from labs on Ahmed's own machines; no coursework answers before their deadlines; nothing that targets third-party systems.
- No analytics, trackers, third-party embeds, or external font/CDN requests. Self-host everything.

### Design
- Impeccable is the design authority for this project. The approved direction is fixed (see `docs/DECISIONS.md`). Port the reference mock; improve craft, not concept.
- Real text is HTML. Canvas (wall, dial scale, static) is decoration and must be `aria-hidden="true"`.
- Unlit ghost segments (`--ghost`) are decorative only and always `aria-hidden`. All real text meets WCAG AA (4.5:1 normal, 3:1 large).
- Minimum text size 12px. No glow shadows on text. One accent (`--lit`), amber (`--amber`) only for lock/AFC/focus. The one exception is the dimmed neon stripes behind the radio, which Ahmed asked for (2026-12-03).
- Respect `prefers-reduced-motion`: instant tuning, no decode scramble, still wall, no image pixel-resolve.

### Behaviour and performance
- The first page of a visit opens with the radio switched off and a power button in the panel (Ahmed, 2026-12-02): its press (mouse, finger, or Enter or Space on the button itself, an explicit choice) turns the radio on and starts the first song together, and so does a click or tap anywhere else; any other key turns the radio on without the music. On later pages the music is tried as the page opens, where the browser allows sound before a gesture (2026-11-28); otherwise it starts on the visitor's first click or tap anywhere on the page (2026-11-27), never from a key press alone, and not again in a session once they pause it. It fades in from silence, and the next song follows when one ends.
- Every station is reachable by plain links and by keyboard (1–5 bands, arrow keys, knob as `role="slider"`). The one exception is the hidden station (Ahmed, 2026-12-07): no link on the dial, found by turning the knob (arrow keys on the knob reach it too).
- Tuning to a station updates the URL with `history.pushState` to its real page; back/forward retunes the dial.
- Canvas loops pause when the tab is hidden and when nothing changes; target 60 fps on a mid-range laptop and a stable frame rate on mid-range phones.
- Budget: initial JS under 40 KB gzip, no runtime dependencies beyond Astro's output.

## Working rules

- Build phase by phase from `docs/PLAN.md`. Each phase ends with `npm run check`, `npm test` and `npm run build` passing and a browser check of the affected stations.
- Commit and push only when Ahmed asks. Use clear conventional messages (`feat(radio): ...`, `docs: ...`).
- Deploy manually from `main` through Cloudflare Pages project `ahmedhamdan` (see README). The build refuses `placeholder: true` anywhere under `src/content/`. Only deploy from tracked files because local `dist/` can include private audio. GitHub Actions is disabled for this repository.
- Record new decisions in `docs/DECISIONS.md` (newest first) and update `docs/CONTENT.md` when content arrives.
- Audit note: Phase 0 saw a picomatch ReDoS advisory in build tooling (static output unaffected); on 2026-11-19 `npm audit` reports 0 vulnerabilities. If it returns, do not run `npm audit fix --force` (it downgrades Astro); re-check when Astro updates.

## Astro documentation

Full documentation: https://docs.astro.build

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Client-side scripts](https://docs.astro.build/en/guides/client-side-scripts/)
- [Images](https://docs.astro.build/en/guides/images/)
- [Styling](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
- [Deploy to Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/)
