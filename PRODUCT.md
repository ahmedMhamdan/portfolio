# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7 (static output, one real HTML page per station) + TypeScript. Content as Markdown in an Astro content collection. The radio, LED wall and audio are vanilla TypeScript modules (Canvas 2D, Web Audio, Pointer Events) shipped as small client scripts. No React or other UI framework runtime. Cloudflare Pages hosts https://ahmedhamdan.pages.dev/ and handles byte ranges for static MP3s. A custom domain may come later.

## Users

- Recruiters and clients hiring remote full-stack (Laravel + React) or security talent, scanning quickly between other candidates.
- Scholarship and admissions committees reading for the person, the story, and seriousness.
- People who know Ahmed personally or arrive for his poetry, browsing slowly for pleasure.

## Product Purpose

The professional home of Ahmed Hamdan: a cybersecurity graduate and full-stack developer (Laravel + React) who also writes poetry. Success: a visitor remembers him after one visit, understands what he builds, and has a clear way to contact him.

## Positioning

The site itself is the proof of skill: a working radio you tune by hand, an LED wall that answers the signal, music that plays through the radio. One idea, the radio signal, drives navigation, rendering and sound. Inspired by the "one idea drives everything" rule of experimental portfolios; it copies none of them.

## Operating Context

- Visitors arrive from a CV link, LinkedIn, GitHub, or a shared message, on laptops during work hours and on phones.
- Five bands (sections) with stations (pages): ME (About, Photos, Story), WORK (Elancer; Stack: what he built into Elancer, with links to the code; Jawla; Capri: his Discord assistant; Jarvis: his second brain), SECURITY (Research), POETRY & WRITING (one page of his poem cover designs), CONTACT (one page: email, GitHub, LinkedIn). Since 2026-12-01; Capri and Jarvis since 2026-12-04.
- Music: a "What I listen to" playlist, bottom-right: the original track, then nine songs Ahmed chose, each turning the site its own colour while it plays (built 2026-11-27). The site opens with the radio switched off and a TURN ON button: that press is the click browsers ask for, so the radio and the first song come on together (2026-12-02); on later pages the music is tried as they open, and otherwise the first click or tap starts it. It fades in from silence, at 40% volume at first; the speaker is the volume knob. The music plays through the radio: clean when tuned, filtered with static while the dial moves.
- Excluded for now: gaming channel content, a log/updates feed, a CTF hunt.

## Capabilities and Constraints

- English, and Arabic (RTL) under `/ar/` since 2026-12-07, in casual Palestinian Arabic; the long reads too since 2026-12-08.
- Static only: no backend, no database, no accounts, no tracking.
- Audio plays only where the browser allows it: the power button on the first page of a visit, then tried at open, otherwise the first click or tap starts the music.
- Coursework answers are never published before deadlines; lab write-ups only from labs on Ahmed's own machines.
- Undecided: the security list, whether the poems themselves go online, the current track's source and credit line, code licence.

## Brand Commitments

- Public name: Ahmed Hamdan. Professional tone. No nickname or call sign anywhere on the site.
- Describe him as a cybersecurity graduate, never as a student.
- Gaza appears only in the ME section (About/Story), honestly, never as the headline idea.
- Direction chosen by Ahmed: a full physical radio on the left in seven-segment LED style (matte case, red LED segments with ghost cells, piano preset keys 1 to 5) using the Family Radio dial: one continuous 88 to 108 MHz dial in five band rows (WORK's row on two lines since 2026-12-05, three stations then two), a segmented needle, a draggable tuning knob, signal meter, auto-lock (AFC), text decoding out of static on lock. On the right, a full-bleed LED wall with a different animation per band, plus a content panel for text, images and poems.

## Evidence on Hand

- Elancer: a real bilingual (English/Arabic) Laravel + React freelance marketplace, finished. Source link and screenshots to be supplied.
- Jawla: Ahmed's startup, his current work (named on ABOUT; details to come from him).
- Capri (Project Capricorn): his Discord assistant with a personality, memory and context, in a private repository; the character comes from *Cyberpunk: Edgerunners 2*, and her voice is his own adaptation. His poster and a reply in his server are on CAPRI (2026-12-04).
- Jarvis: his second brain, an Obsidian vault an AI agent keeps (nearly 800 pages), in a private repository; its graph view is on JARVIS (2026-12-04).
- Security coursework and labs (advanced ethical hacking, wireless security, digital forensics). The team's systematic review of AI-assisted SQLi/XSS detection is finished and its PDF is on RESEARCH; his graduation project (a hybrid check on each update of a continual-learning intrusion detector) is in progress (2026-12-02).
- Photos: six of Ahmed's, on PHOTOS. Poems: 13 cover designs by Ahmed, on POETRY & WRITING (the poems are not online).
- Music: a 3:24 excerpt of one track (source unknown) and nine full songs by other artists that Ahmed chose; he accepts the takedown risk (`docs/CONTENT.md`, "Music").
- No testimonials, clients, metrics, or awards exist. Do not invent any.

## Product Principles

1. Show, don't claim: the signal mechanics are the proof of skill.
2. One idea drives everything: navigation, rendering, sound.
3. Readable first: every word exists as real, selectable HTML under the effects.
4. Personal over corporate: his voice, his poems, his photos.
5. Light enough for weak connections and mid-range phones.

## Accessibility & Inclusion

Real HTML text under any canvas; full keyboard tuning; a reduced-motion version (still wall, instant tuning, no decode scramble); sound only after the visitor turns the radio on (the power button, by mouse, finger or key) or, on later pages, where the browser allows it, fading in from silence (otherwise the first click or tap starts the music; other keys never start it, and a pause is respected for the session); WCAG AA contrast for all real text (unlit ghost segments are decorative and aria-hidden); captions or a text description for any audio content.
