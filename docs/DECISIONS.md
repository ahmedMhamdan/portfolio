# Decisions

Newest first. Each entry: context, decision, rationale, consequences. Do not reopen a decision without Ahmed.

## 2026-12-23: The dial turns the wall's picture, and the wall has a surface

- **Context:** Ahmed asked for a visual improvement: "make the animations better maybe just do something cool go ahead". The wall's scenes were already strong; what happened between them was not. Tuning dimmed a picture into random specks and revealed the next one, and the pointer drew thin circles that cut holes in the letters.
- **Decision:**
  1. **The cloud.** A station's picture is a cloud of lights at different depths that lines up only at its own frequency. The dial turns the cloud: a picture comes apart as the needle leaves, and the next one turns in and falls into place. It follows the dial, not a clock, so the knob does it by hand, forwards and back. It replaces the billboards' top-down reveal, CAPRI's own gathering and most of the random specks.
  2. **The surface.** The drawn rings are now real waves: they spread, cross, bounce off the stage's edges and bend the picture they pass under. The pointer, a press, every lock and the music's bass make them.
  3. **The hello.** The eyes' smile comes apart into the same loose lights, which turn in as the first station's picture (before: a fade out and a fade in).
- **Rationale:** both parts say what the site says already: a picture is there only when you are tuned to it, and a signal is a wave. Every scene gets them without being redrawn. The look at rest, the panel, the radio and the colours do not change.
- **Choices made without asking** (Ahmed can change them): all the numbers (`docs/design/direction.md`, "LED wall"); a scene waits at its beginning until its station locks; JARVIS's graph lines up with its hubs and 14 notes already there; the waves stay on the stage, off the panel and the footer's text.
- **Found on the way:** the power sign's flash after the press (2026-12-03) was never visible, because the wall stayed hidden during the LCD's segment test. It shows now.
- **Consequences:** reduced motion is unchanged: no cloud, no waves. On Ahmed's laptop on Power saver, without a graphics card (headless), tuning runs at the old build's frame rate (28.7 and 28.0 fps over 44 key presses each) with about 1 ms more script per frame; at rest it holds 60 fps. To pay for it, a frame no longer walks the rows below the stage unless SECURITY or POETRY & WRITING lights them. The client script is 34.3 KB gzip (was 32.6; budget 40). `npm test` has 98 tests. Ahmed asked for it to go live on 2026-12-24.

## 2026-12-20 — Cloudflare Pages hosts the portfolio

Ahmed wanted hosting and releases independent of GitHub Actions. Cloudflare Pages serves https://ahmedhamdan.pages.dev/ from project `ahmedhamdan`. The GitHub profile links there. No custom domain or DNS change was needed.

Releases remain manual. Cloudflare fetches `main`, checks for placeholders, runs the checks and tests with Node 24, builds the site and publishes `dist/`. A GitHub outage can delay a new build while Cloudflare continues serving the last successful deployment. See [the release steps](../README.md#publish).

Ahmed asked to retire the old address and stop using GitHub Actions. The repository was renamed to `ahmedMhamdan/portfolio` with its history intact. GitHub Pages and Actions are disabled. The radio manual, console note and Cloudflare project use the renamed repository.

Cloudflare returned the whole MP3 on a byte-range request. Music played, but seeking failed in Chrome. A Pages Function on `/audio/[file]` serves partial responses from the same static files. The rest of the site is served directly. There is no change to the playlist or radio UI.

## 2026-12-13: Ko-fi beside the player

Ahmed chose the matte key in the footer of every station (option A). It sits beside the music player where space allows and above it on smaller screens. It uses the supplied Ko-fi cup, a translated HTML label and a direct link in a new tab so the music can keep playing. The existing Poetry link stays in the introduction. No widget or third-party requests are needed to display the button.

## 2026-12-11: Switch language during playback

The language keys load the translated station in place. The same audio element and Web Audio graph keep playing while the radio changes language and direction. Back and Forward also switch languages in place.

## 2026-12-11: Elancer homepage and Morse text

The Elancer demo opens on its homepage. The hidden station fades its message in on arrival while the Morse transmission plays. Reduced motion displays the message immediately.

## 2026-12-11: Poetry links to Ko-fi

Ahmed supplied his Ko-fi page for the coffee link in both languages. The hiring link still tunes to Contact.

## 2026-12-10: Soft edges between the radio, the LED wall and the panel

- **Context:** Ahmed: "there is a rough edge between the box and the strip and between those and the radio". The phone's strip started on a hard line under the head unit, its unlit dots ran up to the panel's corners, and on a desktop the wall's grid began on a straight line beside the radio, where the stripes stopped dead. Shown fades, then a light-leak and a whole-site glow, he set those aside: "make the site like before just make rough edges fine and thats all".
- **Decision:** the wall's unlit dots fade in from the ground at the edge beside the radio (96px; mirrored in Arabic), and a phone's strip fades in under the head unit (40px) and out above the panel's edge; lit dots are drawn over the fade, so words and the music's bars stay whole. The stripes fade out over the radio column's last 72px instead of stopping on the wall's edge. Nothing else changes: no glow, the panel as it was.
- **Rationale:** the fades are static CSS layers (`.wall::after` under the canvas, `.stripes::after` under the radio), so they cost nothing per frame.
- **Consequences:** `npm run check`, `npm test` 81/81 and the build pass; `phone-better-e2e` 71/71.
- **Then the panel** (Ahmed: "now the box make its edges soft but still visible"): its crisp 1px `--rule` line became a soft edge, on every screen and in every state that draws the plate: the hairline at 60%, a 12px rim of `--rule` inside it, and a little `--ground` outside (12px, spread 2px, 70%) so the dots dim into it (`--edge` in `Program.astro`). The rim stays inside the panel's padding, clear of the text.

## 2026-12-09: The phone's keys stand on the case, TURN ON is in the strip, and the phone gets a next station, a swipe, a hint and a home-screen icon

- **Context:** Ahmed on the phone version: "the radio buttons above need fix and what ideas to make the phone one better". Over the case, the language keys stood on its rounded left corner, the five preset keys (48px each) ran onto the right one, the antenna stood over key 5, and a pressed key sank far enough that its lit digit went into the case. Shown the fixed row and five ideas, he asked for all of them: "ok do the 5 fixes".
- **Decision:**
  1. **The keys stand on the case's straight top edge**, 22px in from each side, clear of its 22px corners (`Radio.astro`, phone layout): EN and ع (34px) at the start, 12px apart from the preset keys, which share the rest of the row (at most 56px each, centred beyond that). A pressed key sinks 4px, not the desktop's depth, so its lit label stays whole above the case; ع is set on a tight line so it does too. The antenna moved to the case's right corner, past key 5, and is mirrored so its spring leans out, away from the keys.
  2. **TURN ON is in the LED strip.** On most phones the panel's TURN ON button is below the fold on the first visit (under the player bar at 375 × 667), so the radio opened dark with no way in in sight. The strip now shows TURN ON in the 5×7 font at 1× (the Arabic «تشغيل» in dots), centred, with the power sign at its start side where both fit with 2 cells to spare (430px wide in English), breathing as on the desktop (`stripSign` in `src/scripts/wall.ts`). A tap on the strip turns the radio on with the music, as any press does; the panel keeps its button.
  3. **The next station at the end of each panel** (phones only, `NextStation.astro`): "NEXT STATION", the station's name and frequency, and a round seek button; screen readers hear the same words in the same order ("Next station: Photos, 90.0 MHz", `spokenLabel` in `src/lib/stations.ts`). A tap tunes there like any station link and takes the page back up to the new panel's top (`dock.ts`). After the last station it wraps to ABOUT; it passes the hidden station by, as seek does. Not on the idle panel or at the end of the dial, and not on a desktop or tablet, where the dial is beside the panel.
  4. **A swipe across the strip seeks** (`src/scripts/tuner.ts`): at least 48px sideways and more sideways than up or down; leftwards to the next station, rightwards to the previous, in both languages (the dial's direction). Up and down still scroll the page and two fingers still zoom (`touch-action: pan-y pinch-zoom` on the strip). Not while the radio waits for its power button or powers up.
  5. **The dial shows once that it moves** (`src/scripts/dial.ts`): on a phone, the first time the radio has locked and settled with the page at its top, after 1.4 s the needle glides along its line by 8% of the line's width and back, twice (1.6 s in all; rightwards, leftwards from 60% along), without tuning. Once per browser (localStorage); a drag on the dial counts as learnt. Not with reduced motion, not on desktops or tablets.
  6. **The site can be added to a phone's home screen** (`src/build/app.ts`): a web app manifest per language (`/manifest.webmanifest`, `/ar/manifest.webmanifest`) that opens on that language's home page and fills the screen (`display: standalone`), in the radio's ground colour, with icons made at build time from the favicon's needle (192 and 512, a maskable 512, Apple's 180 touch icon). No service worker: the site still needs the network.
- **Rationale:** the first thing a phone shows under the dial is the strip, so that is where the way in belongs; a phone reader at the end of a panel is far from the dial, so the next station waits there; the hint and the swipe teach and use the radio's own gesture.
- **Choices made without asking** (Ahmed can change them): the strip's words and sign sizes, the swipe's direction and distance, the hint's reach and timing, the words "Next station" / «المحطة اللي بعد», the app's name (the site's name) and icon, no offline support.
- **Consequences:** 29 pages, two manifests and four icons; `npm test` 81/81; the client script 31,471 bytes gzip (31,149 before; budget 40 KB). A new browser suite (`phone-better-e2e`, 71 checks) covers the key row from 320 to 600px in both languages, the strip's TURN ON, the next station, the swipe, the hint and the manifests.

## 2026-12-08: The dial's marks clear the names, the hidden station keeps a secret, the long reads speak Arabic, and the player reads right

- **Context:** Ahmed's review of the Arabic version, with screenshots. The station marks on the dial "block some of the words" in both languages, and the needle's line ran through the names. He wanted the manual and the Elancer case study in Arabic in Arabic mode, the Story's HOME and the other English words in Arabic, and the hidden station "more special like it presents a secret": he chose the "security angle" words, a code word for his inbox, and the beeps left as they are. The Arabic goodbye «شكرًا إنك سمعت» was to change: he chose «كنت مع أحمد حمدان» / «إلى اللقاء».
- **Decision:**
  1. **The marks sit on the ticks, under the names** (`markTop` in `src/lib/scale.ts`: the top of the major tick, 10px over the baseline), so a mark never reaches into its name. **The names are drawn over the needle** on a small patch of the dial's face (`.stn` in `Radio.astro`), while the ticks and the marks stay over the names; the window's inner shadow moved to an overlay (`.dialwin::after`) so the patches never show as boxes at its top edge. Arabic names take a shorter line box (`line-height: 1.3`) so their tails clear the marks.
  2. **The hidden station's secret.** Its lede ("Good ear. Not many people find this station, and in security, finding what's hidden is the whole job.") and the line under it ("When you write to me, put **99.9** in the subject, and I'll know you found it.") stay sealed, as blacked-out bars, until the Morse line has come through once; then they decode out of static and a "Write to me" button to CONTACT opens (`PanelSignal.astro`, `openSecret` in `src/scripts/panel.ts`). Once open it stays open while the page is loaded, through tuning away and back. With reduced motion, or without the script, it is open from the start. The words never mention Morse; the beeps are unchanged. The Arabic: «عينك ما بتفوّت إشي. ...» and «لما تكتبلي، حط **99.9** بعنوان الإيميل، وبعرف إنك لقيت هالمحطة.»
  3. **The Arabic goodbye is «كنت مع أحمد حمدان» then «إلى اللقاء»**, on the wall in dots and in the end panel; the end key stays مع السلامة. The English goodbye is unchanged.
  4. **The Story's words in Arabic:** HOME, NOW and NEXT are «الدار», «هلأ» and «الجاي» (`when` in the overlay, only where the English chapter has a word), drawn in the same LED dots as the years, made at build time (14 dots tall, `arabicDots` and `dotsPath`); years stay digits.
  5. **The long reads have Arabic pages**, reversing "the long reads stay English" (2026-12-07): `/ar/manual/` and `/ar/work/elancer/security/`, from Arabic overlays in `src/content/ar/reads/` (the `readsAr` collection) merged over the English read by `src/lib/reads.ts`, which fails the build when an overlay is missing or its facts differ in number. The LCD shows the station's Arabic name in dots, the back link and the footer speak Arabic, each read names its other language, and both are in the sitemap and have cards. Arabic pages link to the Arabic reads, so the EN tag on those buttons is gone; it stays only on site files (the research PDF). Code names, file paths and technical terms stay English inside the Arabic.
  6. **The About line "Tune to Poetry & Writing to see some of it." is gone**, in both languages.
  7. **The player in Arabic** (Ahmed: "do the player"): previous and next read |◀ ▶| as on any player (they stood ▶| |◀, pointing at each other), the song's position runs left to right so the LEDs fill the way → moves (they filled right to left while → moved forward), and the English song names in the list keep their order (`<bdi>`: ".you got a lot to finish" and "Sky FM ... 104.6" were turned around). The phone's bar was already left to right.
  8. **Pictures on their way show unlit LEDs** ("add skeleton loader if needed"): on a slow connection a station's picture frames stood empty for seconds after tuning; now each shows the wall's cells unlit, breathing, until its picture loads (`pending` in `src/scripts/panel.ts`, `.pic[data-loading]` in `panel.css`). With reduced motion they stand still. Text needs none: it is HTML in the page.
- **Rationale:** a name must read before anything else on the dial; the secret turns the find into a reward the visitor can act on (and lets Ahmed tell who found it); a visitor in Arabic should not be dropped into English by a link.
- **Choices made without asking** (Ahmed can change them): the loading LEDs' look; the player's left-to-right controls in Arabic; the English line was removed from About as well as the Arabic; الدار, هلأ and الجاي; the seal's look; the Arabic of both reads (drafts until he approves them); FM, MHz, TUNED, AFC and DIAL FX stay English as decided on 2026-12-07.
- **Consequences:** 29 pages; `npm test` 81/81; client script about 31 KB gzip (31,149 bytes; budget 40 KB), so the manual now says "about 31 KB" (it said 28, the size when it was written).

## 2026-12-07: The language is a pair of keys on the radio, and switching keeps the moment

- **Context:** the footer's "English" link sat beside "How it works ↗" and read as a link to another site. Ahmed: "make english mode a icon ... like they are in the same page". Shown two mock-ups, he chose keys on the radio over an EN | ع switch in the footer, and the seamless switch.
- **Decision:**
  1. **Two language keys, EN and ع, before the preset keys 1–5** (`.lkeys` in `Radio.astro`), styled like them but narrower: the page's language pressed and lit (decorative, `aria-hidden`), the other a link to the same station in that language (`hreflang`, `lang`), which follows the dial. Its spoken name starts with the key's own letters, "EN, English" or "ع، العربية", so a visitor who says "EN" to their device finds it (WCAG 2.5.3, label in name). The two groups are centred together inside the handle; on phones the preset keys narrow to make room. A phone on its side hides the keys, so there the footer's hint line ends with the link instead (`.langalt`).
  2. **Switching keeps the moment** (`src/scripts/carry.ts`): the press leaves a note in sessionStorage; the page it opens (within 10 s, once) comes on already on and tuned, with no power-on and no tune-in, and plays the same song on from the same second, fading up in half a second, where the browser allows sound before a click (otherwise the first click or tap plays it on from there). A paused song stays paused at its place; DIAL FX keeps its setting. A reload or a later back/forward opens as usual.
  3. **The browser cross-fades the two pages** while the radio slides to its side (left in English, right in Arabic): 0.45 s. Not with reduced motion; browsers without cross-document view transitions just open the page. The opt-in, `@view-transition`, is inline in the head (`Base.astro`): Chromium reads it as the body begins, and from the stylesheet it was missed whenever the stylesheet was still loading (about one switch in two with no cache). The radio and the program are named (`global.css`) only while the transition runs (`:active-view-transition`): a name makes its element a stacking context, which put the program over the phone's docked LCD.
- **Rationale:** a key on the radio says the radio has two languages, as a band switch says it has two bands; the same song carrying on is what makes it feel like the same page.
- **Consequences:** `carry.ts` is a new client module. A new browser suite (`lang-e2e`) covers the keys, the carry, phones and reduced motion.

## 2026-12-07: The Arabic version: Kufi dots, a taller LCD, English labels, and a casual Palestinian voice

- **Context:** idea 10 ("make sure the letters are right from the first"). From samples Ahmed answered: Noto Kufi Arabic for the dots (Cairo stays the text font), the LCD grows taller for Arabic, and FM, MHz, TUNED, AFC stay English ("1 continue / 2 yes / 3 yes stay in english"). Shown the first build, he asked to "make the arabic more casual and palestinian" and to fix the ت in قصتي, whose two dots had run into one.
- **Decision:**
  1. **Every station has an Arabic page under `/ar/`** (`/ar/`, `/ar/work/elancer/`, `/ar/contact/`), right to left, built from the English station plus an Arabic overlay with its words only (`src/content/ar/stations/<band>/<slug>.md`, the `stationsAr` collection): pictures, links, frequencies and layout stay in the English file, and the build fails when an overlay lacks words the English page has or a list differs in length. The long reads stay English; their buttons carry a small EN and say so to screen readers. Each page names its other language (hreflang, `og:locale`), and the sitemap lists both. The footer ended with a link to the same station in the other language, which follows the dial (the same day it became a pair of keys on the radio: entry above).
  2. **Dots in Noto Kufi Arabic Bold**, set at build time (`src/build/arabic.ts`: Pango and HarfBuzz through sharp, eight pixels per LED, then averaged down) and carried in the page as packed dots (`src/lib/bits.ts`): the LCD's name row is 14 dots tall and 54 wide (`src/lib/lcd.ts`), the wall's words 21, 14 or 11 tall, the tallest that fits. Every word stands on one baseline. The nuqtas are taken out before averaging and set again as square blocks with a dark LED between two of them and between a nuqta and its letter, so ت, ق and ي show two dots and ث and ش three (tested in `src/build/arabic.test.ts`).
  3. **The LCD is 22px (radio units) taller on Arabic pages** for the 14-dot row; the radio scales to fit as before.
  4. **FM, MHz, TUNED, AFC and DIAL FX stay English**, and frequencies keep Western digits. Latin words inside Arabic text keep Barlow; Arabic letters fall to Cairo. A short prefix before a Latin word (بـ، و، الـ، لـ) is bound to it with a no-break space, so it never ends a line alone.
  5. **The voice is Ahmed's: casual Palestinian Arabic** (هلأ، هون، بدك، شو، اكبس، سكّر، بسّتي), not formal Arabic, in the panels, the interface and the dots: WORK is شغلي, CONTACT's station احكي معي, the end of the dial مع السلامة, the wall's greeting أهلين، أنا أحمد. Tech words stay as developers say them (فول ستاك، الديمو، ريبو خاص).
- **Rationale:** Arabic letters join and change shape, so a dot font cannot spell them letter by letter as the English 5×7 font does; shaping them at build time keeps the browser's work to lighting dots. A Kufi's square strokes survive 14 dots; Cairo's curves did not. The voice matches how he talks.
- **Choices made without asking** (Ahmed can change them): every Arabic word on the site (drafts until he approves them); the EN tag on buttons to English reads.
- **Consequences:** 26 pages and 26 cards; `npm test` 81 tests. `@fontsource/noto-kufi-arabic` and `@fontsource/cairo` are build dependencies only (Cairo's variable font is self-hosted for the text). Both string tables ship in the one client script (30.4 KB gzip, budget 40).

## 2026-12-07: The hidden station at 99.9, the two reads approved, and the manual in the footer

- **Context:** shown the drafts and the rolling pictures, Ahmed answered "implement 1 to 4": approve both reads, settle the test count, give the manual a visible link, and build the hidden frequency with the example line.
- **Decision:**
  1. **Both reads are approved** (`placeholder: false`) and keep speaking as "I", like STACK.
  2. **Elancer has 69 feature test files, not 70.** The 70th on Ahmed's machine (`DemoMarketplaceSeederTest.php`) is git-ignored, so the public repository has 69: STACK was right, and the case study now says 69 too.
  3. **"How it works ↗"** ends the footer's hint line (after "← → next station") and opens the manual in a new tab. The hint's words still change with the input at hand; the link stays.
  4. **The hidden station, 99.9 MHz** (`security/morse.md`, `hidden: true`): SECURITY · MORSE, at the far end of SECURITY's line, between RESEARCH (98.0) and COVERS (102.0). It has no mark and no name on the dial; seek, the band keys and a tap on the track pass it by; turning the knob, dragging along the dial, the wheel and the arrow keys on the knob find it, and AFC pulls onto it like any station. Its page is real (`/security/morse/`) but left out of the sitemap and asks not to be indexed. It sends "YOU FOUND ME" in Morse (a unit of 90 ms, about 13 words a minute; the line takes 10.2 s, then a 2 s pause) and three things keep step from the lock (`src/lib/morse.ts`):
     - **the wall** (`morse` scene): a small lamp at the far end blinks it, and a tape runs out of the lamp to the left like a ticker, recording each mark, each letter in LED dots under its marks once it has come through. The lamp is at most 11 × 11 LEDs so its blinking never flashes a large part of the screen (WCAG 2.3.1).
     - **the panel** (`signal` layout): the line in LED cells with each letter's dots and dashes under it; a letter lights once its last mark has ended, the marks light as they are keyed, the one sounding at full strength. Screen readers hear "You found me." as the heading's words.
     - **the speaker**: a 640 Hz tone, scheduled on the audio clock a quarter of a second ahead, so it stops by itself when the frames do (a hidden tab); the music drops to 18% under it. Only while the radio's sound is on (the music playing or DIAL FX): a pause stays a pause.
     - With reduced motion the panel's line stands lit and the wall holds one still frame (the beeps still sound). Without the script the page shows the whole line.
- **Rationale:** something for the curious to find by hand, in the radio's own language, with a line that rewards them. Turning the knob is the only way in, so the find is earned, and the panel's words and the screen-reader text keep it readable for everyone who gets there.
- **Choices made without asking** (Ahmed can change them): the key MORSE, the kicker NOT ON THE DIAL, the title "Off the dial", the lede, the tone and its speed, the ticker on the wall, and the line itself until he writes his own (24 characters at most).
- **Consequences:** 68 unit tests; 15 pages and 14 cards; the client script is 27.8 KB gzip (26.1 before). A band must keep a station printed on the dial, and the home station can never be hidden (the build checks both).

## 2026-12-07: Long reads beside the radio, ELANCER's and JAWLA's pictures roll, and the shape of the next three

- **Context:** after the link previews (entry below), Ahmed answered four questions with screenshots in front of him: the Arabic font, whether the LCD and the wall speak Arabic, what the hidden frequency plays, and where the long reads live. Mid-way he asked for ELANCER's and JAWLA's wall pictures to move: "make the pic go down and then restart or something like that".
- **Decision:**
  1. **Long reads are their own pages, opened in a new tab** (his choice, over a longer panel), so the radio keeps playing in the first tab. They are a new content collection (`src/content/reads/`, the entry id is the URL) served by `src/pages/[...slug].astro` with `ReadLayout.astro`: laid out like a page of the radio's manual, the LCD tuned to the station the read belongs to, sections numbered in seven-segment digits over ghost cells, LED dots for bullets, no script and no canvas. Each gets its own card and a place in the sitemap. A panel button may now link to a page of the site (`href: /work/elancer/security/`), which opens a new tab like a link out.
  2. **The Elancer security case study** (`/work/elancer/security/`, a draft with `placeholder: true`): six attacks (faking a payment, taking over an account, abusing admin access, tokens and AI agents that reach too far, files that attack the browser, leaks around the edges), what stops each one, and links to the code and tests in Elancer's public repository, every one checked against commit `93d6f41`. The account-takeover section tells the bug fixed on 2026-11-25 (`c6027b4`): the settings page changed the email address at once, and a password reset left other browsers signed in. ELANCER's third button, "Case study", opens it ("Security case study" wrapped to a second row at 1536×730).
  3. **The manual, "How this radio works"** (`/manual/`, a draft with `placeholder: true`): tuning as navigation, the tuning model with its numbers, the LED wall, the sound, the frame loop, accessibility, privacy. Linked from the console note for now.
  4. **ELANCER's and JAWLA's wall pictures roll** (`roll: true` in their frontmatter): the picture slides down into place with the reveal's amber line at its leading edge (1.1 s), holds (4 s), slides on down out of the wall (1.1 s), the wall stays dark for 0.5 s, and it comes round again. With reduced motion it stands still. Timing in `src/lib/roll.ts`, unit tested.
  5. **Arabic (10):** the text font is **Cairo** (the font of Elancer), self-hosted; the LCD and the LED wall **speak Arabic in dots**, about 21 dots tall, each word shaped at build time (Pango/HarfBuzz through sharp) and stored as dots, so the browser never joins Arabic letters in dots. Frequencies keep Western digits. Samples compared Cairo, IBM Plex Sans Arabic, Noto Kufi Arabic and Tajawal; at 14 dots Arabic is too small, at 21 it reads.
  6. **The hidden frequency (8):** a Morse message. The wall blinks it, the speaker beeps it, the panel decodes it letter by letter into a line Ahmed writes. Proposed at 99.9 MHz, unprinted on the dial, found by turning the knob or with the arrow keys; seek skips it.
- **Rationale:** a recruiter who reads the case study keeps the music in the other tab; the case study joins his two halves (security and full-stack) with claims anyone can check in the code. A moving picture fits a wall where every other station moves.
- **Choices made without asking** (Ahmed can change them): the words of both drafts; the case study's title "Elancer, from the attacker's side"; the manual's URL `/manual/`; the roll's timing; the LCD of a read without a station showing only ghost digits.
- **Consequences:** `npm test` has 58 tests; 14 pages build, with 13 cards. The deploy gate now refuses placeholders anywhere under `src/content/`, reads included, so the two drafts block a deploy until Ahmed approves them (or `allow_placeholders` is ticked). STACK says 69 feature test files and the case study said 70 (corrected the same day: 69, see the entry above).

## 2026-12-07: Link previews for every station, search data, and a note in the developer tools

- **Context:** Ahmed asked for ideas to improve the site. From the list he chose: link previews (1), a sitemap, robots.txt and structured data (3), a note for the browser's developer tools (4), a security case study of Elancer (5), a hidden frequency (8), a page on how the radio works (9) and the Arabic version (10, "make sure the letters are right from the first"). Not now: a CV download (2), more SECURITY content (6), a poem read in his voice (7), a custom domain (11). He asked to start with the easy ones (1, 3, 4) and to record progress.
- **Decision:**
  1. **Link previews.** Every station page names its own card as `og:image` (1200 × 630 PNG, about 23 KB, at `/og/<id>.png`, such as `/og/work-elancer.png`), with its type, size and a text alternative, and `twitter:card` is `summary_large_image`; every page also gives `og:site_name` and `og:locale`. The card is the radio's LCD tuned to the station (seven-segment frequency over its ghost cells, the key in dot-matrix cells, TUNED, AFC and the meter), then "Ahmed Hamdan", his role and the page's address, over the LED wall's dots. Cards are made at build time (`src/og/card.ts`, `src/pages/og/[name].png.ts`) with sharp, so a new or renamed station gets its card with no extra step.
  2. **Search.** `/sitemap.xml` lists the station pages in dial order; `/robots.txt` allows everything and names the sitemap. The home page carries schema.org data (a JSON data block, never run): the site, and Ahmed as a Person (name, address, description, job title "Full-stack developer", ABOUT's portrait, ABOUT's focus as what he knows about, and his GitHub and LinkedIn from CONTACT). The email address is not in it (it is published on CONTACT only). The 404 page asks not to be indexed and has no canonical link or card.
  3. **The back of the radio.** Opening the developer tools shows one note per page: a badge with the station's frequency, "You found the back of the radio.", what the site is built with, the repository's address, and "Hiring? Tune to 106.0" with CONTACT's address (both taken from the station list).
- **Rationale:** Ahmed shares the site on LinkedIn, where a link without an image is easy to scroll past; each station's card says where the link goes. The sitemap and the Person data help a search for his name find the site. The note costs a few hundred bytes and rewards the technical visitors who open the tools.
- **Choices made without asking** (Ahmed can change them): the card's layout and words; the digits and dots drawn as shapes, not with the DSEG and RadioDot fonts (sharp's text renderer reads TTF, not the site's WOFF2 files, and separate text layers would not line the lit cells up over the ghost ones); Barlow Semi Condensed for the words, made into TTF at build time from the self-hosted WOFF files; PNG with a 64-colour palette; "Full-stack developer" as the job title; the note's words.
- **Consequences:**
  - `sharp` is a declared build dependency (Astro already installed it for images); nothing new reaches the browser. Its text renderer (Pango) shapes Arabic correctly, which an Arabic card will need. In a Pango font name the family must end with a comma ("Barlow Semi Condensed, Bold"), or "Semi Condensed" is read as a width.
  - The CSP suite outside the repository now allows `application/ld+json` data blocks as it allows `application/json`.
  - The client script is 25.8 KB gzip (was 25.4).

## 2026-12-05: WORK on two lines of the dial, three stations then two

- **Context:** Ahmed found WORK's five names on one line of the dial too many ("5 is a lot") and asked for more space between them, three then two; then to commit, push and deploy.
- **Decision:** WORK's band (92–96 MHz) is printed on two lines of 2 MHz each, like a radio's bandspread: ELANCER 92.2, STACK 93.0 and JAWLA 93.8 on the first line (10%, 50% and 90% along it), CAPRI 94.6 and JARVIS 95.4 on the second (30% and 70%). The dial is still 88 to 108 MHz with five bands (keys 1–5); the band key WORK stands between its two lines. Every other station keeps its frequency and its place, ABOUT at 89.0 included. On the scale the ticks and the needle's solid part light up on the line under the needle; the band key, the preset key, the names and the marks light up for the whole band. A tap on a line tunes to the nearest station on that line. URLs do not change.
- **Rationale:** the names stand twice as far apart (40% of a line instead of 20%), so no letter spacing has to give way on phones; the tighter letters below 390px (2026-12-04) are undone. Each line keeps the mock's 38.4px, so the dial is one line taller (242.4px, was 204) and the case 760.4px (was 722). Six lines in the old 204px were tried first: they looked fine, but the names on neighbouring lines came 23.8px apart on a 768px tablet, under the 24px WCAG 2.5.8 asks of small targets (axe failed every tablet page), and less on short laptop windows and 320px phones.
- **Choices made without asking** (Ahmed can change them): the new frequencies (ELANCER stays where it stood on the dial), the taller dial, the ticks lit on the needle's line rather than on both of WORK's lines.
- **Consequences:**
  - On WORK's lines the needle moves twice as fast for the same turn (2 MHz per line), so one turn of the knob crosses a line; the tuning numbers (AFC, lock, spacing) are in MHz and do not change.
  - The radio scales to fit a window's height, so on a window shorter than about 990px it is about 4% smaller than before (0.732 of full size at 1536×730, was 0.762); on a phone the head unit is 33px taller (the dial 346×206 at 390px). Tablets (fit to half the width) keep their size. On a phone held sideways the head unit's column is now as wide as the height above the player bar allows (290px on an 844×390 phone, was 344px), so the taller dial still fits; the plate's subtitle closes up its letters there (0.06em, 0 at 380px tall or less) to stay 8px clear of the seek buttons.
  - The names on WORK's lines stand 26px or more apart on a laptop (were 12px) and 15px at 320px (were 3px); neighbouring lines are 26px or more apart at every size checked, 1536×730 to 320×640. With a visitor's wider text spacing (WCAG 1.4.12) nothing on the dial overlaps at 320px (before, WORK's names overlapped below 360px).
  - `npm test` has 54 tests.

## 2026-12-05: Lighter while tuning, with no change to the look

- **Context:** Ahmed found the site laggy on his laptop and asked whether his own power-saving setup or the site was to blame. Measured in Chrome with its GPU on his laptop: on his power plan (the processor capped at 15%, about 650 MHz, no turbo) tuning by keys ran at 12–27 fps with key presses answered after up to 1.3 s; on Windows' Balanced plan the same build tuned at a steady 60 fps. Resting on a station ran at 60 fps on both. So his setup is most of it, but the site also did work it did not need to.
- **Decision:** three changes to what the browser does while the dial moves, none of them visible:
  1. **The pixel resolve decodes each picture once.** It drew the full picture at each of its six steps, which decoded it again each time on the main thread (54 decodes and 1.2 s in one 6 s glide). Now one copy at the finest step's size is decoded, off the main thread from the cached file where the browser can (`createImageBitmap`), and every step scales that copy. The picture stays hidden until the first blocks are drawn.
  2. **What changes while tuning has its own layer.** The knobs' grips, the antenna and the LCD get their own layers, and the needle its own SVG over the scale. They changed on every frame and made the browser draw the radio's case again with them (71 times in 6.5 s), and the whole dial scale under the needle.
  3. **The stripes are drawn once.** Their lines and the grain are SVG images (CSS backgrounds built at build time), not inline SVG, whose blurs and noise were thrown away at every layout of the radio. Their dimming (brightness 0.42, saturate 0.8) is baked into their colours instead of a filter on the group, which drew the group again off screen on every frame.
- **Rationale:** each change removes work the trace showed, and keeps the picture. On his power plan, tuning by keys now runs at 44–46 fps (was 12–27), with 1–5 long frames instead of 35–38, and the slowest key press is answered in 144–160 ms (was 304–664 ms). The rendering is unchanged within a few colour levels (the stripes against the old build), except that the LCD's and the dial's letters are smoothed in grey on their own layers rather than with ClearType's colour fringes.
- **Not changed (they would change the look; Ahmed's call):** the panel's 2px backdrop blur over the wall and the wall's dot mask. Without them tuning on his power plan would gain a few more frames per second.
- **Consequences:** the client script is 25.3 KB gzip. Chrome started by the agent's test tools has no GPU (software rendering), so the suites' timings are not the speed a visitor sees; performance is measured in a Chrome started normally (through Explorer) on his laptop.

## 2026-12-04: CAPRI and JARVIS join WORK, each with its own scene on the LED wall

- **Context:** Ahmed asked to add Project Capricorn (Capri, his Discord assistant) with two pictures, to say where the character comes from, and to add Jarvis, his second brain in Obsidian, with a screenshot of its graph; he asked which band they belong in. He accepted two WORK stations and the drafted words, asked for the private repositories to be named as such, chose to show the Discord reply as it is (his Discord name and the show's still included), and asked for the graph to be cropped to the graph. When the first trial put a still picture on the wall he asked for "animations, not screens painted".
- **Decision:**
  1. **Two WORK stations,** CAPRI (94.8) and JARVIS (95.6), both case studies. The band is re-spaced to make room, at the minimum spacing: ELANCER 92.4, STACK 93.2 (beside the project it describes), JAWLA 94.0, CAPRI 94.8, JARVIS 95.6. URLs do not change.
  2. **CAPRI:** the Project Capricorn poster (the frame shows its top: the title and her face), the Discord reply under it; the facts say the code is in a private repository. Her origin is said plainly: Capri comes from *Cyberpunk: Edgerunners 2*, a digital construct from Arasaka's Project Capricorn, which gives the project its name; the bot's voice is Ahmed's own adaptation and quotes nothing from the show.
  3. **JARVIS:** the vault's graph view, cropped to the graph on its own background (no file list, so no course or file names); the facts say the vault is a private repository.
  4. **Scenes, not pictures, on the wall** (`scene: capri`, `scene: jarvis`, like PHOTOS' camera): Capri's face, drawn in LEDs after the poster (ringed eyes under a mask with sharp wings, her head leaning, a toothy grin), gathers out of scattered dots, then chats beside it: her bubbles in the LED colour, a visitor's in amber; she looks up while she types, talks as her words appear, watches the visitor's bubble, follows the pointer, blinks and now and then glitches. Jarvis's graph grows: notes fly in from the radio's side and settle round hubs as starbursts, as in Obsidian; new links shine, then dim; an amber recall runs along the links every 2.4 s.
- **Rationale:** both are things Ahmed built, so they belong in WORK, and the dial keeps its five bands. Each scene shows what the project does (a character who talks; notes that link up) where a picture at 175 × 20 dots only blurred.
- **Choices made without asking** (Ahmed can change them): the new frequencies and STACK's move, the scenes' drawing and timings, "691 tests" (the latest full run in Capricorn's `docs/compatibility.md`, newer than the README's 676), "nearly 800 pages" (795 pages in the vault's `wiki` folder on 2026-12-04).
- **Consequences:**
  - The WORK row no longer stands in the dial's even columns (five names at 0.8 MHz, the minimum, so the row is full). The names stay apart: 12px or more on a laptop, 9px on a 390px phone, and 3px at 320px, where the dial's letters are now tighter below 390px; ELANCER sits 8px after WORK on a 320px phone instead of the 20px the other bands keep. With a visitor's own wider letter spacing (WCAG 1.4.12) the WORK names touch at 360px and overlap below it.
  - The spacing guard rounds a gap to 0.01 MHz, so 93.2 − 92.4 = 0.7999… is not refused (`npm test` has 52 tests).
  - The Discord picture shows Ahmed's Discord name, his choice (2026-12-04); the site's text, alt text and metadata still never use it.
  - The client script is 24.4 KB gzip (budget 40).

## 2026-12-04: A smoother arrival after the hello; the song's whole name and time open its position

- **Context:** After the deploy Ahmed asked for the start to be "more smooth": once the face was gone, the page "just renders". He also asked for the song's text in the player to open the song's position, with more area to click.
- **Decision:**
  1. **The arrival:** the hello's smile fades out, then the panel's plate fades and rises in, its rows slide in (the gentle slide of every tuning, not the power-up's glitch) while the kicker and heading decode and the picture resolves, and the station's animation fades in on the wall. The panel waits for the end of the hello to show the station, so the arrival is seen instead of finished out of sight. The hello is 2.4 s (was 2.1) so the smile is seen before it fades.
  2. **The song's position:** the button over the song's name and time now lies above the LED text (it took the clicks before), and covers the bar's full height and half the gaps beside it, with a faint light under the pointer.
  3. **The tablet player** (700–959px): previous and next move to the list as on a phone, so the name and time have room; they no longer run under the buttons.
- **Found on the way:** the frame loop could run twice per frame (a frame asked for while the modules were made was orphaned by the first frame, called directly) until the page went idle, which on an animated page is never; it is now cancelled, so the loop runs once per display frame.
- **Choices made without asking** (Ahmed can change them): the fade and rise timings, the hover light, the tablet's hidden buttons and caption.
- **Consequences:** the first page's panel is announced and shown 0.3 s later than before; the hidden-tab check (no frames once hidden) holds every time now.

## 2026-12-04: The stripes behind the radio move on their own

- **Context:** The stripes' first motion (the whole picture drifting ±7px over 18 s, its light breathing) was too slight to notice; Ahmed asked for the lines to "move subtly" as "an animation in the background", then to commit, push and deploy.
- **Decision:** each stripe moves on its own: it sways from the top like a hanging tube, its glow ebbs and returns, each on its own period, and a soft light runs down each straight stripe now and then, like current through neon. Still with reduced motion.
- **Rationale:** stripes moving against each other read as alive where a drift of the whole picture did not, and the sway stays small enough (±5px and ±0.4°) that neighbouring lines never meet.
- **Choices made without asking** (Ahmed can change them): the sway's size and periods, the ebb (60–100%), the lights' tint, speed and spacing.
- **Consequences:** only transform and opacity animate, on one layer per stripe, so the blurred lines are drawn once; the stripes' box carries the dimming filter.

## 2026-12-03: The power sign on the LED wall and the hello; a failing arrow; the song's position; stripes behind the radio

- **Context:** After the deploy of the power button Ahmed asked for the power screen to be made "with the LED strip" and an animation when it is pressed, "like the end"; the end-of-dial arrow more noticeable, flickering "like it's going to fail any moment"; a slider that pops up to control the song; and lines like a reference image (neon stripes with texture) behind the radio. Trials from a scratch copy were shown at 1536×730; he approved all four, asked for the stripes darker (he chose B, 42%, of three filters), for them to move subtly and to be blurry, and asked to build, commit and push.
- **Decision:**
  1. **The power sign** (desktop and tablet): while the radio waits for its power button, the panel steps aside and the LED wall draws a breathing power sign and TURN ON where it stood; the whole area is the button, and "The music comes on with it. You can pause it any time." stays as text under it. Phones keep the plate with its lit button, and their strip shows the sign.
  2. **The hello:** the press flashes the sign and sends an amber ring across the wall, then the goodbye's eyes wake up where it stood, look left and right, blink and smile (2.1 s in all) while the radio powers on and tunes in; then the panel comes back. Not with reduced motion.
  3. **The end-of-dial arrow** is bigger (7 × 11), always lit with a slight glow, and flickers like a failing tube on a 4.6 s cycle; steady amber once tuned there; no flicker with reduced motion.
  4. **The song's position:** a press on the song's name and time opens a popover above the player with the song's title, its elapsed time, a row of 31 LEDs lit up to where it is, and its length; drag along the LEDs (or use the arrow, Page and Home/End keys) to move through the song.
  5. **Neon stripes behind the radio:** red, amber, green and cyan, blurred (he asked for them "blurry too") under a sharp grain, dimmed to 42% and drifting a few pixels over 18 s while their light breathes. They are the one exception to the single-accent rule.
- **Rationale:** the power sign keeps the radio's one idea (the wall speaks, not a dialog box), and the hello mirrors the goodbye, so the visit opens and closes with the same eyes.
- **Choices made without asking** (Ahmed can change them): the sign's size and breathing, the hello's timing (2.1 s), the flicker's pattern, the drift's size and speed, the blur's strength (4 units), 31 LEDs and the keys' steps on the position row.
- **Consequences:**
  - `npm test` has 51 tests. The client script is 23.1 KB gzip (budget 40).
  - axe reports no violations, the switched-off page included; the position button is an empty button laid over the song's name and time, so its name ("Song position") never clashes with the words it covers.

## 2026-12-02: The LCD's dot-matrix letters; the end of the dial without the panel; PHOTOS' camera; the equaliser; the power button; RESEARCH approved

- **Context:** After the deploy of the end of the dial Ahmed answered the open questions and asked for a round of changes. He sent screenshots of the LCD and the player: the T in ABOUT and PHOTOS, the Y in STORY, the N and R in ELANCER, the K in STACK, the R in RESEARCH, COVERS and REACH ME looked wrong, and the letters of every song should be right. At the end of the dial he wanted the box gone and the animation shown in its place (then, seeing the trial: "the eyes are too big"); on PHOTOS a camera animation instead of the photo; the music's strip "like a wave from down to up"; and the music to start with the site, first track. Trials were shown at 1536×730 from a scratch copy; he chose the dot matrix (B), approved the rest and chose the power button (b).
- **Decision:**
  1. **RESEARCH's words are approved:** `placeholder: true` is gone, so no station is a placeholder and a deploy needs no override. REACH ME and SEE YOU are confirmed. The old station URLs stay 404, with no redirects ("remove old links"). JAWLA's code is private: no source link, no stack listed. WORK's wall animation stays as it is. The music's credit line and the code licence are Ahmed's to decide. The unused `poem` layout (`PanelPoem`) is deleted.
  2. **The LCD's letters are a 5×7 dot matrix,** RadioDot, in place of DSEG14: the station key, the docked LCD, the player's marquee, STORY's years and the 404. Its glyphs are the LED wall's (`src/scripts/ledfont.ts`), built into a 1.2 KB woff2 by `tools/make-radiodot.py`, in the same cells as before (ghost `~` lights all 35 dots, `!` is a blank cell, `.` a point between cells). B and D are drawn as themselves, so the B-as-8 workaround is gone. The marquee now keeps ' ( ) + , & ? / and shows [ ] as ( ), so titles read in full ("LET'S", "(SLOWED + REVERB)"). The frequency stays seven-segment (DSEG7). DSEG14 is removed.
  3. **The end of the dial without the panel** (desktop and tablet): the panel steps aside (no plate, no shadow; its words stay for screen readers) and the stage runs down to the footer. The eyes stop growing at 16 rows (about their old size); the words take the largest size that fits `W − 24` cells, broken into lines (at 1536×730: two lines and three lines at 2×). Phones keep the end panel: their wall is a strip above it.
  4. **PHOTOS' camera:** the wall shows a camera on the radio's side whose lens focuses, whose button goes down and whose flash fires every 3.2 s; each shot slides a photo out (a portrait, a mountain with the sun, or two friends), which drifts away across the wall behind the earlier ones. A new frontmatter field, `scene: camera`, replaces PHOTOS' billboard (and its `wall: SNAPSHOTS`). Reduced motion: a still frame with five photos out.
  5. **The music's strip is an equaliser:** bars two LEDs wide with gaps, mirrored about the middle (bass in the centre, treble to both edges), each rising from the floor to its own band's recent peak, so the whole strip moves.
  6. **The power button:** the first page of a visit opens with the radio switched off, and the panel shows "RADIO OFF / Turn on the radio / The music comes on with it. You can pause it any time." and a TURN ON button. Its press, by mouse, finger, or Enter or Space on it, plays the full power-up and starts the first song. A click or tap anywhere else does the same (on the radio itself it skips to the station); any other key turns the radio on without the music. Nothing comes on by itself while it waits (the 3 s failsafe applies only to the short power-on). Reduced motion: it waits too, then comes on at once. Later pages of the visit are as before.
- **Rationale:**
  - DSEG14's diagonal and centre segments are stubs at 15–17px, so letters broke; the wall's own 5×7 shapes read at that size, and radios show station names in dot matrix.
  - Browsers refuse sound before a click or tap on a first visit, and no site can change that. A power button makes every visitor's first press that click, so the music starts with the radio for everyone, as Ahmed asked.
  - A keyboard press on the power button counts, unlike other keys: the button says the music comes on, so pressing it is a choice to hear it.
- **Choices made without asking** (Ahmed can change them): the button's words and size; the camera's look and timing (one shot every 3.2 s, the three kinds of photo); the equaliser's numbers; the eyes' 16-row limit and the words' margins; keys other than the button turning the radio on silently; the marquee's extra characters.
- **Consequences:**
  - The panel's words wait behind one press on the first page of a visit. Without JavaScript nothing changes: no button, everything on.
  - While the radio waits, "Turn on the radio" is the page's h1 (the station's heading is out of view until the first lock). The frequency's ghost cells (188.8) are now drawn by CSS (`data-ghost`), not text: in the off state they are the only digits on screen, and axe measured them as text. axe reports no violations in the off state, desktop and phone.
  - Fixed on the way: the end-of-dial flag on `<html>` is `data-at-end`, not `data-end`, which the dial's arrow already carries.
  - `npm test` has 51 tests. The client script is 21.8 KB gzip (budget 40).
  - The browser suites outside the repository start each page as a later page of the visit (`radio-on`), so they skip the button; a new run, `power-e2e.cjs`, covers it.

## 2026-12-02: The end of the dial; CONTACT's conversation; three even columns; RESEARCH with the review and the graduation project; linked words on Poetry & Writing; the playlist's order

- **Context:** After the 2026-12-01 deploy Ahmed asked for: Sky FM last and He's My Man out of the playlist; RESEARCH to show his graduation project and the SQLi/XSS study, marked finished, with a link to the study (he sent its PDF); Poetry & Writing's buttons turned into clickable words in another colour; the dial's stations, which "look far from each other", fixed; a small arrow at the end of the dial where the goodbye plays (he had dialled to the end and seen nothing); a better animation than CONTACT's Morse, and another word than HELLO. Asked, he chose three even columns for the dial, said the graduation project is in progress (and Story should match), and confirmed that "ok number 1" approved the words of STACK, ELANCER and JAWLA. After seeing the screenshots he said they look right, that "cybersecurity graduate" stays in the tagline, and that his two co-authors are fine with the review's PDF going online, and asked to commit, push and deploy.
- **Decision:**
  1. **Playlist:** "lock in", then Magic, drifting, I'm Not Human At All, u weren't here, MEANINGFUL LOVE, palace, SPILL YOUR TIME, Without you, and 104.6 Sky FM last. He's My Man is out of the list and of the repository (its `.gitignore` exception removed; the file kept outside git in `private/removed/`). Nine songs and "lock in".
  2. **The dial in three even columns,** 1 MHz apart, the single stations in the middle column: ABOUT 89.0, PHOTOS 90.0, STORY 91.0; ELANCER 93.0, JAWLA 94.0, STACK 95.0; RESEARCH 98.0; COVERS 102.0; REACH ME 106.0.
  3. **The end of the dial** (`END`, 108.0 MHz, `src/lib/dial.ts`):
     - A small arrow (a 5×7 triangle) just past the end of the last row, level with the station marks, pointing on; coloured like a station mark (`--mark-off`, `--lit` on the active row, amber when tuned there).
     - It tunes like a station: AFC pulls the dial onto it from within 0.35 MHz, it locks within 0.06 MHz, a press on it (or on the last row near it) tunes there, and the knob's End key goes there (Home stays the first station). The last station must stay 0.8 MHz or more from it; the build checks.
     - There: TUNED lit and a full meter; SEE YOU in the key cells (DSEG14 draws GOODBYE's D and B badly); the stage head "END OF THE DIAL · 108.0 MHz"; the panel, on the idle plate without static: "END OF THE DIAL / Thanks for tuning in / Hope to see you again."; the music clean, and the lock click with DIAL FX. Screen readers hear "End of the dial. Thanks for tuning in. Hope to see you again." (the knob says "108.0 MHz, End of the dial"). The address bar keeps the last station's page.
  4. **The goodbye moves to the end of the dial.** It plays each time the dial reaches the end (no longer on the lock at Contact, no longer once a visit; `sessionStorage` `radio-goodbye` is gone), and again after 1.5 s of dark while the dial stays there. Reduced motion: the eyes still, then each half of the words, then the last words stay; a timer wakes the wall for each still frame and the loop sleeps in between (before, it slept on the eyes for good).
  5. **CONTACT's band is a conversation,** in place of the Morse "HELLO" and its pings. Speech bubbles take turns, from the radio's side in the LED colour and from the far side in amber, in a column centred on the wall (at most 112 cells wide). Each types for 1.4 s (three 3×3 dots in a wave, each rising a row at its brightest), opens to its own width over 0.3 s and fills with LED "words" (runs of 2–7 cells on two lines) over 0.3 s. Every 3 s the thread scrolls up 9 rows (0.35 s) for the next message. A bubble is 7 rows tall: a one-cell outline with rounded corners (the speaker's bottom corner square), a faint fill and a two-cell tail. On a short or narrow stage (under 12 rows of room or 80 columns: phones) the bubbles are 5 rows with one-cell dots and one line. No real text. Both colours are drawn crisp, so nothing trails as the thread scrolls. Reduced motion: a still thread of four messages.
  6. **HELLO becomes REACH ME** on the dial and the LCD.
  7. **RESEARCH** (title "Research") uses a new `projects` layout: pieces of work side by side (one column in a narrow panel), each with its status by a dot (lit: finished; hollow: in progress, as STORY's NEXT), a title, the formal title in italics, a few words, a meta row and a link on the same line where it fits.
     - The review, finished: "AI-assisted SQLi and XSS detection" (AI-Assisted and Hybrid Detection of SQL Injection and Cross-Site Scripting in Web Applications: A Structured Systematic Thematic Review), a systematic review by three authors. "Read the study (PDF)" opens `public/papers/ai-assisted-sqli-xss-detection.pdf` in a new tab: Ahmed's file as sent, 950 KB; its metadata holds no names or paths, and its text names its three authors and nothing else personal.
     - The graduation project, in progress: what it is and how it works (rule-based tests and a machine-learning risk score fused into one decision on each update of a continual-learning intrusion detector, with a small language model writing a SOC-style report), from his project folder. No results are claimed; its repository is private, so there is no link; nobody is named.
     - RESEARCH stays `placeholder: true` until Ahmed approves these words.
  8. **STORY, 2021:** "With my team I wrote a systematic review of AI-assisted SQL injection and XSS detection. Our graduation project is in progress: “… with LLM-Generated SOC Reports”." This replaces 2026-12-01's "I've graduated, and our graduation project is finished", which his project folder contradicts.
  9. **Poetry & Writing:** no buttons. "Buy me a coffee" and "hire me" are links inside the lede, in the LED colour, semibold and underlined. Both tune to Contact until he has a coffee page. Any lede can now link words: `[words](station id)` tunes the radio; any other target opens a new tab, marked with the arrow. The build checks that a station link exists.
  10. **STACK, ELANCER and JAWLA** are approved (no longer placeholders), JAWLA's status "Live" with them.
- **Rationale:**
  - Three columns 1 MHz apart bring the stations closer (about 76 px apart on the scale instead of 103) and line them up, so the dial reads as one tidy grid.
  - The goodbye belongs past the last station, where a visitor who turns the dial all the way ends up; on Contact it hid behind a lock that people who open /contact/ never make.
  - A conversation says "reach me" in pictures. The Morse was abstract.
- **Choices made without asking** (Ahmed can change them): REACH ME, SEE YOU on the LCD, the end panel's words (from the goodbye), the conversation's colours and timing, the goodbye playing again after a pause, the RESEARCH words and the layout's look, "Three authors" and "Four students" instead of names.
- **Consequences:**
  - RESEARCH is the one placeholder left.
  - `npm test` has 50 tests. The client script is 20.0 KB gzip (budget 40).
  - The browser suites outside the repository were updated for the new frequencies, REACH ME and the end of the dial, with a new end-of-dial run.

## 2026-12-01: Links open a new tab; the music's bars back; STACK, Poetry & Writing and Contact as one station each; the goodbye; three more songs

- **Context:** After seeing the WORK band live, Ahmed asked for a round of changes. They were talked through first (`docs/PLAN.md`, progress log, 2026-12-01), then he approved each point and asked to build, commit, push and deploy them for review. He sent his 13 poem cover designs and three more songs.
- **Decision:**
  1. **Links out open a new tab** (Try the demo, Source, Play a round, SEE THE WORK, STACK's code links, GitHub and LinkedIn on Contact), so the radio and the music keep playing. Each carries a small arrow and the hidden words "(opens in a new tab)". The email link opens the mail app as before.
  2. **The music's bars on the wall** are solid again, as before 2026-11-27: one bar per column, `round(bin / 255 × rows)` tall, up to 6 rows (`min(6, max(2, floor(stage rows / 4)))`).
     - The room comes from the player, never from the panel. On the desktop the player is 52px tall (was 76): play button 44px, marquee 16px, time 13px.
     - The program's rows are `clamp(144px, 100dvh − 516px, 300px) | 1fr | ≥ 80px` (was `− 540px` and 104px). On Ahmed's 1536×730 window the stage grows from 190px to 214px and the panel keeps 436px.
     - The stage head hides on desktop windows under 756px tall (was 780).
  3. **STORY:** HOME has no photo (the cat stays in PHOTOS). 2021 ends with his graduation: the graduation project is finished, with its full title. The war chapter has Ahmed's own words: "When the war began in October 2023, the streets I grew up in started to disappear. I lost more than I'll write here. I kept studying through all of it. On the worst days, that was the only thing that still looked like a future."
  4. **PHOTOS:** the black-party photo is out; six photos in rows of three (two in a panel under 600px).
  5. **STACK 95.4 replaces LARAVEL and REACT.** Their skill lists said little. Each STACK row is something Ahmed built into Elancer: what it does, the tools behind it, and a link to that code on GitHub. Every row was checked against the Elancer repository on 2026-12-01. The Laravel and React logos stand side by side, in the panel and on the wall. STACK stays `placeholder: true` until Ahmed approves the words. JAWLA moves from 93.6 to 94.1 so the WORK row is evenly spaced (92.7, 94.1, 95.4).
  6. **SECURITY:** LAB NOTES is out; RESEARCH 98.6 is the band's one station.
  7. **POETRY becomes "Poetry & Writing":** one station, COVERS 102.1, served at `/poetry/`.
     - It shows Ahmed's 13 cover designs only, in his order; the poems themselves are not online.
     - The new `covers` layout shows each cover whole, never cropped, in rows of one height that fill the width. A press opens it large, with the poem's title as the caption.
     - The call to action: "Hire me" and "Buy me a coffee". Both tune to Contact until he has a coffee page.
     - Ahmed accepts the rights risk of the covers' artwork.
     - On the dial the band's name stands on two lines, POETRY over WRITING; screen readers hear "POETRY & WRITING".
  8. **CONTACT becomes one station,** HELLO 106.3, served at `/contact/`: email, GitHub and LinkedIn. The email address is published because Ahmed confirmed it for the contact page (2026-12-01). ABOUT's GET IN TOUCH tunes there.
  9. **The goodbye at the end of the dial.** When the dial locks on the last station (Contact) after a lock on another one, the first time in a visit (`sessionStorage` `radio-goodbye`), the wall plays:
     - a pair of LED eyes for 4.4 s: they open from a line, look left and right (and at the pointer if it moved lately), blink twice and smile;
     - then "THANKS FOR TUNING IN" and "HOPE TO SEE YOU AGAIN", each held 2.4 s where it fits, or scrolled at 30 cells a second on a narrow strip;
     - then the band's Morse.
     The same words end the Contact panel as real text: "Thanks for tuning in. Hope to see you again." With reduced motion the eyes and the words are still frames.
  10. **Three more songs** follow He's My Man: palace [no drums] (slowed + reverb) by ADTurnUp in mint, SPILL YOUR TIME (Best Part Extended) by KatzPascale in orchid, Without you [Instrumental] (Slowed) by Strawberry Guy in ice blue. Each is pushed in its own commit; Ahmed accepts the takedown risk, as for the first seven (`docs/CONTENT.md`, Music).
  11. **Schema:** a station's frontmatter `slug` sets its URL (a band with one station is served at the band's path); `facts` rows may carry an `href`; a new `covers` layout needs a gallery.
- **Rationale:**
  - A new tab keeps the music and the dial where the visitor left them.
  - STACK proves the skills with code a reader can open; the old lists only named them.
  - One page each for Poetry & Writing and Contact: there is one thing to show in each.
  - The goodbye ends the dial the way a radio would sign off, once a visit, so it never gets in the way.
- **Choices made without asking** (Ahmed can change them): the dial keys COVERS and HELLO, STACK's title "Laravel and React, in Elancer", the URLs `/poetry/` and `/contact/`, the songs' colours (mint `#5ff0a8`, orchid `#f070e0`, ice blue `#8fd8ff`).
- **Consequences:**
  - Nine stations, ten pages with the 404. The old station URLs (`/work/laravel/`, `/work/react/`, `/security/lab-notes/`, `/poetry/poem-i|ii|iii/`, `/contact/email|github|linkedin/`) now answer 404.
  - The client script is 18.6 KB gzip (budget 40).
  - The browser suites outside the repository were updated for the new stations; the wall run now expects the goodbye on the first lock at Contact.

## 2026-11-30: ABOUT home again; the full power-up; the WORK band with Elancer, Jawla and the logos

- **Context:** Ahmed asked to swap ABOUT and STORY back, said the site "starts with no animation", and asked for things to move in or glitch. He chose proposal 2 of three: the power-up, with a glitch at the lock. He sent screenshots of Elancer and of Jawla, his startup, and asked for Jawla in its own station beside Elancer. He asked for the demo links on the buttons and for the text to be drafted from his pictures. He sent the Laravel and React logos. Two of the pictures were dropped at his word: Jawla's editorial mockup, whose Arabic is garbled, and Elancer's empty projects page. On 2026-12-01 he did not like the logos on white and left the background to me.
- **Decision:**
  1. **ME band:** ABOUT 88.7 is home (`/`) again, PHOTOS 90.1, STORY 91.4 (`/me/story/`). This reverses 2026-11-28, point 4.
  2. **The full power-up** happens on the first page of a visit (`sessionStorage`, `radio-on`); later pages keep the short power-on.
     - It waits for the LCD fonts, up to 1.5 s, so the test is never drawn in fallback glyphs.
     - At 0.45 s comes a segment test: every LCD segment, lamp and meter bar lights for 0.22 s.
     - The dial's backlight warms up with one flicker, and the wall opens from a line across the stage (0.42 s).
     - The radio then tunes 1.2 MHz up to the station. At the lock, the panel's rows glitch in one by one: torn, offset slices, 70 ms apart. The kicker and the heading decode with the lede.
     - That makes two flashes in all, under three a second.
     - A click or a key in the first 3 s skips to the end. Reduced motion: none of it.
  3. **Panel motion:** on every later tune, the panel's rows slide in 60 ms apart. Until the first lock, the rows are hidden from the eye only, so screen readers have the heading and the words from the start.
  4. **Case layout:** the main image (16:8, cropped from the top) has the station's screenshots in a row under it. Each one opens large like a photo, with a caption. The actions come right after the lede. In a narrow panel the picture follows the heading.
  5. **ELANCER 92.7:** the home page, the Arabic freelancer search and the demo workspace; the wall shows its cover. "Try the demo" goes to https://elancer.onrender.com/login, because the demo accounts are offered there. "Source" goes to https://github.com/ahmedMhamdan/Elancer, which is public (Ahmed, 2026-12-01).
  6. **JAWLA 93.6**, a new station: the laptop-and-phone picture, the English home page and the Arabic phone view. The wall shows جولة from its paper cover, inverted on dark. "Play a round" goes to https://jawla-h6nk.onrender.com/. Ahmed is its founder (2026-12-01); the status (Live) is a draft. LARAVEL moves to 94.5 and REACT to 95.4.
  7. **Logos (2026-12-01):** a transparent PNG on the picture frame's dark ground, in each brand's own dark-background colours. Laravel has its red mark with the wordmark made light, as on Laravel's dark site; React keeps its cyan. The wall lights each logo in the LED colour, whole, by its outline.
  8. **New fields:**
     - `imageCaption`: the case image opens large.
     - `billboard`: the wall's own picture, when the panel's image would not read in LEDs.
     - `logo`: a transparent logo for the wall, shown whole and lit where it is drawn.
  9. **Privacy:** every picture is re-encoded without metadata. Ahmed's originals, including the two dropped ones, are kept in the git-ignored `private/incoming/work/`.
- **Rationale:**
  - A real radio's segment test and warm-up give the opening its motion without inventing a new effect.
  - The glitch belongs to the signal, and it plays once a visit, so it never slows anyone moving between stations.
  - On white, the logos were two bright boxes in a dark radio; on the frame's own ground they read as part of the panel.
- **Open:**
  - Elancer: its stack beyond Laravel and React, any security work worth naming.
  - Jawla: its status and stack, whether the source is public.
  - Ahmed's approval of the drafted words. Elancer and Jawla stay `placeholder: true` until then.
- **Consequences:**
  - The client script is 18.1 KB gzip (budget 40).
  - Every WORK station now has a picture on the wall, so the WORK band animation (bars and the scan cursor) shows only while the dial nears a WORK station, before the lock, and while a picture loads.
  - The browser suites outside the repository were updated: ABOUT at `/`, the new frequencies, the short power-on in tests, and the billboards stripped for the band animation tests.

## 2026-11-28: Volume in the speaker; the music tried at open; STORY first; Story and Photos built

- **Context:** Ahmed found the music too loud and asked for a dial to turn it down, for the music to start when the site opens and come up from low, for STORY first and ABOUT third, and for the Story and Photos stations (his seven photos and captions, the story drafted from his notes). He saw the small volume knob between the seek buttons as "in the wrong place: put it in the sound block".
- **Decision:**
  1. **The speaker is the volume:** its centre cap is the knob, turned by a drag anywhere on the speaker (around its centre), the wheel over it, or the keys when focused (`role="slider"`: arrows ±5, Page Up/Down ±10, Home, End). A ring of 31 LED dots around the grille, gap at the bottom, lights up to the level (the last one a little larger); while the music plays the lit dots rest a little dimmer and flash up on its peaks (not with reduced motion). VOLUME is printed under the speaker. While the volume moves, and 1.2 s after, the LCD's name cells read `VOLUME 40`. The small knob between the seek buttons is gone. Phones (no speaker on screen) get a row of 21 LED dots with the level at the top of the song list. **Default 40%**, remembered across visits (`localStorage`, `radio-volume`).
  2. **The music is tried at open** (this amends 2026-11-27, point 3): the page asks to play the first song as it opens; most browsers refuse sound before a gesture on a first visit, and then the first click or tap anywhere starts it, as before. Never from a key press alone; once paused, nothing starts by itself again in the session (`sessionStorage`, `radio-paused`), reloads included. The first start fades in from silence over 4 s (the ring fills up to the level with it, at once with reduced motion); a resume eases in over 0.5 s; a pause fades out over 0.2 s, its button turning at once. A hand on the volume during the fade-in ends it.
  3. **"You got a lot to finish. Let's lock in." plays first**, then the seven songs in their order.
  4. **ME band:** STORY 88.7 is home (`/`), PHOTOS 90.1, ABOUT 91.4 (`/me/about/`, titled "About · Ahmed Hamdan"). The home page's description is now the site description.
  5. **Story:** a `story` layout with `chapters` (a year or HOME, NOW, NEXT in four fourteen-segment cells, a label, a few lines, an optional photo) along a red signal line, dashed from NOW to NEXT, whose dot is hollow. Drafted from Ahmed's notes (Gaza, UCAS 2021, the war in October 2023, the Laravel course and Elancer, Jawla now, a remote role and a scholarship next); `placeholder: true` until he approves the words. Gaza is in its body only, never in a headline.
  6. **Photos:** his seven photos with his captions, a grid of four and three. Re-encoded without metadata (no EXIF, location, colour profile or XMP).
  7. **Photos open large:** a press on a photo (in Photos or Story) lifts it from its frame and zooms it to fill the screen, uncropping as it grows (420 ms), its caption and "1 of 7" fading in under it; ← →, a swipe or the buttons go through the station's photos; Esc, the close button or a press beside the photo shrinks it back into its frame (300 ms). A modal `<dialog>`, so the radio's keys rest while it is open and focus returns to the photo. Reduced motion: it opens and closes at once. Without the script the photos stay as they are.
- **Rationale:** Ahmed's requests; the speaker is the radio's sound block, so the volume belongs there, and a ring of LEDs shows the level in the radio's own language. Trying at open gives the music to the browsers that allow it (Ahmed's own, once he has played it often) without breaking the rule elsewhere; the fade keeps the first sound from startling anyone.
- **Answered 2026-11-29:** Ahmed approved the Story text as drafted, confirmed 2021 as the year he started at UCAS and the line about the war, and confirmed that the friends in photos 2, 4, 6 and 7 (and the people behind him in 1) are fine appearing publicly. STORY and PHOTOS are Ready.
- **Consequences:** the client script is 17.0 KB gzip (budget 40). The browser test suites outside the repository were updated for STORY at `/`, the speaker as the volume and 40%.

## 2026-11-27: The playlist built; the radio powers on; the music starts on the first click; LED fixes

- **Context:** Ahmed answered the playlist's open questions and asked for three more things: "when I open the site the music starts with the first track, and the radio isn't on the ABOUT, it's off and it turns on on the ABOUT"; fix the LEDs that "are not good" (the wall's scrolling words broke up into stray dots, the LCD read "A3OUT", "fix the rest too"); and the music's yellow bars on the wall were "much bigger than the red stuff".
- **Decision:**
  1. **Playlist (his answers):** a pause keeps the song's colour and changing the song changes it; "you got a lot to finish. let's lock in." stays, last in the list, in the radio's red; the list design as proposed. Built: previous, next and a list button beside the marquee (on phones only the list button; previous and next are in the list); the list opens above the player (a sheet above the phone's bar), a colour dot per song and a ring around the playing one; a tap plays a song and closes the list; when a song ends the next one plays, after the last the first. With a single song there are no list buttons.
  2. **The colours:** `--lit` and `--ground` are registered (`@property`) and set on `<html>` when a song is chosen, gliding over 1.2 s (at once with reduced motion); everything tinted by the LED colour derives from them in `global.css` (ghost cells, the wall's unlit dots, LCD glass, the panel's tint, unlit lamps, dial ticks and marks, the needle, the lit button's edge). The wall's lit dots and the static's specks follow through the state; `theme-color` follows the ground. Every LED colour passes 4.7:1 as text on the song list.
  3. **Music on the first click or tap anywhere** (this replaces "no autoplay, ever"): browsers allow sound only after such a gesture, so nothing loads or plays before it. It starts with the first song and turns DIAL FX on (unless the visitor set it). Never from a key press alone (it would talk over a screen reader); a press on the player is left to that button; once the visitor pauses, nothing starts by itself again in the session. Audio control (WCAG 1.4.2): pause and volume are always on screen.
  4. **Power on:** with the script and motion allowed, a page opens with the radio off (the LCD shows only its ghost cells, the dial is dark, the wall unlit), switches on after 0.45 s half a megahertz below the page's station, and tunes in to it with static over the panel; the panel's words are there all along and the URL does not change. The off state is CSS under `@media (scripting: enabled)`, so pages without the script are never off, and a 3 s failsafe turns everything on if the script fails. Reduced motion: no power-on.
  5. **LED fixes:** the wall's words use a 5×7 dot-matrix font (`src/scripts/ledfont.ts`): 1× on a phone's strip, 2× on a laptop's stage, 3× on a 300 px stage, smoothed with Scale2x/Scale3x, centred between the stage head and the music's bars, redrawn whole each frame (no trailing dots), scrolling one cell every second frame (15 cells/s). The fourteen-segment readouts (LCD station name, docked LCD, player marquee, 404) draw B with the font's 8 (DSEG14's B reads as a 3) and dim their ghost cells to 45%. The music's bars are thin (one LED wide, one apart), 2 to 4 rows tall by stage height, light nothing for quiet bins (no solid floor line) and sit below the words.
- **Rationale:** each answer is Ahmed's; the gesture rule is the browsers' own, and key-press starts are left out for screen-reader users. A bitmap font made for LEDs stays crisp where a scaled typeface cannot at 7 to 21 dots tall.
- **Consequences:** the client script is 14.1 KB gzip (budget 40). The browser test suites (outside the repository) wait for the power-on and open pages as if the visitor had paused; the wall uploads about 15 frames a second while the words scroll. The songs ship one commit and push each; until all are pushed, the published list is the songs pushed so far, then lock-in.

## 2026-11-27: A playlist of seven songs, each with its own colour (decided; built the same day, entry above)

- **Context:** Ahmed asked for the "What I listen to" player to become a list of songs from his music folder, and for the site to change colour with the song: dark blue for "104.6 Sky FM", the others chosen for him. He was told that these are other artists' songs, that the files would be public in the repository, that a takedown can disable the repository and the site, and that git keeps every committed file.
- **Decision:**
  1. **Seven songs, full length** (Ahmed's choice over short clips; he accepts the risk): Skychaser – 104.6 Sky FM (the "Skychaser" file, not the version with the film quote), Medasin – Magic, blut own – drifting, Sleep Party People – I'm Not Human At All, cult member – u weren't here i really miss you, SILO – MEANINGFUL LOVE, Luvcat – He's My Man. The files, sizes and credit lines are in `docs/CONTENT.md`, "Music".
  2. **A colour per song** while it plays: the LED colour (`--lit`: LCD and dial segments, needle, wall, kickers, the primary button) and a dark tint of it as the ground (page, wall's unlit dots, LCD glass). The radio's case stays black; amber stays for lock, AFC and focus. Ahmed approved the palette: dark blue `#3d7bff` on `#060d18` (104.6 Sky FM), violet, aqua, moon white, rose, lime and wine red (values in `docs/CONTENT.md`). Each LED colour passes 4.5:1 as text on its panel and behind the button's dark text.
  3. **One song per commit and push:** Ahmed's upload is slow, so each song goes up on its own.
- **Answered the same day** (entry above): keep the song's colour on pause; keep "you got a lot to finish. let's lock in."; the list design as proposed.
- **Consequences:** `AGENTS.md` now allows the songs Ahmed chose in `docs/CONTENT.md`; each file is allowed by name in `.gitignore` when it is added. About 48 MB of audio in the repository. Reduced motion: the colour changes without a fade.

## 2026-11-27: ABOUT's content, and the panel first on short desktop windows

- **Context:** The first content station. On Ahmed's laptop (a 1536×730 browser window, a 1920×1080 screen at 125%) the 300px LED stage left the panel 326px tall, and the radio stood in a 520px column with 88px of empty space each side. He asked for more room for the panel: a smaller LED strip and the radio at the left edge, without bigger text on the wall.
- **Decision (layout, desktop):**
  1. **The panel comes first:** the stage is `clamp(144px, 100dvh − 540px, 300px)`, so the panel keeps about 436px and the stage takes the rest, up to 300px from 840px tall. 1536×730: stage 190px, panel 436px (was 326px). 1440×790: 250px. 1366×657: 144px, panel 409px (was 253px). Windows 840px tall and up are unchanged.
  2. **The stage head hides under a 240px stage** (desktop windows under 780px tall), as on phones and short tablets: the wall's words would run into it, and the LCD and the kicker already name the station.
  3. **The radio's column fits the radio:** `452px × fit + 68px`, 34px each side, so a short window's radio stands near the left edge and the program gets the width it frees (1536×730: panel 920px → 1027px wide). At full size the column is 520px as before.
- **Decision (wall):** each ME station scrolls its own words, from a `wall` field in its frontmatter (ME band only; the build checks): ABOUT "HELLO, I'M AHMED", PHOTOS "SNAPSHOTS", STORY "MY STORY" (Ahmed's choice from proposals). The letters stay sized to the stage (14 rows on a 190px stage); Ahmed preferred room for the panel to bigger letters.
- **Decision (ABOUT):** Ahmed's portrait (crop B of his photo, 4:5, no metadata), the pitch line as before, a paragraph in his voice (cybersecurity studies; Jawla, his startup, now; Elancer, finished, before; the gym, boxing, reading and writing poetry; "Tune to the Poetry band to see some of it", since the poems will be pictures), facts (Focus: cybersecurity, application security, software engineering, Laravel, React; Languages; Off the clock: gym, boxing, reading and writing poetry). SEE THE WORK links out to his GitHub; GET IN TOUCH still tunes to EMAIL. ELANCER's status is now "Finished".
- **Decision (ABOUT layout):** the portrait is 30% of the panel, from 240px to 300px (as tall as the panel's content box on his laptop). The two buttons come right after the pitch line, before the paragraph and the facts, so they show without scrolling on every desktop window checked; with the paragraph after the facts they fell 68–203px below the panel's edge. In a panel under 600px wide (phones, tablets) the portrait is full width under the kicker and the heading (Ahmed: the 96px portrait was too small; this replaces that point of the 2026-11-21 phone layout), capped so it is never taller than the screen minus 80px (a phone held sideways: 248×310).
- **Consequences:** CSS, the `wall` field (`content.config.ts`, `stationInfo()`, `wall.ts`) and ABOUT's content. ABOUT is Ready (`placeholder` removed). The test scripts outside the repository were updated for the change (SEE THE WORK now links out) and two timing waits (the tablet run now waits for the URL, which follows a long sweep 4–6 s later in headless Edge, live included); the keyboard run probes the visible part of a focused element.

## 2026-11-27: Ahmed's answers to the critique, and Phase 5 accepted

- **Context:** The Impeccable critique (2026-11-26, below) left four concept points for Ahmed. One more was put to him: the small label above each panel heading (the kicker, such as "ME · ABOUT"), which Impeccable's craft rules discourage but both approved mocks use. Phase 5's acceptance was Ahmed trying the site on his own phone.
- **Decision:** Ahmed approved all four points as built and kept the kickers:
  1. The dial's labels scale with the radio, as in the approved mock, even where that puts them under 12px (about 10px at 1280×800, 8px at 1366×657). This is the one accepted exception to the 12px minimum; the stations are also named in the seek buttons, the LCD and the panel.
  2. The stage head and the footer hint stay as they are, over the wall.
  3. The 404 stays as built: its own "NO SIGNAL" page with a "Back to the dial" button.
  4. The home page's GET IN TOUCH jumps to CONTACT, as now.
  5. The kicker above each panel heading stays.
- **Acceptance:** Ahmed tried the site on his own phone and approved it. Phase 5 is done.
- **Consequences:** No code changes. The music's credit line and the code licence come from Ahmed later (Open Questions 6 and 7); nothing is added for them until he gives them. Next is Phase 6, content, station by station.

## 2026-11-26: Impeccable critique and fixes (Phase 5, task 5)

- **Context:** Plan Phase 5, task 5: an Impeccable critique against the reference mock, `docs/design/direction.md` and `PRODUCT.md`, from two independent assessments. A design review (screens at desktop, tablet and phone sizes, every band, between stations, the keyboard and the 404) rated the site 29 of 36 on its heuristics, "good": the strongest parts are the states (searching, locked, the idle plate), the phone translation of the radio and the accessibility work. The Impeccable detector found nothing in the source; in the browser it flagged only what `direction.md` already accepts (ghost segments, the LCD inside the case, the wide tracking of short uppercase labels) and false positives (the empty photo frame, the dial's SVG).
- **Decision (craft, fixed):**
  1. **The stage head's band and key are red again.** `readouts.ts` writes a new `<b>` on every lock, and the scoped rule did not reach it, so after the first lock they were grey. The rule is now global inside the stage head, as in the mock.
  2. **The footer hint wraps before the player does,** as in the mock: the hint is a flexible column of at least 14rem. At 1280×800 the player stays beside the hint, the footer is 104px instead of 132px and the panel grows from 368px to 396px; the home page's GET IN TOUCH, cut off by 33px before, now loses only its last 5px with the placeholder copy. Every other desktop size is pixel-identical to `main` (1456×910, 1440×900, 1024×768, 960×1024, 1920×1080, on three stations).
  3. **The 404's link is the panel's rubber button** (44px), not amber text: amber stays for lock, AFC and focus.
  4. **Spoken names:** the dial's station links lost a stray space before the frequency ("ABOUT, 88.7 MHz", was "ABOUT , 88.7 MHz"); seek buttons say "GitHub" and "LinkedIn" (were "Github", "Linkedin").
- **Left for Ahmed (concept, not craft):** the dial's labels fall under the 12px minimum when the radio scales to the window (about 10px at 1280×800, 8px at 1366×657), because the approved design scales the whole radio; the stage head and the footer are real text over lit dots; a 404 inside the radio instead of a bare page; whether the home page's GET IN TOUCH should glide across the whole dial or jump.
- **Consequences:** With the final ABOUT copy, check again that GET IN TOUCH shows without scrolling at 1280×800 (`docs/CONTENT.md`). On 1366×657 and 1024×768 the panel has to scroll to reach it.

## 2026-11-25: Content Security Policy (Phase 5, task 6; QR-06)

- **Context:** QR-06 asks for a policy in a `<meta http-equiv>` tag (GitHub Pages cannot set headers), adjusted only if Astro's output needs hashes.
- **Decision:** `default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'self'; form-action 'none'`, as the first tag after the charset in `Base.astro`, in production builds only (the dev server injects its own scripts). No hashes are needed: each page has one external module script, and its JSON page data is a data block the browser never runs. `'unsafe-inline'` for styles covers Astro's small inlined stylesheets (the 404 page) and the inline `style` the scripts set. `data:` images are the LED dot grid and its mask. `base-uri` and `form-action` are additions to the plan's list: they do not fall back to `default-src`, and the site has no forms.
- **Consequences:** A meta policy cannot set `frame-ancestors` (browsers ignore it there), so other sites could still frame the pages; GitHub Pages offers no header for it. Checked on all 15 built pages: no violation on load, while tuning, with the music and Web Audio, DIAL FX, the volume, wall ripples and the phone dock.

## 2026-11-25: Right-to-left check (Phase 5, task 4; QR-08)

- **Context:** Before an Arabic version, every layout and panel was rendered with `<html dir="rtl" lang="ar">`.
- **Found:** The page already mirrors: the radio moves to the right, the program to the left, panels, lists, facts and contact rows start on the right, and the tablet and desktop players follow the page direction. The radio, the segment readouts, the dock and the phone's player bar stay left to right on purpose (a physical dial). Outside the radio, the only physical CSS is the wall canvas's `left: 0` (on purpose: the dot grid starts at the top left either way).
- **Decisions:**
  - The short-window player (zoomed desktop, 2026-11-25) uses logical padding and follows the page direction, like the tablet's.
  - On the LED wall, what faces the radio mirrors with it, as the lock ripple already did: WORK's scan cursor runs towards the radio, SECURITY's firewall stands on the radio's side with the packets running into it, and CONTACT's pings spread from the radio's edge. Text (the name scroll) never mirrors.
- **Consequences:** English text in a right-to-left page puts its final full stop on the left (".from the start"); that is how browsers lay out English in a right-to-left paragraph and goes away with Arabic text. The left-to-right site is unchanged (the wall run passes as before).

## 2026-11-25: Accessibility pass fixes (Phase 5, task 3)

- **Context:** The accessibility pass (keyboard, focus, skip link, live region, reduced motion, 200% and 400% zoom, target size, text spacing, forced colours; WCAG 2.2 AA) found five things to change. NVDA is not installed on this machine, so the screen-reader check was done on the browser's accessibility tree, not by ear.
- **Decisions:**
  1. **Focus never hides under the phone's bars** (WCAG 2.4.11). On phones the page has `scroll-padding`: 64px at the top for the docked LCD and 72px at the bottom for the player bar (8px and 64px on a phone held sideways), so a link reached with Tab, the skip link's target and the panel after a seek from the dock all stop clear of both. It replaces the panel's `scroll-margin-top`, which did the last of these.
  2. **Short desktop windows: the stage gives way.** A 1920×1080 screen zoomed to 200% is a 960×540 window, where the 300px stage left the panel 136px tall. The desktop stage is now `clamp(144px, 100dvh − 357px, 300px)`: 300px on every window 657px tall and up (so every common laptop window, 1366×657 included, is pixel-identical to before), and below that the panel keeps the 253px it has at 1366×657. A stage under 240px (desktop under 597px tall) has no stage head, as on short tablets.
  3. **No fixed bars in a zoomed phone layout.** In the phone layout with a mouse and under 400px tall (a desktop zoomed to 200–400%: 1280×800 at 200% with the browser's toolbars is about 640×357, at 400% 320×200), the dock and the fixed player bar would cover a third to two thirds of the screen. There the player sits at the end of the page, as on a tablet, and the dock stays hidden (`dock.ts`). Phones never match: upright they are taller, held sideways they are touch.
  4. **One announcement, not two.** When the tuning knob has focus, its value text already says the station ("95.4 MHz, Work, React"), so the live region stays quiet instead of repeating "Tuned to Work, React".
  5. **Windows High Contrast keeps the radio.** In forced colours the radio, the docked LCD and the player keep their own colours (`forced-color-adjust: none`; their text already meets AA), so they still look like a radio; the panel and the rest of the page take the visitor's colours.
- **Known and left for Ahmed:**
  - On phones 320–360px wide, LAB NOTES (96.8 MHz) sits 4px after the band name "SECURITY", and touches it when a visitor enlarges letter spacing (WCAG 1.4.12). The dial is a fixed drawing and positions come from frequencies, so the fix is in the content: start SECURITY at 97.2 MHz or higher when its stations are chosen (`docs/CONTENT.md`).
  - Zoom enlarges the panel's text but not the radio's on the desktop and the tablet: the radio scales to fit the window's height, so at 200% its labels stay about the size they were. Every station is also reachable by keyboard (1–5, arrows), and the phone layout, which a 1280px-wide window reaches at 200%, shows the dial full width.
- **Consequences:** CSS and two small script changes (`dock.ts`, `panel.ts`); the client script is still 12.0 KB gzip (11,990 bytes, 53 more). Desktop windows 657px tall and up are pixel-identical to before.

## 2026-11-25: The tablet layout approved, with Ahmed's four answers (Open Question 10)

- **Context:** The tablet layout (2026-11-22, below) left four points open for Ahmed.
- **Decision:** Ahmed approved the layout and answered the other three:
  1. **Approved** as built.
  2. **Centre the radio.** On every tablet the radio is centred in the screen height, from the antenna tip to the bottom of the case: the column's padding holds the antenna above the case (176px at full size, scaled) and 15px each side. At 768×1024 that leaves about 180px above and below; at 820×1180 about 230px. When the height is what limits the scale (an 800×600 window), it fills the height as before.
  3. **Larger tap areas on touch tablets.** On touch screens (`any-pointer: coarse`) the seek buttons, the volume knob and the preset keys get tap areas of about 44px without changing their look: invisible pseudo-elements sized 44px divided by the radio's scale. A seek button reaches outwards, away from the volume knob, and the volume knob 6px each side, so they meet halfway across the 12px gap. Measured at 768×1024: seek buttons 44×44 (drawn 30), volume knob 46×46 (drawn 37), preset keys 37×42 (drawn 33×15; the width is the key pitch, and the case covers the key's last 2px). The dial rows stay 29px, as drawn; a tap on the track tunes to the nearest station in its row.
  4. **A shorter stage on short screens.** On tablet screens shorter than 756px the stage gives up height first, `clamp(144px, 100dvh − 456px, 300px)`, so the panel keeps about 336px; it never gets shorter than the phone's 144px strip. At 800×600 the panel is 338px tall (was 180px).
- **Added with point 4, for Ahmed's review:** under 696px tall the stage is under 240px, and the stage head is hidden there, as on phones. The ME band's name scroll is sized to the stage, and at 144px its letters ran into the stage head's text. The LCD and the panel's heading already name the station. The stage head keeps its grid row, so nothing moves.
- **Consequences:** CSS only (`Radio.astro`, `Program.astro`); the client script is unchanged. The desktop at 960px and up is pixel-identical to before, and phones are unchanged (their seek buttons are already 44px and their preset keys keep their own taller target). Still not tested on a real tablet or in Safari.

## 2026-11-22: The tablet layout (Phase 5; approved 2026-11-25 with the answers above)

- **Context:** Plan Phase 5, task 2: "radio scaled, program narrower", for screens 700–959px wide. Until now this range had the interim stack (the full radio, then the program, and the page scrolled), so on a 768×1024 iPad the panel started below the bottom of the screen.
- **Decision:** The desktop layout, adapted (`RadioLayout.astro`, `Radio.astro`, `Program.astro`, `Player.astro`, all under `(max-width: 959px)`, with the phone rules after them):
  - The whole radio as on the desktop (handle, antenna, preset keys, LCD, dial, plate, speaker, tuning knob, seek buttons, volume knob), scaled to fit the screen height, as on the desktop, and at most half the width. Its column is as wide as the scaled radio plus 24px each side, and it stands at the bottom of the column, as on the desktop. At 768×1024 it is scaled to 0.74 (336px wide), at 820×1180 to 0.81.
  - The program takes the rest of the width: the full-height LED wall, the stage head (12px, 0.2em tracking), the panel and the footer, with 16px side margins. The page does not scroll; the panel scrolls inside, as on the desktop.
  - The panel has no backdrop blur, as on phones, so a wall frame never makes the browser repaint it; it is 94% opaque instead of 90%.
  - The player uses the phone's compact size (44px play button, 15px marquee, 64px tall) across the footer, under the hint: the desktop player, about 415px wide, does not fit a column of 350–480px.
  - No docked LCD and no panel hold, since the page does not scroll. Touch tablets get the touch wording, as phones do.
  - Found on the way, a desktop fix: on screens shorter than about 746px (1366×657, a common laptop window, or 1280×720) the bottom of the radio was cut off, because the radio is scaled with a transform while its layout box stayed 722px tall. A negative top margin of the height the scale removes makes it take up only its scaled height. At 746px tall and above the desktop is pixel-identical to before.
- **Rationale:** The plan's wording. A tablet keeps the whole instrument, knob and speaker included, and the panel's heading is on the first screen.
- **Open for Ahmed (Open Question 10):**
  1. Approve the layout.
  2. On tall tablets the radio stands at the bottom with empty space above the antenna (about 430px at 820×1180). Keep it, or centre the radio vertically?
  3. Scaled, the radio's controls fall under the 44px target rule on touch tablets. At 768px wide the seek buttons are 30px, the dial rows 29px, the preset keys 33×15px and the volume knob 37px (the tuning knob is 91px). All but the preset keys meet the WCAG 2.2 AA minimum of 24px, and the preset keys repeat the band keys on the dial. Proposed: enlarge the seek buttons' and preset keys' tap areas on touch screens without changing their look, as the phone's preset keys do.
  4. An 800×600 window leaves the panel 180px tall, because the stage stays at the desktop's 300px (the desktop has the same on short screens). Shrink the stage on short tablet screens?
- **Consequences:** The desktop at 960px and up is unchanged, apart from the short-screen fix. Only CSS changed; the client script is still 12.0 KB gzip. Not tested on a real tablet or in Safari.

## 2026-11-21: The phone layout (Phase 5)

- **Context:** The plan's phone proposal (Phase 5, task 1) was drawn as `docs/design/reference/phone-mock.html` and shown to Ahmed with five points that go beyond the plan. Ahmed approved the mock and all five points on 2026-11-21 (Open Question 8).
- **Decision:** Build the mock for screens up to 699px wide and for phones held sideways (landscape, at most 520px tall, coarse pointer). The five approved points:
  1. No tuning knob, speaker or volume knob on phones: the dial is dragged instead, and phones have volume buttons.
  2. No stage head ("SIGNAL · BAND · KEY") on phones: the LCD and the panel already name the station, and no text sits over lit dots.
  3. The wall strip is 144px tall (the plan said 160–200px), and the panel overlaps its last 16px.
  4. Dial rows are 32px, not 44px. A station's target is its row cell (at least 32px tall and about 50px wide at 390px), above the WCAG 2.2 AA minimum of 24px, and a tap on the track tunes to the nearest station in that row. This keeps the panel's heading on the first screen.
  5. Once half the dial has scrolled away, its LCD docks at the top with the seek buttons.
- **Build details:**
  - Dragging along the dial window tunes, by touch, pen or mouse, on every screen size: a press becomes a drag once it has moved 6px sideways and more sideways than down. The needle follows the pointer along the row under it (`freqAtPoint` in `src/lib/scale.ts`), and on release AFC takes over. On a phone that can vibrate, each lock during a drag gives an 8ms tick. `touch-action: pan-y` leaves vertical swipes to the page. A tap on a station link tunes as a link does, a tap on the track tunes to the nearest station in that row, and the click that ends a mouse drag is ignored. On a desktop the dial window shows a sideways-arrow cursor. This adds an input to the desktop, which the mock does not have.
  - The docked LCD (`src/scripts/dock.ts`) is a second copy of the seek links and the LCD cells; `dial.ts` and `readouts.ts` update both. A press on its LCD scrolls back to the dial and focuses the current station's mark. A seek from it brings the new panel into view under it (`scroll-margin-top: 64px`). It shows on upright phones only, and stays hidden without JavaScript.
  - Between stations the panel keeps its last height on phones, so the page never shrinks under a finger on the dial. The height comes from a `ResizeObserver`, never from a read in a frame.
  - The wall's stage now ends at the panel's top edge (`panel.offsetTop`) on every layout. On a desktop that is the same line as before.
  - In a panel narrower than 600px, the About portrait (96px) sits beside the kicker and the heading, so "Ahmed Hamdan" is on the first screen (its top at 651px of 844 on a 390×844 screen).
  - The phone panel has no backdrop blur, so a wall frame never makes the browser repaint it; it is 96% opaque instead.
  - The player is a bar fixed to the bottom of the screen: 64px, or 56px on a phone held sideways, plus the home-indicator area. The page ends above it.
  - Safe areas: the viewport meta has `viewport-fit=cover`, and the head unit, the dock and the player keep clear of the notch and the home indicator with `env(safe-area-inset-*)`.
  - On touch screens (`(hover: none) and (pointer: coarse)`) the footer hint reads "Drag along the dial or tap a station" and the idle panel "Let go near a station and it locks in." Both wordings are in the HTML (`src/lib/ui.ts`), and CSS shows one.
  - Under 360px wide, the band names and station names have tighter letter spacing, so they clear the first stations at 320px.
  - On a phone held sideways, the page has two columns: on the left, the head unit stays in place, centred in the screen height, without antenna or keys; on the right, the program scrolls (wall strip 112px). There is no dock in this layout.
  - Tablets (700–959px) keep the interim stacked layout until task 2.
- **Rationale:** The dial is the site's one idea, so on a phone it gets the full width and the finger, and the parts a phone does not need (knob, speaker, volume) give it room. The dock and the panel hold keep the radio at hand while reading without a layout jump.
- **Consequences:** The client script is 12.0 KB gzip (was 10.9). The desktop looks as before; its one change is that the dial can be dragged. Not tested yet: a real phone, Safari and iOS, and the vibration.

## 2026-11-21: The music goes live as an excerpt

- **Context:** Ahmed asked to see Phase 4 on the live site with its one track. The track is a 66-minute jazz piano mix (95 MB) downloaded from YouTube; its source and licence are unknown. Live audio has to be in the public repository, and a takedown could make GitHub disable the repository and the site. Ahmed chose a short excerpt over the full mix and confirmed it may be published.
- **Decision:** Publish the mix's first song, 0:00 to 3:24, as `public/audio/lock-in.mp3`. It ends in the silence before the second song, so the player never cuts off mid-phrase. That made it 4.9 MB, not the 2:45 and 4 MB first proposed. The file is cut on MP3 frame boundaries without re-encoding (192 kbps; its length header is rewritten), is the one audio file allowed in git (by name in `.gitignore`), and is listed in `src/data/tracks.ts`. There is no credit line while the source is unknown.
- **Rationale:** An excerpt keeps git history and phone data small (it loads only on a press of play) and limits what is exposed while the rights are unclear; a natural ending sounds finished.
- **Consequences:** The live site has the player and the radio sound. If a takedown comes, empty `published` in `tracks.ts`, remove the file and redeploy. Still open: the source and a credit line.

## 2026-11-21: Phase 4 sound and player details (for Ahmed's review)

- **Context:** Porting the mock's sound and player (plan Phase 4) needed some calls the mock and the plan leave open.
- **Decisions:**
  - The audio graph, the per-frame numbers, the glide times, the lock click and the default volume are the mock's (`direction.md`, Sound). Every change glides (`setTargetAtTime`), and a parameter is sent only when its target moves, so a radio at rest sends nothing. Dial speed is measured as in the mock (MHz per 60 Hz frame, smoothed) at any refresh rate.
  - Nothing exists before a press: the first press of play or DIAL FX makes the audio context inside the click, which also unlocks iOS. The track file loads on the first press of play only (its URL waits in a data attribute, so nothing is fetched before).
  - The first play turns DIAL FX on, as in the mock, unless the visitor has already set DIAL FX themselves.
  - The audio context sleeps while there is neither music nor DIAL FX (battery), and wakes on the next press.
  - The player and the sound exist only when `src/data/tracks.ts` lists a track. With the committed empty list there is no player, the volume knob stays decorative and the radio is silent (DIAL FX lives in the player).
  - The player is rendered hidden and the script shows it: without JavaScript it could not play.
  - Volume knob: a slider from 0 to 100% (arrows ±5, Page Up/Down ±10, Home/End), turned by hand like the tuning knob (a 270° sweep covers the range), remembered for the session only (`sessionStorage`). Both knobs share the drag code (`src/scripts/rotary.ts`).
  - Speaker cone: the mock's peak level with a short fall-off, so it pulses rather than jitters. The grille's SVG scales on its own compositor layer, so the pulse never repaints the holes.
  - Wall spectrum: the mock's 48 bins, up to 6 cells, 35% amber, standing on the stage's last row.
  - Reduced motion: music and dial sounds work as usual, but the marquee holds still, the cone does not pulse, the wall shows no spectrum and the frame loop sleeps while the music plays. The time readout still counts.
  - Marquee: a "." lights the decimal point of the cell before it, as DSEG14 draws it, so it takes no cell of its own; other punctuation is dropped, as in the mock.
  - A track that cannot load stops the player instead of showing "playing".
  - Footer: when the column is too narrow for the hint and the player side by side (1024×768, for example), the player wraps below the hint and the footer row grows. Below 480px the player tightens its gaps and its marquee to 16px. Phase 5 designs the phone player.
  - Segment readouts always run left to right (`direction: ltr` on `.seg`), so the player's cells stay over their ghosts in a right-to-left page.
  - Screen readers: the player is a region named "What I listen to"; the visible caption with the same words is hidden from them; the track title (and credit, when there is one) is visually hidden text; DIAL FX is a toggle button with `aria-pressed`, its visible text as its name.
  - Development uses a git-ignored `src/data/tracks.local.ts` that lists a git-ignored file in `public/audio/`. The committed `tracks.ts` stays empty, and CI never has either file.
- **Open for Ahmed:** if the music's licence requires a visible credit, where it goes (today it is read with the title by screen readers only; the README credits come in Phase 6).
- **Consequences:** The client script is 10.9 KB gzip (was 8.4). With the committed empty track list the pages look and behave as in Phase 3.

## 2026-11-20: Phase 3 LED wall details (for Ahmed's review)

- **Context:** Porting the mock's LED wall (plan Phase 3) needed a drawing method that stays cheap on phones, and some calls the mock and the plan leave open.
- **Decisions:**
  - The unlit dot grid stays the CSS background of the program area (as in Phase 1). The wall canvas has one pixel per LED; CSS scales it up 8× without smoothing (`image-rendering: pixelated`) and a CSS mask with the same 8px grid cuts each cell to its 5×5 dot. A frame is one `putImageData` of a few thousand pixels, skipped when nothing changed, and the canvas does not depend on the pixel ratio. This replaces the plan's offscreen ghost layer and the batched `fillRect` per lit dot: a first version did that, and between stations it cost about 1–3 ms per frame; the image version costs about 0.3–0.5 ms.
  - Brightness is the pixel's alpha (256 levels), so there are no brightness buckets.
  - Billboards: a case study's image or a gallery's first photo, as in the mock (ELANCER, PHOTOS); the ABOUT portrait keeps the name scroll. The build makes a 320px WebP and puts its URL in the station data. It loads as the dial approaches; the halftone is computed once per image and wall size, in the image's own task, not in an animation frame. Until an image exists (none does yet) the band animation stands in.
  - The animations, decay, noise, ripples and lock ripple use the mock's numbers. Decay scales with real frame time; draws are at most about 30 per second.
  - The stage is measured from the stage head (the 300px row gives 36 rows, as in the mock). The ME name scroll is drawn from `ui.siteName` at stage height − 8 rows, at least 10.
  - The lock ripple starts on the radio's side of the wall: left, or right in a right-to-left page.
  - A press on the panel or on a control does not send the big ripple ("empty space" in the direction); the mock excluded only buttons and links.
  - Reduced motion: one still frame per station (ME shows the name from its first letter, the other bands their frame at 3 s, as the mock), noise between stations from a fixed seed so the frame does not flicker, redrawn only when the station or the dial position changes, and no ripples.
  - While it is on screen with motion allowed, the wall keeps the frame loop running (the wall is alive by design). It stops when off screen (IntersectionObserver) or when the tab is hidden. The Phase 2 "loop sleeps at rest" now holds for the radio alone.
  - In the interim narrow layout (below 960px) the lit wall is only the 120px strip behind the stage head. Behind the panel it was hidden anyway, and a wall changing under the panel made the browser redo the panel's backdrop blur every frame: on a phone-sized screen with the CPU slowed 4× that cut the wall from about 28 to 6–13 fps.
  - The music spectrum on the wall waits for the audio in Phase 4.
- **Consequences:** The client script is 8.4 KB gzip (was 5.7). Pages without JavaScript look as before.

## 2026-11-20: Phase 2 tuner details (for Ahmed's review)

- **Context:** Making the radio tune (plan Phase 2) needed some calls the mock and the plan leave open, and two places where the mock's look failed the accessibility rules.
- **Decisions:**
  - The dial scale stays the SVG rendered with the page (`src/lib/scale.ts`); the script moves the needle and recolours ticks and marks. The plan named a canvas module (`dial-canvas.ts`); the module is `src/scripts/dial.ts` and draws nothing, so the no-JS dial and the live dial are the same drawing.
  - Easing and AFC use the mock's numbers per 60 Hz frame, converted so they feel the same at any refresh rate. The antenna spring runs in fixed 60 Hz steps.
  - Seek (← →, Page Up/Down, the seek links) counts from where the dial is heading, so repeated presses walk station by station during a glide. Grabbing the knob mid-glide holds the dial where it is.
  - The address bar, title and screen-reader announcement change only when the dial settles on a station, never during a sweep; back and forward retune the dial. The slider's value follows the target. Home and End on the knob go to the first and last station.
  - Reduced motion: tuning is instant, the station key and meter do not scramble or jitter, the antenna stays still, panels swap without slide, decode or pixel resolve, and the static is a still frame.
  - Between stations the idle words sit on a solid plate above the static, like a set's on-screen display. In the mock the static covered them; that failed AA on real text.
  - After a mouse drag the knob keeps focus without a focus ring (`:focus-visible`); the amber ring shows for keyboard focus.
  - The volume knob stays decorative (`aria-hidden`) until the player exists (Phase 4).
  - The script does not wait for `document.fonts.ready`: the first frame runs at once, so the slider has its value immediately. Nothing measures text, so late fonts change nothing.
  - Every page embeds the other stations' panels as `<template data-panel>` (about +2 KB gzip per page) instead of fetching them.
  - Unit tests use `node:test` on the TypeScript sources (`npm test`, also in CI); `@types/node` is the one new dev dependency.
  - Static is drawn from a precomputed pool of noise pixels, and the panel swap never reads layout mid-frame; this cut tuning frame cost about fourfold in the profiler.
- **Consequences:** The site ships one client script (about 5.7 KB gzip). Without it every page still works as in Phase 1.

## 2026-11-19: Phase 1 port details (for Ahmed's review)

- **Context:** Porting the reference mock's radio and panels to static Astro pages (plan Phase 1) needed a few small calls the mock does not make.
- **Decisions:**
  - Placeholder images are marked empty frames ("PLACEHOLDER"), not the mock's stock photos, which must not reach the live site (`docs/CONTENT.md`).
  - Preset key digits use 12px (AGENTS minimum; the mock had 11px) and a lighter unpressed colour (`--key-digit`, 5.2:1); the pressed key face is slightly darker so the lit digit passes 4.5:1. The mock's values failed AA on the key face.
  - Preset keys repeat the band keys in the dial window, so they are pointer-only links (`aria-hidden`, out of the tab order); the band keys carry the names.
  - Without JavaScript the knob and volume are decorative; they become sliders when the tuner script runs. The footer hint reads "Pick a station on the dial" until then, because the 1–5 and arrow-key shortcuts need the script.
  - The radio scales to the viewport with CSS only (`tan(atan2())` turns two lengths into a ratio), replacing the mock's `fit()` script.
  - The radio keeps its left-to-right shape in a right-to-left page (`direction: ltr` on the object); the page and panel layouts mirror.
  - Below 960px wide an interim stacked layout (radio, then panel, page scrolls) stands in until the phone design in Phase 5.
- **Consequences:** Phase 1 ships no client JavaScript. The station schema gained `layout`, `facts`, `actions`, `gallery`, `tag` and `imagePending`.

## 2026-11-18: Starter scope and repository

- **Context:** Ahmed approved the design and asked for a repository with starter code and docs, to continue in a fresh session.
- **Decision:** Public repository (originally a GitHub Pages user site, now `ahmedMhamdan/portfolio`). Starter = scaffold, content model, readable baseline pages, fonts, CI, a manual deploy workflow with a placeholder gate, docs. The radio itself is built from Phase 1 onward.
- **Rationale:** The original GitHub Pages site provided a free address. Manual deployments kept placeholders off the live site.
- **Consequences:** Everything committed is public: no music, private photos, personal email or local paths in git. Pages must use "GitHub Actions" as its source before the first deploy.

## 2026-11-18: Stack: Astro + TypeScript, no React

- **Context:** Ahmed first asked for React, then said not to use React if it makes the site worse or heavier.
- **Decision:** Astro 7 static output + framework-free TypeScript for the radio, wall and audio.
- **Rationale:** The site is content plus one custom interactive object; a UI framework adds runtime weight without benefit. Astro gives real HTML per station, content collections and image optimisation.
- **Consequences:** Client code is plain DOM, Canvas and Web Audio modules sharing one state object.

## 2026-11-18: Layout: full radio left, LED wall right

- **Context:** Earlier mocks had a compact radio and a program area with a signal strip. Ahmed wanted the left side to be a full radio and the right side to be bolder, with an animation per category.
- **Decision:** The left column is a complete physical radio; the right is a full-bleed LED wall with per-band animations behind the content panel (reference mock `g-radio-wall.html`).
- **Consequences:** The phone layout needs its own design (Phase 5).

## 2026-11-18: Music

- **Decision:** A "What I listen to" player bottom-right with one track for now (jazz piano), playing through the radio with dial sound effects.
- **Consequences:** The file stays out of git until rights and an excerpt are confirmed.

## 2026-11-18: Identity wording

- **Decision:** Public name Ahmed Hamdan; no nickname or call sign anywhere; "cybersecurity graduate", never "student"; professional tone.

## 2026-11-17: Direction: seven-segment LED radio with the Family Radio dial

- **Context:** Four directions were compared as live mocks (Received Pictures, The Family Radio, The Tuner Display, and a standard portfolio for reference).
- **Decision:** Mix the seven-segment LED tuner look with the Family Radio's dial mechanic: one continuous dial in five band rows; you tune to reach a section, with a radio-signal feel.

## 2026-11-17: Concept, scope and language

- **Decision:** The "Transmission" concept. Bands: ME (About, Photos, Story), WORK (Elancer, Laravel, React), SECURITY (Lab notes, Research; light, items chosen later), POETRY (poems as designed pieces), CONTACT (Email, GitHub, LinkedIn). Excluded for now: gaming channel content, an updates log, a CTF hunt. Gaza only in the ME band. English at launch, Arabic-ready. Free subdomain first.
