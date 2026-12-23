# 009 - Ahmed Hamdan Portfolio: "Transmission" Radio Site

## How To Read This Plan

This is the build plan for Ahmed Hamdan's portfolio at [ahmedhamdan.pages.dev](https://ahmedhamdan.pages.dev/). Cloudflare Pages became the primary host on 2026-12-20. The phase history below records earlier deployments to GitHub Pages.

- **Status:** active. The direction, stack, hosting and scope were approved on 2026-11-18. Phase 0 (scaffold) is done. Ahmed has not yet reviewed this plan text line by line; if anything here contradicts what he says, his word wins and this file gets updated.
- **Copies:** this file (`docs/PLAN.md`) is the working copy inside the repository. Ahmed's private planning vault keeps the same plan as plan 009.
- **Still undecided:** the content Ahmed must supply (poems, photos, write-ups, links, music rights), and the code licence. See Open Questions.
- **Companion docs:** `docs/design/direction.md` (exact design and behaviour numbers), `docs/design/reference/g-radio-wall.html` (the approved interactive mock), `docs/CONTENT.md` (content inventory), `docs/DECISIONS.md`.

## Executive Summary

Ahmed wants a portfolio people remember after one visit. Most developer portfolios look alike; this one is a radio. On the left stands a full physical radio drawn in CSS: a seven-segment LED display, a five-row FM dial (88 to 108 MHz), a tuning knob, preset keys, a speaker and an antenna. On the right, a full-bleed LED wall reacts to the signal with a different animation for each band, above a content panel holding the text, photos and poems.

You navigate by tuning. Each band is a section (ME, WORK, SECURITY, POETRY, CONTACT), and each printed station on the dial is a real page with its own URL. Between stations you hear static and see noise; on a station the signal locks, the text decodes out of the static, and the music in the "What I listen to" player plays through the radio, filtered while you tune and clear when locked.

The implementation is a static Astro site with TypeScript. Every station is plain, readable HTML first (search engines, screen readers and no-JS visitors get everything). Small framework-free scripts add the radio, wall and audio. Releases to Cloudflare Pages are manual.

## Problem And Context

### Problem

Ahmed is about to graduate in cybersecurity and works as a full-stack developer (Laravel + React). He needs one link to put on a CV, LinkedIn and applications (jobs, freelance clients, scholarships) that shows skill rather than listing it, carries his voice (including poetry), and makes contacting him easy.

### Current State And Evidence

- Repository `ahmedMhamdan/portfolio` (public) holds the Phase 0 scaffold: Astro 7.4, a content collection with all 14 stations as Markdown (13 still marked placeholder), a readable baseline page per station, self-hosted fonts, CI, and a manual deploy workflow.
- The approved design is an interactive single-file mock: `docs/design/reference/g-radio-wall.html`, with screenshots in `docs/design/screenshots/`. Ahmed's verdict on it: "kinda" good, start building. It was verified in a browser: tuning, lock, content decode, LED wall per band, music playback through the filter chain.
- Real evidence for content: Elancer (bilingual Laravel + React marketplace, in progress); security coursework and labs; a team research paper on AI-assisted SQLi/XSS detection. No testimonials, clients, metrics or awards exist and none may be invented.

### Why Now

Graduation is close and applications are starting. A portfolio is needed before then, and the design direction is settled.

## Goals And Success Measures

### Goals

1. A visitor understands within one screen who Ahmed is, what he builds, and how to reach him.
2. The radio mechanic is memorable and works: tuning by knob, dial, keys, wheel and keyboard; lock, decode, static, wall and sound all react to one signal.
3. Everything is readable and reachable without JavaScript, by keyboard, and with a screen reader.
4. Light and fast on mid-range phones and weak connections.
5. Ready for an Arabic (RTL) version later without a rewrite.

### Non-Goals

- No CMS, backend, database, accounts, comments, analytics or newsletter.
- No blog or updates feed, no CTF hunt, no gaming channel content (all excluded by Ahmed for now).
- No React or other UI framework runtime.
- No redesign of the approved direction.

### Measurable Success

- Lighthouse (mobile) on the deployed site: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO ≥ 95.
- Initial JavaScript ≤ 40 KB gzip; total transfer for the home page ≤ 300 KB before any photo or audio.
- Every station reachable by link and keyboard; zero axe violations on every page.
- Zero placeholders live at launch (enforced by the deploy workflow).

## Users And Stakeholders

- **Recruiters and clients** (remote full-stack or security roles): scan fast; need the pitch, the work and contact in seconds.
- **Scholarship and admissions committees:** read for the person and story; need the Story station and seriousness.
- **Friends and poetry readers:** browse slowly; need the poems to be beautiful and readable.
- **Ahmed:** owner, sole content author and decision maker.

## User Journeys And Key Flows

1. **Recruiter from a CV link** lands on `/` (ME · ABOUT, already tuned): name, one-line pitch, facts, two buttons: GET IN TOUCH (tunes to EMAIL) and SEE THE WORK (tunes to ELANCER). Time to contact: one click.
2. **Explorer** grabs the knob and turns: the needle sweeps the five rows, static and a heterodyne whistle rise between stations, the LCD scrambles, the wall shows noise; resting near a station, AFC pulls it in, the TUNED lamp lights, a click plays, the panel content decodes, the wall switches to that band's animation, and the URL changes to the station page.
3. **Keyboard user** presses 1 to 5 to jump to a band, ← → for the previous or next station; the knob is a focusable slider (arrows ±0.1 MHz, Page Up/Down next/previous station).
4. **Shared link** to `/poetry/poem-i/` opens with the dial already on 100.7 and the poem showing; back and forward retune the dial.
5. **Listener** clicks or taps anywhere (or presses play): the first song plays through the radio, the site takes its colour; DIAL FX makes tuning audible; the speaker cone pulses with the bass; the wall shows a small spectrum.
6. **No-JS or screen-reader visitor** gets the same pages as plain HTML with real links for every station.

## Scope

### In Scope

- Five bands, 14 stations: ME (Story 88.7, Photos 90.1, About 91.4; STORY is home since 2026-11-28), WORK (Elancer 92.9, Laravel 94.3, React 95.4), SECURITY (Lab notes 96.8, Research 98.6), POETRY (Poem I 100.7, Poem II 102.1, Poem III 103.3), CONTACT (Email 104.9, GitHub 106.3, LinkedIn 107.5). Frequencies may change; the build enforces spacing and band ranges.
- The radio object, LED wall, content panel, music player and dial sound effects as in the reference mock.
- Responsive layouts (desktop, tablet, phone), reduced motion, keyboard, screen-reader support.
- SEO basics: titles, descriptions, canonical URLs, Open Graph image, sitemap, robots.txt.
- Manual deployment to Cloudflare Pages.

### Out Of Scope

- Anything listed under Non-Goals.
- Publishing the music before rights are confirmed.
- Publishing coursework answers before deadlines, or lab material from systems Ahmed does not own.

### Deferred

- Arabic version (architecture ready from the start; translation and RTL layout later).
- Custom domain.
- More tracks in the player.
- Case study pages beyond the station panel (Elancer "CASE STUDY · SOON").

## Requirements

### Functional Requirements

- **FR-01 Station pages.** Every station is a static HTML page at `/<band>/<slug>/` (ME · ABOUT at `/`), generated from `src/content/stations/**`. Done in Phase 0.
- **FR-02 Content model.** Station frontmatter is validated at build time: band, LED key (≤ 9 cells, A–Z 0–9 space), frequency inside its band, spacing ≥ 0.8 MHz from neighbours, alt text required with images, `placeholder` flag. Done in Phase 0; extended in Phase 1 for station-specific blocks (facts, actions, gallery).
- **FR-03 Radio object.** The left column renders the radio from the mock: antenna, handle, piano preset keys, case with screws, LCD (FM, seven-segment frequency, 14-segment station key, TUNED and AFC lamps, 10-bar signal meter), dial window (five band rows, station marks, needle), name plate, speaker grille, tuning knob, seek buttons, volume knob.
- **FR-04 Tuning.** Continuous frequency 88–108 MHz with eased motion, AFC snap and lock exactly as specified in `docs/design/direction.md` (Tuning model). Inputs: knob drag (one turn = 2 MHz), dragging along the dial window (Phase 5), wheel on the dial or knob, preset keys and band keys, station marks, seek buttons, keyboard.
- **FR-05 URL sync.** Locking a station pushes its URL; popstate retunes the dial; loading any station URL starts tuned to it.
- **FR-06 Content panel.** On lock: content slides in, `[data-decode]` text decodes out of random characters over 600 ms, images pixel-resolve, static overlay fades with signal strength. Between stations (strength < 0.15): the idle panel "BETWEEN STATIONS · Turn the dial".
- **FR-07 LED wall.** Full-bleed dot-matrix canvas behind the program area with per-band animations (ME name scroll, WORK bars and scan cursor, SECURITY firewall and packets, POETRY waves, CONTACT Morse "HELLO" and ping arcs; since 2026-12-02 a conversation in speech bubbles), image billboard for stations with an image, noise between stations, pointer ripples, lock ripple, music spectrum; at the end of the dial (108.0, marked with an arrow), the goodbye.
- **FR-08 Music player.** "What I listen to" player bottom-right: play/pause, 14-segment marquee title, time readout, DIAL FX toggle, the volume in the radio's speaker (its cap is the knob, a ring of 31 LEDs shows the level; on phones a row of LEDs in the song list; 2026-11-28); with more than one song, previous, next and a song list, each song in its own colour (2026-11-27). Hidden entirely when no track is configured.
- **FR-09 Radio sound.** Web Audio graph with filtered music, static, heterodyne whistle and lock click, all reacting to signal strength and tuning speed (direction.md, Audio).
- **FR-10 Physical feedback.** Speaker cone pulses with the music; antenna springs when tuning and lights its tip on lock; preset key for the active band stays pressed.
- **FR-11 Contact.** Email, GitHub and LinkedIn stations with real links (`rel="me"`), copyable email.
- **FR-12 Poems.** Each poem station is a designed piece: typographic layout per poem, line breaks preserved, no text in images.
- **FR-13 SEO and sharing.** Per-page title and description, canonical, Open Graph image, sitemap.xml, robots.txt, "NO SIGNAL" 404.
- **FR-14 Deploy.** Manual Cloudflare Pages deployment from `main` with a placeholder check. See [Publish](../README.md#publish).

### Quality Requirements

- **QR-01 Readable first.** All text is real HTML; canvases are `aria-hidden`; the site is fully usable without JavaScript (plain links on the dial).
- **QR-02 Accessibility.** WCAG 2.2 AA: contrast ≥ 4.5:1 for text (ghost segments are decorative and hidden); visible focus (amber outline); knob and volume are `role="slider"` with value text; live region announces the tuned station; zero axe violations.
- **QR-03 Reduced motion.** `prefers-reduced-motion`: instant tuning, no decode scramble, no slide-in, no pixel-resolve, still wall frame, no antenna spring.
- **QR-04 Performance.** Measurable Success budgets; canvas loops stop when the tab is hidden or the page is off screen; the wall caps at about 30 fps and draws only changed state; no layout thrash in the frame loop.
- **QR-05 Privacy.** No analytics, trackers, cookies, third-party requests or embeds. Fonts self-hosted. No personal email, phone, student ID or local paths in the repo until Ahmed chooses what to publish.
- **QR-06 Security.** Static site only. Content Security Policy via `<meta http-equiv>`: `default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'` (adjust only if Astro output requires hashes). No `innerHTML` with untrusted input (all content is build-time). External links use `rel="noopener"`. Dependencies kept current; `npm audit` reviewed each phase.
- **QR-07 Audio etiquette.** No sound before a user gesture; audio context created only on one. Amended 2026-11-27 at Ahmed's request: the music starts on the visitor's first click or tap anywhere, never from a key press alone, and not again in the session once they pause it; pause and volume always on screen (WCAG 1.4.2). Amended 2026-11-28: the page tries to start the music as it opens (where the browser allows it), else the first click or tap does; the first start fades in from silence over 4 s, a pause fades out over 0.2 s. Volume 40% at first, remembered across visits.
- **QR-08 Arabic readiness.** Strings live in content files or one UI strings module, not in canvas or images; new CSS uses logical properties; layout tested with `dir="rtl"` at least once before launch.
- **QR-09 Maintainability.** Framework-free TypeScript modules with one responsibility each; pure tuning math separated from DOM and tested; `npm run check` clean.
- **QR-10 Honesty.** No invented claims; placeholders visibly marked; content reviewed by Ahmed before launch.

## Proposed System

### Architecture Overview

```
Markdown stations ──► Astro content collection (validated) ──► static pages /<band>/<slug>/
                                                              │
                                     every page = radio layout + all station panels
                                                              │
               client scripts (TypeScript, bundled by Astro/Vite, one entry)
   tuner state ─► dial scale · LCD · lamps · meter · knob · antenna
              ─► panel (swap, decode, static, resolve) ─► history.pushState
              ─► wall (per-band animation, billboard, noise, ripples, spectrum)
              ─► audio (filters, static, whistle, click) ◄─ player (<audio>)
```

One state object (frequency `f`, `target`, nearest station, distance, strength, locked station) is computed per animation frame by the tuner and read by every other module. Modules never talk to each other directly.

### Components And Responsibilities

| Unit | Kind | Responsibility |
| --- | --- | --- |
| `src/content.config.ts` | build | Station schema and guards |
| `src/lib/dial.ts` | shared TS | Constants (LO, HI, PER, TUNING), band math, spacing guard |
| `src/lib/tuning.ts` (Phase 2) | shared TS, pure | `nearest`, `strengthAt`, `isLocked`, `ease`, `afcPending`, `afcPull`, `nextStation`, `prevStation`, readout and antenna math; unit tested in `tuning.test.ts` |
| `src/lib/sound.ts` (Phase 4) | shared TS, pure | Per-frame sound targets, marquee and time cells, the volume (knob angle, LED ring, LCD readout) and the fades; unit tested in `sound.test.ts` |
| `src/data/tracks.ts` (Phase 4) | build | The player's tracks; empty until the music rights are confirmed |
| `src/lib/scale.ts` (Phase 2) | shared TS | Dial scale geometry (ticks, marks, needle), used by `Radio.astro` at build time and by the dial script |
| `src/components/Radio.astro` (Phase 1) | markup + CSS | Radio object; station marks as real `<a>` links |
| `src/components/Program.astro` (Phase 1) | markup + CSS | Wall canvas, stage head, panel, footer hint |
| `src/components/Panel*.astro` (Phase 1) | markup | Station panel layouts: about, story (2026-11-28), gallery, case, list, poem, contact |
| `src/components/Player.astro` (Phase 4) | markup + CSS | Music player |
| `src/scripts/main.ts` | client entry | Starts the modules and runs the first frame at once; owns the rAF loop (sleeps when idle) and visibility pause |
| `src/scripts/state.ts` | client | The one state object; `need()` for required DOM hooks |
| `src/scripts/tuner.ts` | client | Inputs (knob, wheel, keys, links, back/forward), easing, AFC, lock |
| `src/scripts/dial.ts` | client | Moves the SVG scale: needle, lit row and ticks, station marks, preset keys, seek links |
| `src/scripts/readouts.ts` | client | LCD digits and key, lamps, meter, knob rotation and slider value, antenna, stage head (cone in Phase 4), the LCD's VOLUME readout |
| `src/scripts/panel.ts` | client | Swap from `<template>`, decode, static overlay, pixel resolve, idle, live region, URL sync |
| `src/scripts/wall.ts` | client | LED wall buffers, animations, billboard, noise, ripples, spectrum |
| `src/scripts/audio.ts` | client | Web Audio graph and per-frame tick |
| `src/scripts/player.ts` | client | Player UI, marquee, time, DIAL FX, the speaker's volume, the music at open and its fades |
| `src/scripts/rotary.ts` (Phase 4) | client | Turning a knob by hand: tuning and the speaker |
| `src/scripts/photos.ts` (2026-11-28) | client | Photos open large: a modal dialog, the zoom from and back into the frame, ← → and swipes |

### Data Model And State

- **Station (build time):** `id` ("work/elancer"), `band`, `key` (LED label), `freq`, `title`, `kicker`, `lede`, `image` + `imageAlt`, `href`, `placeholder`, Markdown body. Phase 1 adds optional `facts` (label/value list), `actions` (label + target station id or URL), `gallery` (images with alt and caption), and `layout` (about | gallery | case | list | poem | contact) so panels match the mock.
- **Embedded client data:** each page includes a small JSON list of stations in dial order (`id`, `row`, `key`, `freq`, `path`, `title`, `name`) plus the current station id in a `<script type="application/json" id="radio-data">`, and one `<template data-panel="<id>">` per other station (and one for the idle panel) with its rendered panel HTML. No runtime fetch.
- **Runtime state (one object):** `stations`, `f`, `target`, `dragging`, `lastMove`, `near`, `dist`, `strength`, `locked`, `afc`, `row`, `df`, `current`, `reduceMotion`; Phase 4 added `audio { ready, playing, fx, volume, level, bins }` (the player and the audio write it; `level` drives the cone, `bins` the wall's spectrum); 2026-11-28 added `audio.volumeAt` (when the volume last moved by hand: the LCD shows it for 1.2 s).
- **Tracks:** `src/data/tracks.ts` lists `{ title, src: '/audio/<file>.mp3', credit? }`; one approved excerpt since 2026-11-21 (an empty list removes the player).

### Interfaces And Integrations

- Cloudflare Pages builds and serves the static site. A Pages Function handles byte ranges for audio files only.
- Browser APIs: Canvas 2D, Web Audio (`AudioContext`, `MediaElementAudioSourceNode`, `BiquadFilterNode`, `AnalyserNode`, `OscillatorNode`), Pointer Events with pointer capture, History API, `matchMedia`, `document.fonts`, Page Visibility, `IntersectionObserver`.

### Permissions And Trust Boundaries

- All content is authored by Ahmed at build time; no user input reaches the page. The only trust boundary is the public repository: anything committed is public forever, so private material (music, photos not chosen, contact details, coursework) stays out of git until Ahmed approves it.
- Cloudflare reads the repository through its GitHub integration and runs checks before publishing. GitHub Actions is disabled for this repository.

### Important Design Decisions

See `docs/DECISIONS.md` for the architecture and hosting decisions. Cloudflare Pages publishes the static Astro build on request. Each station has its own page. TypeScript enhances navigation with embedded templates, a shared animation loop and a Canvas 2D wall.

## Implementation Roadmap

Each phase ends with: `npm run check` clean, `npm run build` clean, a browser check of affected stations at 1440×900, 1024×768 and 390×844, and a short progress note at the end of this file. Stop after each phase and show Ahmed before starting the next.

### Phase 0: Scaffold (done 2026-11-18)

- **Outcome:** repository, Astro 7 + TypeScript, content collection with 14 stations and build guards, readable baseline pages, DSEG fonts self-hosted with the OFL licence, CI on every push, manual deploy workflow with a placeholder gate, AGENTS.md, PRODUCT.md, docs.
- **Verification done:** `npm run build` (15 pages), `npx astro check` (0 errors), spacing and band guards proven to fail the build with a bad station.

### Phase 1: Radio shell and panels (static, no client JS) (done 2026-11-19)

- **Outcome:** every page looks like the reference mock at rest, tuned to its own station, with no JavaScript: the radio on the left and the program area on the right, with the panel styled per station.
- **Dependencies:** Phase 0.
- **Tasks:**
  1. Extend the station schema with `layout`, `facts`, `actions`, `gallery` (FR-02). Move the mock's panel copy into the Markdown files.
  2. Build `Radio.astro`: port the mock's `.radio` markup and CSS (antenna, handle, keys, case, LCD, dial window, plate, lower). Station marks and band keys become `<a href>` links. Render the LCD and meter for the current station on the server (ghost cells `aria-hidden`; a visually hidden "Tuned to 92.9 MHz, Elancer" text for screen readers).
  3. Port the speaker grille SVG generation to build time (Astro frontmatter loop).
  4. Build `Program.astro` and panel components for each layout; replace `StationPage.astro` with a `RadioLayout.astro`.
  5. Scale the radio to fit the viewport height with CSS (`min()` and `dvh`) instead of the mock's JS `fit()`, if achievable; otherwise a tiny inline script.
  6. Draw a static dial scale (ticks, marks, needle at the station) with CSS or inline SVG so the no-JS page looks complete.
- **Files:** `src/content.config.ts`, `src/content/stations/**`, `src/components/Radio.astro`, `Program.astro`, `Panel*.astro`, `src/layouts/RadioLayout.astro`, `src/styles/global.css`, `src/pages/*`.
- **Requirements:** FR-01, FR-02, FR-03 (static), FR-06 (static), FR-11, FR-12 (structure), QR-01, QR-02, QR-05, QR-08.
- **Checks:** with JS disabled every station is reachable from the dial links; axe clean; contrast AA on all real text; the page matches `docs/design/screenshots/` at 1280×800.
- **Acceptance:** Ahmed agrees the static radio matches the mock.
- **Rollback:** revert the phase commits; the Phase 0 baseline still works.

### Phase 2: Tuner engine (done 2026-11-20)

- **Outcome:** the radio works: knob, wheel, keys, links and keyboard tune the dial; AFC and lock behave as in the mock; panels swap with decode and static; URLs follow the dial.
- **Dependencies:** Phase 1.
- **Tasks:**
  1. `src/lib/tuning.ts` pure functions plus `src/lib/tuning.test.ts` (node:test; Node 24 runs TypeScript directly, or add Vitest if imports get awkward). Cover nearest, strength, lock, AFC conditions, next/prev wrap-around, band of a frequency.
  2. `src/scripts/main.ts`: one rAF loop, `document.fonts.ready` start, pause on `visibilitychange`, `reduceMotion` from `matchMedia` (live-updating).
  3. `tuner.ts`: rotary drag with pointer capture (one turn = 2 MHz), wheel (`deltaY × 0.0025`, non-passive only on the dial and knob), keys 1–5, ← →, knob slider keys, link clicks intercepted (`preventDefault`, then tune to the station; modifier-clicks keep normal link behaviour).
  4. `dial-canvas.ts` and `readouts.ts`: the canvas dial, LCD digits and scrambled key, lamps, meter, preset keys, knob rotation, antenna spring and tip.
  5. `panel.ts`: swap panel HTML from `<template>`, slide-in, decode, pixel resolve, static overlay canvas, idle panel, `aria-live="polite"` announcement of the locked station only (not every frame), `history.pushState` on lock and `popstate` retune, `document.title` update.
  6. Data-tune actions (GET IN TOUCH → EMAIL, SEE THE WORK → ELANCER) as links that the tuner intercepts.
- **Files:** `src/lib/tuning.ts`, `src/lib/tuning.test.ts`, `src/scripts/*.ts`, `src/layouts/RadioLayout.astro`, `package.json` (test script).
- **Requirements:** FR-04, FR-05, FR-06, FR-10 (antenna, keys), QR-02, QR-03, QR-04, QR-09.
- **Checks:** unit tests pass; manual: sweep 88→108 with the knob, AFC pulls in from within 0.35 MHz after resting about 0.4 s, lock below 0.06 MHz, back and forward buttons retune, reduced motion makes tuning instant.
- **Acceptance:** tuning feels like the mock or better; Ahmed approves.
- **Rollback:** the script is one entry; removing its `<script>` tag returns the working static site.

### Phase 3: LED wall (done 2026-11-20)

- **Outcome:** the right side comes alive: per-band animations, billboards, noise, ripples.
- **Dependencies:** Phase 2 (state object).
- **Tasks:** port the mock's wall: ghost dot layer cached in an offscreen canvas, red and amber buffers with decay, the five band animations, billboard halftone for stations with images (computed once per image and size), noise between stations, pointer ripples (throttled), lock ripple, resize and DPR handling, about 30 fps cap. Optimise the draw: batch dots by colour and alpha bucket rather than one `fillStyle` per dot; skip frames when nothing is lit and nothing changed. Reduced motion: draw one still frame per station.
- **Files:** `src/scripts/wall.ts`, `src/components/Program.astro`.
- **Requirements:** FR-07, QR-03, QR-04.
- **Checks:** Chrome performance panel: wall frame under 4 ms on a mid-range laptop at 1440×900; no long tasks while idle; phone check (frame rate steady, or reduce dot density on small or low-power screens).
- **Acceptance:** each band reads as its own animation; Ahmed approves.
- **Rollback:** the wall module can be disabled independently (the canvas stays empty).

### Phase 4: Sound and player (done 2026-11-21)

- **Outcome:** music through the radio and dial sound effects.
- **Dependencies:** Phase 2; a licensed excerpt for production (development can use a local, git-ignored file in `public/audio/`).
- **Tasks:** `audio.ts` graph and per-frame tick exactly as direction.md; `Player.astro` and `player.ts` (play/pause, marquee, time, DIAL FX, volume knob wiring, `aria-pressed`, accessible labels with the track title and credit); speaker cone driven by the analyser; spectrum strip on the wall; `src/data/tracks.ts` empty by default, so the player is not rendered.
- **Files:** `src/scripts/audio.ts`, `src/scripts/player.ts`, `src/components/Player.astro`, `src/data/tracks.ts`.
- **Requirements:** FR-08, FR-09, FR-10 (cone), QR-07.
- **Checks:** no audio before a click; Safari/iOS unlock works; tab hidden pauses the loops but not the music; volume and DIAL FX behave; no clicks or pops when filters move.
- **Acceptance:** Ahmed approves the sound.
- **Rollback:** an empty `tracks.ts` removes the player; the FX still need a user gesture.

### Phase 5: Responsive, accessibility, polish (done 2026-11-27)

- **Outcome:** great on phones and tablets, fully accessible, Arabic-ready.
- **Dependencies:** Phases 1–4.
- **Tasks:**
  1. Phone layout (done: Ahmed approved `docs/design/reference/phone-mock.html` on 2026-11-21 and it is built; `docs/DECISIONS.md`, 2026-11-21, "The phone layout"). Originally proposed: a compact head unit on top (LCD, preset keys, seek), the dial window full width with drag-to-tune along the rows, the wall as a 160–200 px strip behind the stage head, the panel full width, and the player as a slim bar at the bottom. Touch targets ≥ 44 px.
  2. Tablet layout: radio scaled, program narrower (done: built 2026-11-22, approved by Ahmed on 2026-11-25 with his answers to Open Question 10; `docs/DECISIONS.md`, 2026-11-22 and 2026-11-25).
  3. Accessibility pass: keyboard-only run, screen reader (NVDA + Chrome, VoiceOver if available), focus order, skip link to the panel, live region wording, reduced motion, 200% zoom (done 2026-11-25 without NVDA, which is not installed here: the accessibility tree was checked instead; `docs/DECISIONS.md`, 2026-11-25, "Accessibility pass fixes").
  4. RTL readiness: render a page with `dir="rtl"`; fix physical CSS properties (done 2026-11-25; `docs/DECISIONS.md`, "Right-to-left check").
  5. Impeccable critique and audit against the reference mock and `docs/design/direction.md`; fix findings (done 2026-11-26; `docs/DECISIONS.md`, "Impeccable critique and fixes"; Ahmed approved its four concept points as built on 2026-11-27).
  6. CSP meta tag (QR-06) (done 2026-11-25; `docs/DECISIONS.md`, "Content Security Policy").
- **Requirements:** QR-01 to QR-08.
- **Checks:** Lighthouse budgets, axe clean on all 15 pages, manual screen-reader script.
- **Acceptance:** Ahmed tries it on his own phone and approves (done 2026-11-27).

### Phase 6: Content and launch

- **Outcome:** real content, live site.
- **Dependencies:** content from Ahmed (`docs/CONTENT.md`), music rights decision, code licence decision.
- **Tasks:** replace every placeholder, optimise photos with `astro:assets` (AVIF/WebP, sizes), design each poem layout with Ahmed, generate the Open Graph image (1200×630, the radio tuned to ABOUT), sitemap and robots.txt, and add README credits (music credit if used). Deploy through Cloudflare Pages, verify the live site and tag `v1.0.0`.
- **Requirements:** FR-11, FR-12, FR-13, FR-14, QR-10.
- **Checks:** deploy gate passes without override; live Lighthouse; all links work; share preview renders (Open Graph).
- **Acceptance:** Ahmed approves the live site. Plan closes.

## Testing And Verification Strategy

### Automated Tests

- `npm run check` (Astro + TypeScript) and `npm run build` on every push (CI).
- Content guards in the build: schema, band range, spacing, alt text.
- Unit tests for `src/lib/tuning.ts` (Phase 2) run in CI.
- Deploy gate: no `placeholder: true` unless overridden.
- Optional (Phase 5): a Playwright smoke test that loads each page, checks the title and that the panel text exists, and runs axe. Add only if it stays cheap to maintain.

### Manual Verification

Per phase, as listed. Browsers: Chrome, Firefox, Safari (or WebKit through Playwright), Chrome on Android, Safari on iOS if available. Viewports 1440×900, 1280×800, 1024×768, 390×844.

### Security Verification

- No secrets or private data in git (review `git diff --staged` before every commit; the `.gitignore` blocks audio).
- CSP present and the console clean of CSP violations.
- `npm audit` reviewed each phase (known: picomatch advisory in build tooling, no fix available; static output unaffected).
- External links `rel="noopener"`; no third-party requests (check the network panel).

### Final Acceptance Matrix

| Requirement | Evidence |
| --- | --- |
| FR-01, FR-02 | Build output lists 15 pages; guard failures demonstrated |
| FR-03, FR-10 | Visual match to screenshots; key, antenna and cone behaviour observed |
| FR-04, FR-05 | Manual tuning script; unit tests; back/forward check |
| FR-06 | Lock, decode, static and idle observed on every station |
| FR-07 | Each band's wall animation and billboards observed |
| FR-08, FR-09, QR-07 | Audio checks in Phase 4 |
| FR-11, FR-12 | Ahmed's content review |
| FR-13 | Lighthouse SEO; share preview |
| FR-14 | Successful manual deploy; gate blocks placeholders |
| QR-01 to QR-03 | No-JS run, axe, screen reader, reduced-motion run |
| QR-04 | Lighthouse and performance-panel numbers |
| QR-05, QR-06 | Network panel shows only same-origin requests; CSP present |
| QR-08 | RTL test page screenshot |
| QR-09 | `npm run check` clean; module boundaries as specified |
| QR-10 | Ahmed's sign-off; zero placeholders |

## Data Migration, Rollout, And Rollback

- No data migration.
- Release manually through Cloudflare Pages project `ahmedhamdan` using [the release steps](../README.md#publish).
- Roll back by restoring a previous successful production deployment in Cloudflare Pages.

## Risks And Mitigations

| Risk | Mitigation |
| --- | --- |
| Canvas wall too heavy on phones | 30 fps cap, batching, visibility pause, lower density or a static wall on small or low-power screens |
| Effects hurt readability | Readable-first rule; panel background opaque enough; reduced-motion path |
| Music rights unclear | Only a 3:24 excerpt Ahmed approved is published; on a takedown, empty the track list (the player hides), remove the file and redeploy |
| Placeholders go live | Deploy gate; launch checklist |
| Private data committed to a public repo | AGENTS.md rules; `.gitignore`; staged-diff review |
| Novelty confuses recruiters | Home is already tuned to ABOUT with a clear pitch and contact button; plain links on the dial |
| Scope creep (blog, CTF, extra sections) | Non-Goals; new ideas go to a new plan |
| Build-tool advisory (picomatch) | Static output; monitor Astro releases |

## Assumptions

- The site fits the Cloudflare Pages static file limits. Only audio requests use the Pages Functions allowance.
- Ahmed will supply real content before launch; the site can be built fully with placeholders until then.
- The mock's numbers (easing, AFC, lock, wall rates) are the target feel; small tuning is allowed if it feels better and Ahmed agrees.

## Open Questions

1. Poems: which ones, and the title of each (Poem I–III are placeholders)?
2. Photos: which photos of Ahmed (portrait for ABOUT, gallery for PHOTOS), with captions?
3. Security: which lab write-ups to publish; what can be shared about the research paper and when?
4. Work: confirm the Laravel and React lists; Elancer screenshots, source link (public or private?), case study timing.
5. Contact: which public email address, and the LinkedIn URL?
6. Music: Ahmed approved publishing an excerpt of the track (0:00–3:24) on 2026-11-21. Still open: its source and credit line. On 2026-11-27 he chose seven full songs for a playlist, credited as artist – title (`docs/CONTENT.md`); still open there: fade to red on pause, whether the current track stays, the list's design.
7. Code licence: all rights reserved (default), MIT for the code with content excluded, or something else?
8. Phone layout: resolved 2026-11-21. Ahmed approved `docs/design/reference/phone-mock.html` with its five points beyond the plan (`docs/DECISIONS.md`).
9. Timeline for the Arabic version and a custom domain.
10. Tablet layout: resolved 2026-11-25. Ahmed approved it, chose to centre the radio vertically, and said yes to larger tap areas on touch tablets and a shorter stage on short screens (`docs/DECISIONS.md`, 2026-11-25).

## Decisions

See `docs/DECISIONS.md` (newest first) for the radio concept, station list, identity and copy rules, language support, stack, hosting and music decisions.

## Dependencies And Prerequisites

- Node ≥ 22.23.4 (24 recommended), npm.
- Cloudflare Pages project `ahmedhamdan` connected to the GitHub repository.
- Fonts already in the repo: DSEG (OFL-1.1) and Barlow Semi Condensed (OFL-1.1, Fontsource).
- Content from Ahmed for Phase 6.

## Terminal Codex Handoff

```text
Read docs/PLAN.md completely before editing anything.
Work in the portfolio repository root and follow its AGENTS.md (also read PRODUCT.md, docs/design/direction.md and open docs/design/reference/g-radio-wall.html in a browser).
Treat the plan as the approved product and implementation contract. Inspect the current code before relying on file-impact guidance, preserve unrelated dirty work, and do not expand scope.
Implement the plan phase by phase starting with the first phase not marked done, run the specified verification, and keep the plan's requirement IDs in your progress report. Stop after each phase and show Ahmed before continuing.
If current code contradicts the plan or a material decision is missing, stop and ask Ahmed instead of guessing.
```

## Progress And Closure

### Progress Log

- **2026-11-18:** Plan approved (direction, stack, hosting, scope). Phase 0 done: Astro 7.4 scaffold, 14 stations, baseline pages, guards, fonts, CI, manual deploy, docs. Public repository created. CI passed on the first push. GitHub had auto-enabled legacy Jekyll publishing for the *.github.io repository; the Pages source is now "GitHub Actions", so the site stays 404 until the first manual deploy.
- **2026-11-19:** Phase 1 accepted by Ahmed, who asked to go live with it; the first deploy runs as a preview with `allow_placeholders` (13 stations are still placeholders). Static radio shell and panels with no client JavaScript: station schema extended (`layout`, `facts`, `actions`, `gallery`, `tag`, `imagePending`; action targets checked at build) and the mock's panel copy moved into the Markdown (FR-02); `Radio.astro` with band keys, station marks, preset keys and seek buttons as links, a server-rendered LCD and meter, a build-time dial scale SVG and speaker grille, and a CSS-only fit (FR-03 static, QR-01); `Program.astro`, six panel layouts and `RadioLayout.astro` replacing `StationPage.astro` (FR-06 static, FR-11, FR-12 structure); interface strings in `src/lib/ui.ts` and logical properties outside the radio (QR-08). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm run build` 15 pages, 0 scripts, about 5.5 KB gzip HTML plus 5 KB CSS per page; axe 0 violations on all 15 pages at 1280×800 and 390×844, with the contrast cases axe could not decide (gradients, dot grid, SVG scale) computed by hand at ≥ 4.5:1; every page links all 14 stations and every link resolves; only same-origin requests (QR-05); `npm audit` 0 vulnerabilities. Browser check at 1456×910 (screenshot scale), 1280×800, 1024×768 and 390×844. Port choices recorded in `docs/DECISIONS.md` (2026-11-19).
- **2026-11-20:** Phase 2 done and pushed to `main` at Ahmed's request (not deployed yet; deploys stay manual). The radio tunes: knob drag (one turn = 2 MHz), wheel on the dial window and knob, keys 1–5 and ← → anywhere, the knob as a slider (arrows ±0.1 MHz, Page Up/Down, Home/End), and every station link (band keys, marks, preset keys, seek, panel actions) tune instead of loading, while modifier clicks and external links behave normally (FR-04). AFC pulls in from within 0.35 MHz after the dial rests 0.42 s; lock below 0.06 MHz; seek wraps around the dial. The URL, title and a polite announcement change only when the dial settles; back and forward retune without pushing (FR-05). Panels swap from templates with slide-in, decode and pixel resolve; static over the panel between stations, then the idle panel on a solid plate (FR-06). LCD, lamps, meter, scrambled key, preset keys, knob rotation, antenna spring and tip, stage head (FR-10 antenna and keys). Reduced motion: instant tuning, no scramble, jitter, slide, decode or resolve, still static, and the loop sleeps (QR-02, QR-03). Pure tuning math in `src/lib/tuning.ts`, DOM modules in `src/scripts/`, one state object (QR-09). Checks: `npm test` 25/25 (also in CI); `npm run check` 0 errors, 0 warnings, 0 hints; `npm run build` 15 pages, one script of 13.0 KB raw, 5.7 KB gzip (budget 40 KB), pages about 7.5 KB gzip HTML with the embedded panels; a scripted browser run (headless Edge, 35/35) covering every input, AFC, history, deep links, reduced motion, the no-JS fallback and a clean console; axe 0 violations on all 15 pages at 1280×800 and 390×844 and between stations, with the idle plate's text computed by hand at ≥ 5.3:1; `npm audit` 0 vulnerabilities. Performance (QR-04), tuning sweeps at 1456×910: script and render cost per frame median 1.2 ms, p95 2.1 ms, no frame over 16 ms at full CPU speed (before the static and layout fixes: median 5.8 ms, p95 10.5 ms); with the CPU slowed 4×, median 2.6 ms, p95 33 ms (before: 13 ms and 103 ms); the loop sleeps at rest and while the tab is hidden. Screenshots at 1456×910, 1024×768 and 390×844 match the mock. Open for Phase 5: the interim phone layout still shows the keyboard-shortcut hint. Choices recorded in `docs/DECISIONS.md` (2026-11-20).
- **2026-11-20:** Phase 3 done (LED wall). The wall lights the program area: the ME name scroll, WORK bars and scan cursor, SECURITY firewall and packets, POETRY waves, CONTACT Morse "HELLO" and ping arcs, noise and neighbour columns between stations, pointer ripples, a big ring on a press on empty wall, and the lock ripple from the radio's side (FR-07; the music spectrum waits for Phase 4). Billboards: ELANCER's image and PHOTOS' first photo will show as a dot-matrix halftone revealed top-down with an amber scanline; no image exists yet, so both show their band's animation until Ahmed supplies them (tested with an injected image). Reduced motion: one still frame per station, no ripples, the loop sleeps (QR-03). The canvas has one pixel per dot, scaled and masked by CSS over the CSS grid of unlit dots: one `putImageData` per frame, none when nothing changed; about 30 draws per second; it stops when the tab is hidden or the wall is off screen (QR-04). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 25/25; `npm run build` 15 pages, one script of 19.4 KB raw, 8.4 KB gzip (budget 40 KB); a scripted wall run in headless Edge, 27/27 (each band's pattern, ripples, billboard reveal and then no uploads, hidden tab, reduced motion, resize at 1× and 2×, the narrow strip, off-screen pause, clean console); the Phase 2 run 35/35, with its "loop sleeps" checks now taken with the wall hidden, because the wall is meant to keep animating; axe 0 violations on all 15 pages at 1280×800 and 390×844 and between stations; screenshots at 1456×910, 1024×768 and 390×844. Performance at 1440×900 (QR-04), full speed: at rest a whole frame costs median 0.7–0.95 ms, p95 under 1.5 ms, main thread 5–7% busy, no long tasks; tuning sweeps median 3.4 ms (3.0 without the wall), p95 6.7 ms (5.8); the wall's own code 0.3–0.5 ms per wall frame (budget 4 ms); a billboard's halftone is one 16 ms task per image, outside animation frames. With the CPU slowed 4×, headless Edge inflates short tasks 16–25× rather than 4×, so only frame rates are meaningful there: the wall keeps about 25 fps at rest on desktop and 28 fps at 390×844 (3× pixel ratio) once the narrow layout limits it to the strip behind the stage head (6–13 fps before). Open for Phase 5: on the phone-size layout, tuning under 4× runs at about 1–5 fps with or without the wall (the panel's static overlay is part of the cost; profile on a real phone); lit dots sit behind the stage-head text on the phone strip, as the mock's packet lanes do on desktop. Choices recorded in `docs/DECISIONS.md` (2026-11-20, Phase 3).
- **2026-11-20:** Phases 2 and 3 deployed at Ahmed's request: the "Deploy to GitHub Pages" workflow ran on `f19fcfc` with `allow_placeholders` (13 stations are still placeholders), run 44780725132. Live check on GitHub Pages: the page loads the client script, key 3 tunes to SECURITY · LAB NOTES (URL and stage head follow), the wall draws 30 frames a second, and the console is clean.
- **2026-11-21:** Phase 4 done (sound and player) on branch `feat/phase-4-sound`; not committed yet. The radio sounds: the graph from `direction.md` (music through highpass, lowpass and gain into an analyser; static from a 2 s noise loop through a 2200 Hz bandpass; a sine whistle; one volume) with the mock's per-frame numbers: static and a whistle between stations, the music muffled and thinned as the signal weakens, a click on every lock, all only while DIAL FX is on; every change glides, and a parameter is sent only when its target moves (FR-09). The "What I listen to" player: play/pause, a 12-cell marquee advancing every 240 ms, mm:ss time, DIAL FX with `aria-pressed`, the track title (and credit) as visually hidden text; the volume knob on the radio is a slider (FR-08). The speaker cone pulses with the music (FR-10) and the wall shows the spectrum (FR-07). Nothing is created or loaded before a press; the audio context sleeps with neither music nor DIAL FX; the volume is remembered for the session only (QR-07). Reduced motion: the sound works as usual; no marquee scroll, cone pulse or spectrum; the loop sleeps while the music plays (QR-03). `src/data/tracks.ts` stays empty: no player, a decorative volume knob, no sound; development uses a git-ignored local list and file. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 36/36 (11 new for the sound math); `npm run build` 15 pages, one script of 25.6 KB raw, 10.9 KB gzip (budget 40 KB). A scripted sound run in headless Edge, 47/47: no audio context, `play()` or audio request before a press, even while tuning; volume keys, drag and session memory; play, marquee, time, cone and spectrum; filters, static, whistle and lock click between and on stations; parameters only glide (no direct jumps) and nothing is sent at rest; DIAL FX off; a hidden tab stops the frames but not the music; pause sleeps the context; DIAL FX pressed first; reduced motion; clean console. Without tracks, 4/4: no player, decorative volume knob, no audio, clean console. The Phase 2 run 35/35 and the Phase 3 run 27/27 with the player present. axe 0 violations on all 15 pages at 1280×800 and 390×844 and between stations, with and without the player, and on the player at rest and playing at 1280×800, 1024×768 and 390×844; the player's text, which axe could not decide over the dot grid, computed by hand at ≥ 5.0:1 (the red readouts 4.6:1) even with a full amber ripple behind it. Screenshots at 1456×910, 1024×768 (the player wraps below the hint) and 390×844; no horizontal overflow. Performance at 1440×900, tuning sweeps at full speed (QR-04): Web Audio calls cost median 0.2 ms, p95 0.4 ms per frame (about 6 calls); whole-frame script median 2.6–3.9 ms with music and DIAL FX against 3.4–3.8 ms without (run-to-run noise), p95 5.6–5.8 ms against 4.9–5.6 ms. With the CPU slowed 4×, headless Edge was too unsteady to compare (sound off also fell to 8–40 frames per sweep); sound on was never slower in paired runs. Not verified here: Safari and iOS (no WebKit available; the context is made and resumed inside the press, and `play()` runs inside it), and the sound by ear (headless runs have no audio output): both are part of Ahmed's acceptance. Choices recorded in `docs/DECISIONS.md` (2026-11-21).
- **2026-11-21:** Phase 4 committed (`b6f23c3` code, `1f4ed36` docs), fast-forwarded to `main` and deployed at Ahmed's request: CI passed on `1f4ed36`, and the "Deploy to GitHub Pages" workflow ran on it with `allow_placeholders` (13 stations are still placeholders), run 44912389368. Live check on GitHub Pages: the same client script as the local build (25.6 KB raw, with the audio code); key 3 tunes to SECURITY · LAB NOTES (URL, title and stage head follow); the console is clean. As intended, the live site has no player and no sound: `src/data/tracks.ts` stays empty until the music rights, the excerpt and the credit line are confirmed (`docs/CONTENT.md`, Music), so the volume knob stays decorative there. The sound can be tried locally with a git-ignored track.
- **2026-11-21:** The music is live. Ahmed asked to see Phase 4 on the site with its one track and approved publishing an excerpt (the source of the 66-minute mix, a YouTube download, and its licence are unknown; a takedown could disable the repository). `public/audio/lock-in.mp3` is the mix's first song, 0:00–3:24, ending in the silence before the second song: 4.9 MB, 192 kbps, cut on MP3 frame boundaries without re-encoding, its length header rewritten (the browser reports 204.5 s). It is the one audio file allowed in git, listed in `src/data/tracks.ts`, with no credit line yet (`docs/DECISIONS.md`, 2026-11-21, "The music goes live as an excerpt"; `docs/CONTENT.md`, Music). Checks on a build without the local files, as CI builds: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 36/36; `npm run build` 15 pages with the file in `dist/audio/`; the sound run 47/47 with the excerpt; at the end of the track the player stops at 3:24 and shows Play again. Committed as `6390629` on `main`. The HTTPS push failed (HTTP 408: the upload ran at about 10–25 KB/s and GitHub gives up after about 17 s), so, with Ahmed's approval, a temporary write deploy key for this repository pushed it over SSH (the fourth attempt; three were reset by the connection), and the key was then deleted from GitHub and this machine. The "Deploy to GitHub Pages" workflow ran on `6390629` with `allow_placeholders`, run 44924353359. Live check on GitHub Pages: the page has the player, `/audio/lock-in.mp3` is served (4,908,929 bytes), and the sound run passes 47/47 against the live site (FR-08, FR-09, QR-07). Still for Ahmed: the sound by ear, Safari and iOS on his phone, and the music's source and credit line.
- **2026-11-21:** Phase 5 started on branch `feat/phase-5-polish`. Task 1: the phone layout proposal, `docs/design/reference/phone-mock.html` (self-contained, fonts embedded, no audio), shown to Ahmed for a verdict (Open Question 8) before it was built (Ahmed approved it on 2026-11-21; see the next entry). It proposes a head unit on top (preset keys, LCD, the dial full width, the name plate between 44px seek buttons; no knob, speaker or volume knob on phones), drag-to-tune along the dial rows (the needle follows the finger; a tap snaps to the nearest station in that row; `touch-action: pan-y`, so a vertical swipe still scrolls), the LED wall as a 144px strip under the panel's top edge with no stage head, an LCD that docks at the top with the seek buttons once half the dial has scrolled away (a seek from it keeps the reader on the panel: the panel holds its height between stations), a 64px player bar at the bottom, and a two-column layout for phones held sideways. Checks in headless Edge with emulated touch, 11/11: drag follows the finger without scrolling the page, AFC locks on release, taps on a station, the track and a band key, a vertical swipe on the dial scrolls without tuning, the dock appears, seeks and returns to the dial, the player toggles, every button is at least 44×44, no errors. Screenshots at 390×844, 360×780 and 844×390 with no horizontal overflow. Dial rows are 32px: a station's tap area is its row cell (at least 32px tall and about 50px wide), above the 24px WCAG AA minimum but under the plan's 44px, a trade for a dial that still leaves the panel's heading on the first screen. The Impeccable detector flags only what `direction.md` already accepts (ghost segments, the LCD and dial glass inside the case) and the wide tracking of the short uppercase labels. Next, unblocked by the mock: tablet layout, accessibility pass, RTL test, CSP (QR-06), Impeccable critique.
- **2026-11-22:** Phase 5, task 1 done: the phone layout, built from `docs/design/reference/phone-mock.html` after Ahmed approved it on 2026-11-21 with its five points beyond the plan (Open Question 8 closed; `docs/DECISIONS.md`, 2026-11-21, "The phone layout"). Up to 699px wide and on phones held sideways: the head unit across the top (preset keys, short antenna, LCD, the five-row dial full width as one scaled drawing, the name plate between 44px seek buttons; no handle, speaker, tuning knob or volume knob) (FR-03); dragging along the dial window tunes, by touch and with a mouse, while vertical swipes scroll the page, a tap on the track tunes to the nearest station of its row, and each lock during a drag gives a short vibration where supported (FR-04); the LED wall as a 144px strip under the panel's top edge, with no stage head (FR-07); the LCD docks at the top with the seek buttons once half the dial has scrolled away, and a press on it goes back to the dial; the panel holds its height between stations; the player is a bar fixed to the bottom (FR-08); safe areas for the notch and home indicator; touch wording for the footer hint and the idle panel (in `src/lib/ui.ts`, QR-08); the About portrait beside the heading, so "Ahmed Hamdan" is on the first screen. The desktop looks as before; its one change is that the dial can be dragged with the mouse. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39 (new `scale.test.ts` for the pointer-to-frequency math); `npm run build` 15 pages, one script of 28.6 KB raw, 12.0 KB gzip (was 25.6 and 10.9; budget 40 KB); a new scripted phone run in headless Edge with emulated touch, 34/34 (layout at 390, 375, 360 and 320 wide, the dial's scale and labels aligned, drag, taps, preset key, vertical swipe, dock, panel hold, seek follow, back to the dial with focus, every button at least 44×44, the player bar, reduced motion, band names clear of the first stations, the sideways layout, the desktop unchanged, mouse drag, a clean console); the Phase 2 run 35/35, the wall run 27/27 and the sound run 47/47; axe 0 violations on all 15 pages at 1280×800, 390×844 and 844×390 (touch), with the dock showing, between stations, and on the player at rest and playing (QR-02; it caught the dock button's spoken name missing its visible text, now fixed); screenshots at 1456×910, 1024×768, 390×844, 375×667, 360×780, 320×640 and 844×390 (and 768×1024, still the interim stack). Performance at 390×844, 3× pixel ratio, CPU slowed 4×, in alternating runs against the live build (QR-04): at rest 53–55 fps (live 57–60), tuning 19–22 fps (live 17–27). Not tested: a real phone, Safari and iOS, and the vibration. Committed (`4702331` code, `e1534a8` docs) and pushed to `main` at Ahmed's request; not deployed. Next: tablet layout, accessibility pass, RTL test, CSP (QR-06), Impeccable critique.
- **2026-11-22:** Phase 5, task 2 built: the tablet layout, 700–959px wide (`docs/DECISIONS.md`, 2026-11-22; `docs/design/direction.md`, "Layout (tablet)"). The desktop layout replaces the interim stack: the whole radio, scaled to fit the height and at most half the width, stands at the bottom of a column as wide as itself (0.74 at 768×1024), and the program takes the rest: the full-height wall, the stage head, the panel scrolling inside, and the footer with the hint and the compact player across it (FR-03, FR-07, FR-08). The page does not scroll; the panel has no backdrop blur (QR-04). Found on the way and fixed: on desktop screens shorter than about 746px (1366×657, 1280×720) the bottom of the radio was cut off; it now takes up only its scaled height. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages, the client script unchanged (12.0 KB gzip; only CSS changed); a new scripted tablet run in headless Edge with emulated touch, 21/21 (768×1024: no page scroll, the whole radio on screen, the column at most half the width, the full radio and stage head, no dock, the panel scrolling inside without blur, the player across the footer, the touch hint, a touch drag along the dial locking a WORK station with the URL, a tap on a station mark, the knob turned by touch, a tap on preset key 1, a 44×44 play button; 820×1180, 744×1133, 700×900, 800×600, 940×760 and 959×1024 without overflow; the desktop at 960 and the phone at 699; a clean console); the phone run 34/34, the Phase 2 run 35/35, the wall run and the sound run all passing; the desktop pixel-identical to `main` at 1456×910, 1440×900, 1280×800, 1024×768, 960×1024 and 1920×1080 on three stations; axe 0 violations on all 15 pages at 1280×800, 768×1024 (touch), 390×844 and 844×390 (touch), with the dock showing and between stations on the desktop and the tablet (QR-02). Performance at 768×1024, 2× pixel ratio, CPU slowed 2×, in alternating runs against `main` (QR-04): at rest 56–60 fps (`main`, the interim stack with a 120px wall strip: 57–59); the tuning measurement is too unsteady in headless Edge to compare (5–17 fps on both builds, and 7–9 fps on the desktop with `main` too). Screenshots at 768×1024, 820×1180, 744×1133, 700×900, 800×600, 940×760 and 959×1024, and before and after the fix at 1366×657. Open for Ahmed: Open Question 10 (approve the layout; the radio's place on tall tablets; tap areas on touch tablets; the stage on short screens). Not tested: a real tablet, Safari. Committed (`e88053d` fix, `88b048b` tablet, `b2aca07` docs) and pushed to `main` at Ahmed's request; CI passed. Deployed the same day at Ahmed's request with `allow_placeholders` (13 stations are still placeholders), run 45021927946; this also took the phone layout live for the first time. Live check on GitHub Pages: the tablet run 21/21 and the phone run 34/34 pass against the live site. Next: Ahmed's verdict on Open Question 10, then the accessibility pass, RTL test, Impeccable critique and CSP (QR-06).
- **2026-11-25:** Phase 5, task 2 done: Ahmed approved the tablet layout and answered Open Question 10 (closed; `docs/DECISIONS.md`, 2026-11-25). The radio is centred in the screen height on tablets, antenna tip to case bottom (FR-03). On touch tablets the seek buttons, the volume knob and the preset keys get invisible tap areas of about 44px without changing their look (QR-02): at 768×1024 seek 44×44 (drawn 30), volume 46×46 (drawn 37), preset keys 37×42 (drawn 33×15). On tablet screens shorter than 756px the stage gives way first, so the panel keeps about 336px (338px at 800×600, was 180px); under 696px tall the stage head is hidden, as on phones, because the wall's name scroll ran into it (FR-07). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages, the client script unchanged (CSS only); the tablet run 28/28 (7 new: the radio centred at 768×1024, 820×1180, 744×1133 and 959×1024, the tap areas measured with hit tests, the 144px stage and hidden stage head at 800×600, the 300px stage with its head at 940×760); the phone run 34/34; the Phase 2 run 35/35; the wall run and the sound run passing; the desktop pixel-identical to `main` at 1456×910, 1440×900, 1280×800, 1024×768, 960×1024, 1920×1080, 1366×657 and 1280×720 on three stations; axe 0 violations on all 15 pages at 1280×800, 768×1024 (touch), 390×844 and 844×390 (touch), with the dock and between stations (QR-02). Screenshots at 820×1180, 768×1024, 800×600, 800×660 and 800×700. Not tested: a real tablet, Safari.
- **2026-11-25:** Phase 5, task 3 done: the accessibility pass (WCAG 2.2 AA; `docs/DECISIONS.md`, 2026-11-25, "Accessibility pass fixes"). Found and fixed: on phones and in a zoomed phone layout, links reached with Tab could stop under the docked LCD or the player bar (the page now has `scroll-padding` for both; WCAG 2.4.11); a 1920×1080 screen at 200% zoom left the desktop panel 136px tall (the stage now gives way on windows under 657px tall, so the panel keeps 253px; every taller window is pixel-identical to before); in a zoomed phone layout under 400px tall the fixed bars covered a third to two thirds of the screen (there the player sits at the end of the page and there is no dock); the station was announced twice when the tuning knob had focus (once now); in Windows High Contrast the radio lost its case and knobs (it and the player keep their own AA colours now) (QR-02). Checked and fine: a keyboard walk on the desktop, the tablet, an upright and a sideways phone and two zoomed windows (27–29 stops each, in reading order: skip link, the dial's bands and stations, knob, seek, volume, the panel and its actions, the player; every stop shows the amber ring and nothing covers it); the skip link on all six (focus moves to the panel, which is visible and not covered); the live region (quiet at load, "Tuned to Work, Elancer" once the dial settles; focus stays in the panel when a panel button tunes away); the accessibility tree (banner with the LCD's text, the "Stations" navigation with each band and station and its frequency, two sliders with value text, main with the panel region and its level-1 heading, the player region); reduced motion (QR-03; the Phase 2, wall and sound runs); 200% zoom with a mouse at 640×400 (drag, dock, seek follow, back to the dial, the player), 800×450 and 960×540, and 400% at 320×200; target size, 24px or spaced (WCAG 2.5.8), at 1280×800, 768×1024 with mouse and touch, 390×844, 844×390 and 320×640; text spacing override (WCAG 1.4.12) without overlap or loss except one case left for the content phase: on phones 320–360px wide LAB NOTES (96.8 MHz) touches the band name "SECURITY" (start SECURITY at 97.2 MHz or higher; `docs/CONTENT.md`). Not done: NVDA by ear (not installed; Chromium's protocol reports ARIA value text as empty even for a minimal slider, so the value texts were read from the attributes). Known: on the desktop and the tablet, zoom enlarges the panel's text but not the radio's, which scales to the window's height. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages, the client script 12.0 KB gzip; new scripted runs `a11y` (walk 7/7, skip link 19/19, live region 4/4), `zoom-e2e` 18/18 and `spacing` (target size all passing); the tablet run 28/28, the phone run 34/34, the Phase 2 run 35/35, the wall and sound runs passing; axe 0 violations on all 15 pages at 1280×800, 768×1024 (touch), 390×844 and 844×390 (touch), with the dock and between stations, and on the player; the desktop pixel-identical to `main` at the six standard sizes and at 1366×657, 1280×720 and 1536×730 on three stations (at 1280×600 the panel grows from 168px to 225px, as intended).
- **2026-11-25:** Phase 5, task 4 done: the right-to-left check (QR-08; `docs/DECISIONS.md`, 2026-11-25, "Right-to-left check"). Six pages (the about, gallery, case, list, poem and contact layouts) rendered with `<html dir="rtl" lang="ar">` at 1280×800, 768×1024 (touch), 390×844 (touch) and 844×390 (touch): a new scripted run, 85/85 (no sideways scroll; the radio and the segment readouts stay left to right with the dial in physical order; panel headings start on the right; the two columns mirror on the desktop and the tablet; a clean console), and screenshots of each. The page already mirrored; the only physical CSS outside the radio is the wall canvas's `left: 0`, on purpose. Changed: the short-window player now uses logical padding; on the LED wall WORK's scan cursor, SECURITY's firewall and packets, and CONTACT's pings now face the radio's side in a right-to-left page, as the lock ripple already did (FR-07). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; the wall run 27/27 and the Phase 2 run 35/35 unchanged.
- **2026-11-25:** Phase 5, task 6 done: the Content Security Policy (QR-06; `docs/DECISIONS.md`, 2026-11-25, "Content Security Policy"): the plan's policy plus `base-uri 'self'` and `form-action 'none'`, as a meta tag right after the charset, in production builds; no hashes needed. A new scripted run, 5/5: the policy is first in the head of all 15 built pages, with no inline script (other than the JSON data block) and no inline handler; every page loads without a violation; tuning, the music (`<audio>` and Web Audio), DIAL FX, the volume, wall ripples and the phone dock run without one; no console errors or failed requests. Every other run passes under the policy: the sound run 47/47, the wall run 27/27, the Phase 2 run 35/35, the phone run 34/34, the tablet run 28/28, the zoom run 18/18, the accessibility runs and the right-to-left run 85/85; axe 0 violations. Not possible in a meta tag: `frame-ancestors`.
- **2026-11-26:** Phase 5, task 5 done: the Impeccable critique (`docs/DECISIONS.md`, 2026-11-26). Two independent assessments: a design review against the mock, `direction.md` and `PRODUCT.md` (29 of 36, "good"), and the Impeccable detector (nothing in the source; in the browser only what `direction.md` accepts, and false positives). Fixed: the stage head's band and key are red again after a lock (a scoping bug since Phase 2); the footer hint wraps before the player, as in the mock, so at 1280×800 the panel grows from 368px to 396px and the home page's GET IN TOUCH loses 5px instead of 33px; the 404's link is a rubber button, not amber text; the dial links' spoken names lost a stray space before the frequency, and the seek buttons say GitHub and LinkedIn. Left for Ahmed: dial labels under 12px when the radio scales down, text over lit dots, a 404 inside the radio, the home CTA's glide. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages; the tablet run 28/28, the phone run 34/34, the Phase 2 run 35/35, the zoom run 18/18, the wall and sound runs passing, the accessibility runs (walk 7/7, skip link 19/19, live region 4/4), the right-to-left run 85/85, the CSP run 5/5; axe 0 violations on all 15 pages and on the player; the desktop pixel-identical to `main` at 1456×910, 1440×900, 1024×768, 960×1024 and 1920×1080 on three stations apart from the red stage head; 1280×800 changes only in the footer and the panel's height, as intended. The technical work of Phase 5 is done; its acceptance (Ahmed on his own phone) and a real tablet, Safari and NVDA remain.
- **2026-11-27:** Phase 5 accepted. Ahmed tried the site on his own phone and approved it, approved the critique's four concept points as built (the dial's labels scale with the radio even under 12px, the stage head and the footer hint stay over the wall, the 404 stays its own page, the home page's GET IN TOUCH jumps) and kept the kicker above each panel heading (`docs/DECISIONS.md`, 2026-11-27). The music's credit line and the code licence wait for Ahmed (Open Questions 6 and 7). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages. Committed (`e58c45c` code, `2687872` docs) and pushed to `main` at Ahmed's request; CI passed. Deployed the same day at Ahmed's request with `allow_placeholders` (13 stations are still placeholders), run 45904601750, so Phase 6 can fill the stations one by one on the live site. Live check on GitHub Pages: all 15 stations answer 200 with the Content Security Policy in the head, the 404 page answers 404, and the track is served. Next: Phase 6, content, station by station (`docs/CONTENT.md`).
- **2026-11-27:** Phase 6 started: content, station by station, beginning with ME · ABOUT (Ready; `docs/DECISIONS.md`, 2026-11-27, "ABOUT's content"). Ahmed's portrait (4:5 crop, no metadata, `src/assets/stations/me/about.jpg`), the pitch line, a paragraph in his voice (cybersecurity studies; Jawla, his startup; Elancer, finished; gym, boxing, poetry), new facts, SEE THE WORK to his GitHub; each ME station scrolls its own words on the wall ("HELLO, I'M AHMED", "SNAPSHOTS", "MY STORY"; a `wall` field, ME only). Desktop layout, at Ahmed's request: the panel comes first (stage `clamp(144px, 100dvh − 540px, 300px)`; his 1536×730 window: panel 326 → 436px tall, stage 190px, no stage head under a 240px stage) and the radio's column fits the radio (34px each side; panel 920 → 1027px wide); windows 840px tall and up unchanged. ABOUT's buttons come right after the pitch line, so they show without scrolling on every desktop window checked (1280×800, 1366×657, 1440×790, 1536×730, 1920×950); its portrait is 240–300px on the desktop and full width on phones and tablets (never taller than the screen minus 80px). Decided, not built: the player becomes a playlist of seven full songs Ahmed chose, each with its own colour (104.6 Sky FM dark blue), one song per commit; he accepts the takedown risk (`docs/DECISIONS.md`, 2026-11-27; `docs/CONTENT.md`, "Music"). Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages; the tuner run 36/36 (SEE THE WORK now links out; GET IN TOUCH tunes to EMAIL), the phone run 34/34, the tablet run 28/28 (now waiting for the URL: a long sweep updates it 4–6 s after the tap in headless Edge, the live build too), the zoom run 18/18, the wall run passing, the keyboard runs 28/28 (the probe now looks at the visible part of a tall focused panel), right-to-left 85/85, CSP 5/5, axe 0 violations on all 15 pages. Committed (`d91037e` code, `61c3e11` docs) and pushed to `main` at Ahmed's request; CI passed. Deployed the same day with `allow_placeholders` (12 stations are still placeholders), run 45994179510. Live check: all 15 stations answer 200; the home page carries the portrait, the new copy, the GitHub link, the wall words and the Content Security Policy; at 1536×730 the panel is 436×1027px and the radio stands 34px from the left edge, as tested locally. Next: the playlist and the colours, then the next station.
- **2026-11-27:** The playlist built, with Ahmed's answers to its open questions, plus the power-on, the first-click music and LED fixes he asked for (`docs/DECISIONS.md`, 2026-11-27, "The playlist built"). The player lists seven songs he chose, then "you got a lot to finish. let's lock in." in the radio's red (FR-08): previous, next and a list button beside the marquee (only the list button on phones); the list opens above the player (a sheet above the phone's bar) with a colour dot per song; a tap plays a song; the next follows when one ends. Each song turns the site its colour (`--lit` and `--ground`, registered with `@property`, glide over 1.2 s; the ghost cells, LCD glass, panel tint, lamps, dial ticks and marks, needle, the wall's dots and the static's specks follow); a pause keeps it. The music starts on the visitor's first click or tap anywhere (never from a key press alone, not again in the session after a pause; QR-07 as amended). A page opens with the radio off and switches on after 0.45 s half a megahertz below its station, then tunes in (CSS under `@media (scripting: enabled)` with a 3 s failsafe; none with reduced motion). LEDs: the wall's words in a 5×7 dot-matrix font (`src/scripts/ledfont.ts`) at 1×, 2× or 3×, centred between the stage head and the music's bars, with no trailing dots; the fourteen-segment readouts draw B with the 8 (the LCD read "A3OUT") and dim their ghost cells; the music's bars are thin, 2 to 4 rows tall, and light nothing for quiet bins. Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 39/39; `npm run build` 15 pages, the client script 14.1 KB gzip (budget 40); the tuner run 36/36, the phone run 34/34, the tablet run 28/28, the zoom run 18/18, the wall run passing (about 15 uploads a second while the words scroll), the keyboard runs 28/28, right-to-left 85/85, the sound run passing, CSP 5/5, axe 0 violations on all 15 pages and on the player with the list open (the suites now wait for the power-on and open pages as if the visitor had paused). Every song colour passes 4.7:1 as text on the list. The songs are pushed one commit each (his upload is slow); until all are pushed the published list is the songs pushed so far, then lock-in. Not tested: Safari and iOS, a real phone.
- **2026-11-28:** The seven songs pushed to `main`, one commit each, in playing order (`1c9176a` Sky FM, `5e3c1aa` Magic, `58a2dcc` drifting, `6fd33e5` I'm Not Human At All, `194d8a7` u weren't here, `68d6691` MEANINGFUL LOVE, `0732cf4` He's My Man), after the playlist's code and docs (`fdab127`); each allowed by name in `.gitignore`. CI passed on all eight. A build without the local list renders the eight songs, and every file it plays is in git. Deployed the same day at Ahmed's request with `allow_placeholders` (12 stations are still placeholders), run 46147108203 on `f134c92`. Live check on GitHub Pages: all 15 stations answer 200 with the Content Security Policy, the 404 page answers 404, the eight songs are served at their full sizes (and nothing else under `/audio/`), and the playlist run passes against the live site, 21/21 at 1536×730 and 17/17 at 390×844 with touch (the radio opens off and tunes in to ABOUT; no sound before a gesture or from a key press; the first click or tap plays Sky FM in blue; the list of eight opens above the player; a pick, a pause, next, previous and the end of a song behave as built; after a pause nothing starts by itself; a clean console). Next: the next station.

- **2026-11-28:** Built at Ahmed's request, not committed yet (`docs/DECISIONS.md`, 2026-11-28): the volume in the speaker (cap knob, LED ring, VOLUME on the LCD, the phone's row; 40%, remembered), the music tried at open with its fades, "lock in" first, STORY first and home (ABOUT at 91.4), the story layout with a draft from his notes (placeholder until he approves it), PHOTOS with his seven photos and captions, and photos opening large. `npm run check`, `npm test` (46) and `npm run build` pass; the browser suites outside the repository were updated and pass. Client script 17.0 KB gzip.
- **2026-11-29:** Ahmed approved the Story text, 2021 and the war line, and confirmed his friends are fine appearing in the photos: STORY is Ready (`placeholder` removed), PHOTOS Ready. ME is complete. Committed and pushed the same day at Ahmed's request (`37ef16c` player and volume, `cfb6dd3` ME band, `bb3f968` docs; CI passed) and deployed (run 46254589762 on `bb3f968`, with allow_placeholders). Live check passed: the 15 stations answer 200 and the 404 page 404, the seven large photos are served, and the client script is the same as the local build. In Edge at 1536×730 and 390×844 (live.cjs, outside the repository): STORY at `/`, silent before a gesture, the first click plays lock-in with the ring filling, the speaker's volume with the LCD readout (remembered), Photos opening large with ← → and Esc, the phone's volume row, no CSP violations, a clean console.
- **2026-11-30 to 2026-12-01:** Built at Ahmed's request, not committed yet (`docs/DECISIONS.md`, 2026-11-30).
  - ME and the power-up: ABOUT is home again at 88.7. The full power-up runs on the first page of a visit: segment test, backlight warm-up, the wall opening from a line, and a glitch-in of the panel's rows at the lock. On later tunes the rows slide in.
  - WORK: the case layout with screenshots under the image. ELANCER has his screenshots, "Try the demo" and a cover on the wall. JAWLA is a new station at 93.6 with "Play a round". The Laravel and React logos sit on the dark frame (not on white, 2026-12-01) and show on the wall.
  - Checks: `npm run check`, `npm test` (46) and `npm run build` (16 pages) pass, and so do the browser suites outside the repository (tuner, phone, tablet, zoom, wall, a11y, rtl, axe, csp, sound). Client script 18.1 KB gzip.
- **2026-12-01:** Ahmed gave Elancer's source (https://github.com/ahmedMhamdan/Elancer, public) and his role at Jawla (founder), and asked to deploy so he can judge the words live.
  - Committed and pushed to `main` (`1194ee3` code, `29a8e9c` docs); CI passed.
  - Deployed with allow_placeholders (run 46613576235 on `29a8e9c`): ELANCER and JAWLA stay placeholders until he approves the words.
  - Live check passed:
    - The 15 stations answer 200 and the 404 page 404, and the client script is the same as the local build.
    - The logos are served, and Elancer's buttons go to the demo and the source.
    - In Edge at 1536×730, a first visit gets the full power-up and a reload the short one, with no CSP violations.
- **2026-12-01:** Ahmed asked for the changes below. Each one is talked through and shown before it is built; nothing is built yet.
  - **Links out:** a button that links out (Try the demo, Source, Play a round) opens a new tab, so the radio and the music keep playing. To confirm.
  - **The music's bars on the wall:** back to their earlier look (before 2026-11-27: solid amber bars up to 6 rows tall). The room comes from a smaller player, never from the panel.
  - **STORY:** no photo on HOME (the cat stays in PHOTOS). 2021 adds that his team is now working on a second research project, for their graduation. The war chapter gets stronger, sadder words, which Ahmed approves before they ship.
  - **PHOTOS:** the black-party photo comes out, leaving six.
  - **LARAVEL and REACT:** the skill lists add little. What replaces them is still to agree.
  - **SECURITY:** LAB NOTES comes out; RESEARCH stays.
  - **POETRY becomes "Poetry & Writing":** one station, a gallery of 13 cover designs by Ahmed (no poem texts), with a call to action: buy him a coffee or hire him to read them. His originals are in the git-ignored `private/incoming/poetry/`. Each cover is pushed in its own commit (slow upload).
  - **CONTACT becomes one station** (email, GitHub, LinkedIn on one page).
  - **A goodbye on the wall** at the end of the dial: a pair of LED eyes, then a thank-you line. The trigger and the words are still to agree.
  - **Three more songs**, each in its own commit: ADTurnUp, palace [no drums] (slowed + reverb); KatzPascale, SPILL YOUR TIME (Best Part Extended); Strawberry Guy, Without you [Instrumental] (Slowed). Their colours are still to agree.
- **2026-12-01 to 2026-12-02:** Ahmed approved every point, gave the words for STORY and the goodbye, the email and LinkedIn to publish, and asked to build, commit, push and deploy for review (`docs/DECISIONS.md`, 2026-12-01).
  - Built: links out open a new tab; the solid music bars (up to 6 rows) with a 52px desktop player; STORY's new 2021 and war words, no photo on HOME; six photos in rows of three; STACK 95.4 in place of LARAVEL and REACT, with JAWLA at 94.1; LAB NOTES removed; Poetry & Writing (COVERS 102.1 at `/poetry/`, the `covers` layout, 13 covers); Contact (HELLO 106.3 at `/contact/`); the goodbye on the wall; three more songs in mint, orchid and ice blue.
  - Nine stations, ten pages. The old station URLs now answer 404.
  - Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 46/46; `npm run build` 10 pages; the client script 18.6 KB gzip.
  - The browser suites outside the repository were updated for the new stations and pass: tuner 36/36, phone 34/34 (one check, the panel's height hold after a seek from the dock, failed once on a cold first run and passed on the next two), tablet 28/28, zoom 18/18, a11y 28/28, right-to-left 85/85, the wall run (with the goodbye's first lock at Contact, then the Morse band), the sound run, CSP 6/6, axe 0 violations on every page and on the player.
  - Pushed to `main` at Ahmed's request: the 13 covers one commit each (`decc032` to `e6e8caa`), the three songs one commit each, each with its line in `.gitignore` (`7b0ce94`, `1964917`, `e2ce338`; the last push dropped once and went through on a retry with a larger HTTP buffer), then the code (`3fa1680`) and the docs (`26f7b2e`). CI passed on every commit.
  - Deployed with allow_placeholders (run 46867354368 on `26f7b2e`): STACK, ELANCER, JAWLA and RESEARCH stay placeholders until Ahmed approves their words.
  - Live check passed:
    - The nine stations answer 200; the old station URLs and the 404 page answer 404. The client script is the same as the local build.
    - The covers and the three new songs are served at their full sizes; the Contact page carries the email, LinkedIn and the goodbye line.
    - The CSP run against the live site passes 6/6 (the first try lost two checks to DNS failures on this machine; every file it named answered 200).
- **2026-12-02:** Ahmed's next round (`docs/DECISIONS.md`, 2026-12-02).
  - Asked: Sky FM last and He's My Man out; RESEARCH with his graduation project and the finished SQLi/XSS review and its PDF; Poetry & Writing's buttons as linked words; the dial's stations closer; an arrow at the end of the dial where the goodbye plays; a better CONTACT animation and another word than HELLO. He chose three even columns, said the graduation project is in progress (Story to match), and approved STACK, ELANCER and JAWLA.
  - Built: the playlist's new order; the stations in three columns 1 MHz apart; the end of the dial at 108.0 (the arrow, AFC and lock, SEE YOU, the end panel) with the goodbye there each time; CONTACT's conversation in speech bubbles; REACH ME; the `projects` layout for RESEARCH with the PDF; Story's 2021 corrected; links in a lede.
  - Fixed on the way: with reduced motion the goodbye stopped on the eyes, because the wall's loop slept between still frames; a timer now wakes it for each one.
  - Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 50/50; `npm run build` 10 pages; the client script 20.0 KB gzip.
  - The browser suites outside the repository, updated for the new frequencies, REACH ME and the end of the dial, pass: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, right-to-left 85/85, the wall run (the conversation, the goodbye at the end and again on return), the sound run, a new end-of-dial run (a press on the arrow, AFC onto it, the reduced-motion goodbye), CSP 6/6, axe 0 violations on every page, on the player and at the end of the dial.
  - Ahmed approved the screenshots (1536×730 and 390×844), kept "cybersecurity graduate" in the tagline, confirmed his co-authors are fine with the PDF online, and asked to commit, push and deploy. RESEARCH keeps `placeholder: true` until he approves its words in so many words.
  - Pushed to `main` at Ahmed's request: the PDF in its own commit (`6652153`), then the code with He's My Man's removal (`3bdb2ad`) and the docs (`aa3ab49`). CI passed on each.
  - Deployed with allow_placeholders (run 46918223162 on `aa3ab49`): RESEARCH is the only station still a placeholder.
  - Live check passed:
    - The nine stations answer 200; the old station URLs and the 404 page answer 404. The client script is the same as the local build.
    - The review's PDF is served at its full size (950,090 bytes, `application/pdf`); He's My Man is no longer served. RESEARCH carries both projects and the PDF link, CONTACT carries REACH ME, and every page carries the end-of-dial arrow.
    - Against the live site: CSP 6/6 (the photo check needed a wait for the large copy to load over the network; with 600 ms it was not loaded yet, and there was no violation either way) and the end-of-dial run 4/4.
- **2026-12-02 (later):** Ahmed's answers and his next round (`docs/DECISIONS.md`, 2026-12-02, "The LCD's dot-matrix letters ...").
  - Answers: RESEARCH's words approved (no placeholder left); REACH ME and SEE YOU confirmed; the old URLs stay 404; JAWLA's code is private; WORK's wall animation stays; the music credit and the code licence are his to decide; the unused poem layout deleted.
  - Trials from a scratch copy, shown at 1536×730: two letter fonts for the LCD, the end of the dial without the panel, a camera for PHOTOS, three music strips, two ways to start the music. He chose the dot matrix and the power button and approved the rest; the goodbye's eyes were made smaller at his word.
  - Built: the RadioDot dot-matrix letters (DSEG14 removed; `tools/make-radiodot.py`); the end of the dial across the whole wall, the panel out of the way (phones keep it); PHOTOS' camera (`scene: camera`); the equaliser; the power button on the first page of a visit.
  - Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 51/51; `npm run build` 10 pages; the client script 21.8 KB gzip. Browser suites: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, right-to-left 85/85, the wall run, the sound run, the end-of-dial run, CSP 6/6, axe 0 violations; new: the power button 16/16 (with the browser's real autoplay rules) and axe on the switched-off page, 0 violations on desktop and phone.
  - Pushed to `main` at Ahmed's request: the code (`6605447`) and the docs (`5ff46a4`); CI passed.
  - Deployed without allow_placeholders, the first time the gate passed on its own (run 46967982581 on `5ff46a4`).
  - Live check passed:
    - The nine stations answer 200; the old station URLs and the 404 page answer 404; RadioDot.woff2 is served and DSEG14 is gone. The client script is the same as the local build.
    - Against the live site: CSP 6/6, the end-of-dial run 4/4, the power button 16/16 (the browser's real autoplay rules), axe on the switched-off page 0 violations (desktop and phone).
- **2026-12-03 to 2026-12-04:** Ahmed's next round (`docs/DECISIONS.md`, 2026-12-03, "The power sign on the LED wall and the hello ...").
  - Asked for: the power screen drawn with the LED wall and an animation on the press, "like the end"; the end-of-dial arrow more noticeable, flickering "like it's going to fail any moment"; a slider that pops up to move through the song; lines with texture behind the radio.
  - Trials from a scratch copy, shown at 1536×730; he approved all four, then asked for the stripes darker (he chose B, 42%, of three filters), moving subtly, and blurry.
  - Built: the power sign on the wall and the hello; the failing arrow (7 × 11); the song's position (a popover of 31 LEDs, drag and keys); the neon stripes behind the radio (dimmed, blurred under a sharp grain, drifting).
  - Found and fixed in the browser runs: the stripes' 12px overscan made phones and narrow windows scroll sideways (6px), so they are clipped to the radio's column; the position button was 42px tall on phones, now 46.
  - Checks: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 51/51; `npm run build` 10 pages; the client script 23.1 KB gzip. Browser suites: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, right-to-left 85/85, the wall run, the sound run, the end-of-dial run, CSP 6/6, axe 0 violations, the power button (all passed), axe on the switched-off page 0 violations.
  - Test note: with Windows on its Power saver plan the headless browser sometimes runs at about 30 fps, and two timing checks (phone: the panel's hold released 2.95 s after the dock's next; zoom 960×540: the URL 3.4 s after key 4) can miss by a few hundred milliseconds, on the previous commit's build as well; reruns pass.
  - Pushed to `main` at Ahmed's request: the code (`a0c71c1`) and these docs. Not deployed.
- **2026-12-04:** Ahmed asked for the stripes to "move subtly" as "an animation in the background", then to commit, push and deploy (`docs/DECISIONS.md`, 2026-12-04).
  - Built: each stripe in its own layer sways from the top and its glow ebbs, each on its own period, and a soft light runs down each straight stripe now and then (transform and opacity only).
  - Checks: `npm run check` clean; `npm test` 51/51; `npm run build` 10 pages. Browser suites: phone 34/34, zoom 18/18, right-to-left 85/85, tablet 28/28, a11y 28/28, axe 0 violations, CSP 6/6, the wall run, tuner 37/37, the power button (all passed), axe on the switched-off page 0 violations.
  - Pushed to `main`: the code (`7a17d53`) and the docs (`d7171b6`); CI passed.
  - Deployed at Ahmed's request (run 47354539774 on `d7171b6`), with this round's power sign, hello, failing arrow and song position.
  - Live check passed: the nine stations answer 200 and a missing page 404; the home page carries the four stripe layers, three lights, the power sign and the song's position; the client script is the same as the local build. Against the live site: the power button (all passed), axe on the switched-off page 0 violations, CSP 6/6.
- **2026-12-04 (later):** Ahmed asked for a smoother start ("after the face is gone it just renders") and for the player's song text to open the song's position, with more area to click (`docs/DECISIONS.md`, 2026-12-04, "A smoother arrival after the hello ...").
  - Built: the smile fades out, then the panel arrives (plate fades and rises, rows slide in, heading decodes, picture resolves, the wall's animation fades in); the hello is 2.4 s. The position button lies above the LED text and covers the bar's height. Tablet player: previous and next in the list, the text kept to its column.
  - Found and fixed: the frame loop could run twice per frame from the first frame until the page went idle (measured 115 callbacks a second against a 57 fps display before, 59 against 59 after); the hidden-tab check now holds every time.
  - Checks: `npm run check` clean; `npm test` 51/51; `npm run build` 10 pages. Browser suites: tuner 37/37, tablet 28/28, a11y 28/28, right-to-left 85/85, the sound run, the end-of-dial run, axe 0 violations, CSP 6/6, the power button (all passed), axe on the switched-off page 0 violations; phone 33–34/34, zoom 16–18/18 and the wall run 1–2 checks short on some runs: fixed waits (the URL 3.4 s after a key, the dock, the billboard, PHOTOS' camera, the lock ripple) that miss while Windows' Power saver plan holds the headless browser at 12–15 fps, a different one each run, on the previous build too.
  - Pushed to `main` at Ahmed's request: the code (`0376384`) and these docs (`0ae3aaf`); CI passed.
  - Deployed at Ahmed's request (run 47395338020 on `0ae3aaf`).
  - Live check passed: the nine stations answer 200 and a missing page 404; the client script is the same as the local build. Against the live site: the power button (all passed), axe on the switched-off page 0 violations, CSP 6/6, and the song's name, time and caption open its position on the desktop, a tablet and a phone (the button the bar's full height: 52, 64 and 64px).
- **2026-12-04 (evening):** Ahmed asked to add Project Capricorn (Capri) and Jarvis, his second brain, with his pictures, and to say where Capri comes from; then for animations on the wall instead of pictures (`docs/DECISIONS.md`, 2026-12-04, "CAPRI and JARVIS join WORK ...").
  - Built: two WORK stations, CAPRI (94.8) and JARVIS (95.6), case studies with his pictures (the poster, the Discord reply, the graph view cropped to the graph); WORK re-spaced (ELANCER 92.4, STACK 93.2, JAWLA 94.0); two wall scenes, Capri's face in a chat and a graph that grows. The spacing guard rounds gaps to 0.01 MHz. The dial's letters are tighter below 390px, so WORK's five names stay apart on a 320px phone (3px or more).
  - Checks: `npm run check` clean; `npm test` 52/52; `npm run build` 12 pages; the client script 24.4 KB gzip. Browser suites (in Chrome: Edge would not start mid-update): phone 34/34, tablet 28/28, RTL 85/85, tuner 37/37, axe 0, power button all passed, axe on the power screen 0. Some fixed-wait checks miss a few hundred ms under the Power saver plan, a different one each run, and the previous build misses them the same way (zoom "key 4 tunes to POETRY", a11y's announcement, wall, sound, end of the dial, CSP). The dock's next press lands the panel 64px down, the same as before.
  - Pushed to `main` at Ahmed's request: the poster `763a95e`, the Discord reply `41cc005`, the graph view `733ca39` (each picture in its own push), code `204dc41`, docs `447b7a9`; CI passed on all five.
  - Deployed (run 47507006799 on `447b7a9`); live check passed (11 stations 200, missing page 404, script matches the local build, power button all passed, axe 0, CSP 6/6).
- **2026-12-05:** Ahmed found the site laggy on his laptop and asked whether his power-saving setup or the site was to blame (`docs/DECISIONS.md`, 2026-12-05, "Lighter while tuning ...").
  - Measured in Chrome with its GPU on his laptop: on his power plan (processor capped at 15%) tuning by keys ran at 12–27 fps; on Windows' Balanced plan the same build ran at a steady 60 fps. His plan was switched for that one comparison and restored.
  - Built: the pixel resolve decodes each picture once (off the main thread where it can); the knobs' grips, the antenna, the LCD and the needle get their own layers; the stripes and their grain are SVG images with the dimming baked into their colours. No visible change.
  - Result on his power plan: tuning by keys at 44–46 fps (was 12–27), 1–5 long frames (was 35–38), the slowest key press answered in 144–160 ms (was 304–664 ms).
  - Checks: `npm run check` clean; `npm test` 52/52; `npm run build` 12 pages; the client script 25.3 KB gzip. Browser suites: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, RTL 85/85, the sound run, the end-of-dial run, axe 0, CSP 6/6, the power button (all passed), axe on the power screen 0; the wall run passed twice in three (the third missed the billboard reveal's timing, as the previous build does). The wall run's PHOTOS camera check sampled 2.2 s after the lock, right in the camera's flash; with quicker frames it landed there every time, so it now samples at 1.6 s.
  - Ahmed chose not to go further (the panel's blur and the wall's mask stay). Pushed to `main` at his request: the code (`1700c9b`) and the docs (`5b564c3`); CI passed.
  - Deployed (run 47536597670 on `5b564c3`); live check passed: the 11 stations answer 200 and a missing page 404; the client script is the same as the local build; the home page carries the stripes' images and the needle's own SVG. Against the live site: the power button (all passed), axe on the switched-off page 0 violations, CSP 6/6.
- **2026-12-05 (evening):** Ahmed asked for more space between the WORK stations, three then two ("5 is a lot"), then to commit, push and deploy (`docs/DECISIONS.md`, 2026-12-05, "WORK on two lines of the dial ...").
  - Built: WORK's band printed on two lines of 2 MHz (ELANCER 92.2, STACK 93.0, JAWLA 93.8; CAPRI 94.6, JARVIS 95.4); the dial has six lines of 38.4px (242.4px, was 204) and the case is 760.4px (was 722); the ticks and the needle's solid part light up on the needle's line; a tap on a line tunes to the nearest station on it; a phone held sideways sizes the head unit's column from the height above the bar; the tighter dial letters below 390px are undone. URLs do not change.
  - A first trial with six lines in the old 204px looked fine but failed axe on every 768px page (target size: names on neighbouring lines 23.8px apart), so the dial grew by one line instead.
  - Checks: `npm run check` clean; `npm test` 54/54; `npm run build` 12 pages; the client script 25.4 KB gzip. Browser suites: tuner 37/37, tablet 28/28, zoom 18/18, a11y 28/28, RTL 85/85, the sound run, the end-of-dial run, axe 0 violations, CSP 6/6, the power button (all passed), axe on the power screen 0 violations. Phone 33/34 and wall 31/32: the phone's seek-follow from the dock fails the same way on the old code on this laptop's power plan (the URL had not yet followed within the check's wait), and the wall's billboard scanline is a timing check that also failed earlier today, before this change. The end-of-dial suite now opens a first page to warm the browser (the first page of a fresh headless browser stalled its frames on the capped CPU, the live site too).
  - Pushed to `main` at Ahmed's request: the code (`bceff03`) and the docs (`1172117`); CI passed.
  - Deployed (run 47552349886 on `1172117`); live check passed: the 11 stations answer 200 and a missing page 404; the client script is the same as the local build; the live dial has WORK on two lines and the 408:242.4 scale, with the same gaps between names as the local build from 1536×730 to 320×640.
- **2026-12-07:** Ahmed asked for ideas and chose a round of improvements (`docs/DECISIONS.md`, 2026-12-07, "Link previews for every station ..."): link previews (1), a sitemap, robots.txt and structured data (3), a note in the developer tools (4), a security case study of Elancer (5), a hidden frequency (8), a page on how the radio works (9) and the Arabic version (10, the Arabic letters right from the start). Easy ones first.
  - Built (1, 3, 4): a 1200 × 630 card per station made at build time with sharp (the LCD tuned to the station, his name, role and the page's address) and named in each page's `og:image` with `twitter:card`; `/sitemap.xml` (11 pages) and `/robots.txt`; schema.org WebSite and Person data on the home page; the 404 page not indexed; a note in the browser's console on every page.
  - Checks: `npm run check` clean; `npm test` 54/54; `npm run build` 12 pages, 11 cards (about 23 KB each); the client script 25.8 KB gzip. Browser suites: tuner 37/37, phone 34/34, the power button (all passed), CSP 6/6 (the suite now allows the JSON-LD data block), and a new run for the console note (three pages, one note each, no errors).
  - Next: proposals with screenshots for the Elancer case study (5), the hidden frequency (8), the page on how the radio works (9) and the Arabic version (10), then building each one Ahmed approves. Not pushed or deployed yet; the cards are checked on LinkedIn's Post Inspector once live.
- **2026-12-07 (later):** Ahmed chose Cairo for Arabic text, Arabic in dots on the LCD and the wall, a Morse message on the hidden frequency, and the long reads as their own pages in a new tab; then asked for ELANCER's and JAWLA's wall pictures to move (`docs/DECISIONS.md`, 2026-12-07, "Long reads beside the radio ...").
  - Built: the reads collection and `ReadLayout.astro`; drafts of the Elancer security case study (`/work/elancer/security/`, six attacks, every claim linked to Elancer's code at `93d6f41`) and the manual (`/manual/`); ELANCER's "Case study" button; cards and sitemap entries for reads; the deploy gate covers reads; the rolling billboard (`src/lib/roll.ts`, `roll: true` on ELANCER and JAWLA).
  - Checks: `npm run check` clean; `npm test` 58/58; `npm run build` 14 pages and 13 cards. Both reads at 1536×730, 390 and 320 wide with no sideways scroll; ELANCER's three buttons on one row at 1536×730; frames of ELANCER's and JAWLA's walls show the whole turn (in, hold, out, dark, in again).
  - Next: Ahmed's review of both drafts and the roll; the Morse message's words; then building the hidden frequency (8) and starting the Arabic version (10).
- **2026-12-07 (evening):** Ahmed: "implement 1 to 4" (`docs/DECISIONS.md`, 2026-12-07, "The hidden station at 99.9 ...").
  - Built: both reads approved; the case study's test count corrected to 69 (the 70th file is git-ignored in Elancer); "How it works ↗" at the end of the footer's hint; the hidden station at 99.9 MHz (`security/morse.md`, `hidden: true`, `signal` layout, `morse` scene, `src/lib/morse.ts`): off the dial, passed by seek and the band keys, found with the knob; "YOU FOUND ME" on the wall's lamp and tape, in the panel letter by letter, and in beeps while the radio's sound is on.
  - Checks: `npm run check` clean; `npm test` 68/68; `npm run build` 15 pages and 14 cards; client script 27.8 KB gzip. A new browser suite (`morse-e2e`, 14 checks) passes: no mark or name on the dial, seek and band key 3 pass it by, the knob's arrow keys find it (URL, title, LCD, knob text), the line starts dark and comes through letter by letter (all 10 letters and 28 marks after one pass), beeps scheduled while the music plays and stopped on leaving, no sideways scroll at 390, no console errors. Reduced motion: the whole line lit, the wall still.
  - Pushed at Ahmed's request (code `6684918`, docs `145b0b6`; CI passed) and deployed (run 47845958531, no placeholders left). Live check passed: the 11 stations, the hidden station, both reads, the sitemap (13 pages, not the hidden one), robots.txt and the cards answer 200, a missing page 404; the script is the local build's; `morse-e2e` passes 14/14 against the live site.
  - Next: the Arabic version (10), starting with sample screenshots of the Arabic dots.
- **2026-12-07 (night):** the Arabic version (10) (`docs/DECISIONS.md`, 2026-12-07, "The Arabic version: Kufi dots ..." and "The language is a pair of keys on the radio ..."). Ahmed then asked for the Arabic to be more casual and Palestinian, for the dots of ت in قصتي to be fixed, and for the language to sit on the radio "like they are in the same page"; he chose keys on the radio and a seamless switch.
  - Built: every station in Arabic under `/ar/` (`src/content/ar/`, `src/pages/ar/`), right to left, in casual Palestinian Arabic; Arabic words in LED dots for the LCD and the wall, made at build time (`src/build/arabic.ts`), with the nuqtas set apart as their own dots; the radio's EN and ع keys beside the preset keys (the footer link only on a phone held sideways); the switch keeps the moment (`src/scripts/carry.ts`): the other page comes on already tuned, the song plays on from the same second, and the two pages cross-fade while the radio slides to its side.
  - The cross-fade dropped about one switch in two in headless Edge, with or without the page's script: Chromium reads the page's opt-in as the body begins, and the stylesheet holding `@view-transition` could still be loading. The opt-in is now inline in the head (`Base.astro`); 8 of 8 switches with the cache off then ran their transition. The radio and the program are named only while it runs (`:active-view-transition`): named all the time, the radio became a stacking context and the program covered the phone's docked LCD (phone 31/34, zoom 17/18 until then).
  - Checks: `npm run check` clean; `npm test` 81/81; `npm run build` 27 pages and 26 cards; client script 30.8 KB gzip. A new browser suite (`lang-e2e`, 19 checks) passes: the keys on both languages, the key following the dial, the song carried playing and paused, on at once and tuned, a reload opening as usual, the keys at 390, 360 and 320 wide, the footer link on a phone held sideways, reduced motion, focus and Enter, no console errors.
  - Browser suites: tuner 37/37, phone 34/34 (twice; one run before them 33/34, the dock's scroll still moving at the check on the capped CPU), tablet 28/28, zoom 18/18, a11y 28/28, RTL 85/85, the sound run, the end-of-dial run, CSP 6/6, the power button, axe on the power screen 0 violations, axe on all 27 pages 0 violations (it now needs more than the runner's 10 minutes; it first flagged the EN key, named "English" without its visible "EN", now "EN, English"). Wall 31/32: the billboard's scanline timing check, as on 2026-12-05.
  - Ahmed liked the keys and asked to commit, push and deploy. Pushed (code `b904567`, docs `84c58a4`; CI passed, the unit tests on Linux included) and deployed (run 48054046546). Live check passed: the sitemap's 24 pages and the hidden station in both languages answer 200, a missing page 404; the script is the local build's on `/`, `/ar/` and `/ar/work/stack/`; the keys' spoken names and the inline opt-in are on the live pages; cards and robots.txt answer. Against the live site: `lang-e2e` 19/19, the power button (all passed), axe on the power screen 0 violations, CSP 6/6.
  - Next: Ahmed's review of the Arabic words (still drafts).
- **2026-12-08:** Ahmed's review of the Arabic version, with screenshots (`docs/DECISIONS.md`, 2026-12-08, "The dial's marks clear the names ...").
  - Built: the dial's marks moved down onto the ticks and the names drawn over the needle on a patch of the dial's face, in both languages; the hidden station's sealed secret (its lede and the 99.9 code word open once the Morse line has come through, with a button to CONTACT); the Arabic goodbye «كنت مع أحمد حمدان» / «إلى اللقاء»; STORY's HOME, NOW and NEXT in Arabic dots; Arabic pages for both long reads (`src/content/ar/reads/`, `src/lib/reads.ts`) with cards, sitemap entries and the language switch; the line pointing to Poetry & Writing removed from ABOUT; the manual's script size corrected to about 31 KB.
  - Checks: `npm run check` clean; `npm test` 81/81; `npm run build` 29 pages and 28 cards; client script 31,149 bytes gzip (with the player fix and the loading LEDs). In the browser at 1536×730 and 390×844: the dial's names clear of marks and needle in both languages (no patches at the window's top edge); the secret sealed while the line comes in and open after it, in both languages, with the button to `/contact/` and `/ar/contact/`; both Arabic reads right to left with no sideways scroll and no console errors; STORY's Arabic words; the goodbye wall. Browser suites: tuner 37/37, RTL 85/85, `morse-e2e` 14/14, `lang-e2e` 19/19, axe 0 violations on the 14 changed pages in both languages at 1280, 768, 390 and 844 wide (not all 29 pages).
  - Then Ahmed: "add skeleton loader if needed and do the player", then commit, push and deploy. Built: the Arabic player's |◀ ▶| order, its left-to-right song position and the song names' order in the list; unlit LEDs breathing in picture frames while their pictures load (on a 1 Mbps line the covers' frames stood empty for 2–4 s after tuning).
  - Checks after the player and the loading LEDs: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, RTL 85/85, wall all passed, the sound run (all passed), the end-of-dial run (all passed on the second run; the first missed on a cold browser, as before), CSP 6/6, the power button (all passed), `lang-e2e` 19/19, `morse-e2e` 14/14, axe on all 29 pages 0 violations. The player's own axe run: none in the player; one page-level "page-has-heading-one" at 390 wide while the first page powers up, which the previous commit (`981f701`) shows too (a timing of the power-up's decode, not this change).
  - Pushed at Ahmed's request (code `82c4bdb`, docs `999fd7d`; CI passed) and deployed (run 48142267656). Live check passed: the sitemap's 26 pages, each with its other language, and all 28 pages answer 200 (the hidden station in both languages, `/ar/manual/`, `/ar/work/elancer/security/`), a missing page 404; the script is the local build's on `/`, `/ar/` and `/ar/work/stack/`; cards and robots.txt answer. Against the live site: `lang-e2e` 19/19, `morse-e2e` 14/14, the power button (all passed), axe on the power screen 0 violations, CSP 6/6.
  - Next: Ahmed's word on the drafts (the Arabic reads, الدار/هلأ/الجاي).
- **2026-12-09:** Ahmed on the phone version: "the radio buttons above need fix and what ideas to make the phone one better"; shown the fixed key row and five ideas, "ok do the 5 fixes then commit and push then deploy" (`docs/DECISIONS.md`, 2026-12-09, "The phone's keys stand on the case ...").
  - Built: the key row on the case's straight top edge (language keys, a gap, the preset keys sharing the rest, a shallower press so the lit labels stay whole; the antenna at the right corner, mirrored); TURN ON in the LED strip on the first page (with the power sign where it fits), a tap there turning the radio on with the music; a link to the next station at the end of each phone panel (`NextStation.astro`), which tunes and brings the new panel to the top; a swipe across the strip to seek; the needle's one-time glide on a phone's first tune-in; a web app manifest per language with icons made at build time (`src/build/app.ts`).
  - axe flagged the next-station link on every phone page (label-content-name-mismatch): its spoken name put the band before the station, and the build joined its two spans into "Next stationSTORY". The name now follows the visible words (`spokenLabel`) and a space keeps them apart.
  - Checks: `npm run check` clean; `npm test` 81/81; `npm run build` 29 pages, two manifests and four icons; the client script 31,471 bytes gzip. A new browser suite (`phone-better-e2e`, 71 checks): the key row at 320, 360, 390, 412, 430 and 600 wide in both languages; TURN ON in the strip and its tap at 375 × 667, 390 × 844, 360 × 740 (Arabic) and 430 × 932; the next station (its words and name, the tap, the scroll, the wrap to ABOUT, Arabic, none on a desktop or tablet); swipes left, right and up, in Arabic and on the switched-off page; the hint once, not after a reload, not with reduced motion or on a desktop, a drag counting as learnt; the manifests and icons; no console errors or CSP reports. Browser suites: tuner 37/37, phone 34/34, tablet 28/28, zoom 18/18, a11y 28/28, RTL 85/85, wall all passed, the sound run, the end-of-dial run, CSP 6/6, the power button (all passed), axe on the power screen 0 violations, `lang-e2e` 19/19, `morse-e2e` 14/14 (on the second run: the first, during the long axe run, missed one seek within its wait), axe on all 29 pages 0 violations after the name fix.
  - Pushed at Ahmed's request (code `2054405`, docs `813598f`; CI passed) and deployed (run 48430717935). Live check passed: every sitemap page with its other language, the hidden station in both languages, cards and robots.txt answer 200, a missing page 404; the script is the local build's; both manifests (`application/manifest+json`) and the four icons answer 200, and each page names its language's manifest. Against the live site: `phone-better-e2e` 71/71, `lang-e2e` 19/19, `morse-e2e` 14/14, the power button (all passed), axe on the power screen 0 violations, CSP 6/6.
  - Next: Ahmed's word on the phone changes (the swipe's direction, the hint, the words "Next station"), and on the earlier drafts.
- **2026-12-10:** Ahmed: soften the rough edges between the radio, the LED strip and the panel, "and thats all", then commit, push and deploy (`docs/DECISIONS.md`, 2026-12-10, "Soft edges ...").
  - Built: the wall's unlit dots fade in beside the radio (mirrored in Arabic) and, on a phone, in under the head unit and out above the panel; the stripes fade out before the wall (`Program.astro`, `Radio.astro`).
  - Checks: `npm run check` clean; `npm test` 81/81; `npm run build` 29 pages. In the browser at 1536×730, 390×844 and 844×390, in English and Arabic: the fades in place, lit dots whole over them, no console errors. `phone-better-e2e` 71/71.
  - Pushed at Ahmed's request (code `b270a4f`, docs `6b1f75d`; CI passed) and deployed (run 48634731809). Live check passed: the pages answer 200 in both languages, a missing page 404; the stylesheet is the local build's, with the fades; the fades in place at 1536×730, 390×844 and 844×390 in both languages, no console errors; `phone-better-e2e` 71/71.
  - Then Ahmed: "now the box make its edges soft but still visible and commit everything and push and deploy". Built: the panel's soft edge (a fainter hairline, a soft inner rim, a little dark outside), on desktop, tablet and phone and in the phone's power and end states. Checks: `npm run check` clean; `npm test` 81/81; `npm run build` 29 pages; in the browser at 1536×730, 390×844 and 844×390 in both languages, the edge soft and visible, no console errors. His two LinkedIn pictures (`linkedin-portfolio-89fm.png`, `linkedin-radio-cover.png`) committed at the repo root, each in its own push; they are not part of the site.
  - Pushed (code `e8e376a`, docs `bcd89a5`, pictures `ce4b6dd` and `cdda544`; CI passed) and deployed (run 48641994592). Live check passed: the pages answer 200 in both languages, a missing page 404; the stylesheet is the local build's, with the soft edge; no console errors at 1536×730, 390×844 and 844×390 in both languages; `phone-better-e2e` 71/71.
- **2026-12-23:** Ahmed asked for better animations, "just do something cool go ahead" (`docs/DECISIONS.md`, 2026-12-23).
  - Built: the dial turns the wall's picture (a cloud of lights that lines up only at the station's frequency), the wall has a surface (real waves from the pointer, a lock and the bass, which bend the picture), the hello's smile becomes the first station's picture, and the power sign's flash after the press shows at last (`src/lib/cloud.ts`, `src/lib/waves.ts`, `src/scripts/wall.ts`, `global.css`).
  - Checks: `npm run check` clean; `npm test` 98/98; `npm run build` 29 pages. Browser suites: tuner 37/37, wall 33/33 (three checks updated for the new behaviour), Arabic 85/85, accessibility 28/28, the goodbye 5/5, content security policy 6/6. After their selector for the song was updated (it left the player's markup with the language switch, 2026-12-11): phone 34/34 and 71/71, power 16/16, sound 48/48, Morse 15/15. Still failing, on the build before this one too: language 18/19 (the suite focuses the language key by script after a click, where a browser draws no ring; reached with Tab it has its amber one), and the panel is lower than the tablet and zoom suites ask at 800×600, 800×450 and 960×470 (since the Ko-fi key). Phone: the first waves drowned the picture on the 15-row strip, so they now scale with the stage's height.
  - 2026-12-24: Ahmed asked to commit, push and deploy it. Pushed (`a688a4a`) and deployed (Cloudflare Pages deployment `bb525dd8`). Live check passed: the pages answer 200 in both languages, a missing page 404; the script is the local build's; a song answers a byte range; tuning to ELANCER works with no console errors at 1536×730 and 390×844 in both languages.
- **2026-12-24:** Ahmed: JAWLA's "Play a round" goes to its new domain, https://jawlaplay.com/, in both languages.

### Closure Checklist

- [ ] Phases 1–6 accepted by Ahmed
- [x] Zero placeholders; deploy gate passes without override (2026-12-02, run 46967982581)
- [ ] Live site verified (Lighthouse budgets, axe, links, share preview)
- [ ] Music published only with confirmed rights, or omitted (Ahmed chose on 2026-11-21, 2026-11-27 and 2026-12-01 to publish the excerpt and full songs, nine since 2026-12-02, accepting the takedown risk)
- [ ] Code licence decided
- [ ] `v1.0.0` tagged

### Closure Outcome

Not closed.
