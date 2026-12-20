---
# How the radio works, checked against this repository's code (Ahmed approved it on 2026-12-07). Every number is
# the one in the code (src/lib/dial.ts TUNING, src/scripts/audio.ts, src/scripts/wall.ts).
key: MANUAL
title: How this radio works
kicker: SERVICE MANUAL
lede: This site is a radio you tune by hand. Here is what happens inside it, from the needle to the speaker, and how it stays light, readable and private.
description: How Ahmed Hamdan's radio portfolio works inside, with no framework. Tuning as navigation, the tuning math, an LED wall drawn one pixel per LED, music played through the radio with Web Audio, and a light, accessible, private build.
facts:
  - { label: Built with, value: 'Astro 7, TypeScript' }
  - { label: In the browser, value: 'Canvas 2D, Web Audio, Pointer Events' }
  - { label: Script, value: 'About 31 KB gzipped, no framework' }
  - { label: Source, value: 'github.com/ahmedMhamdan/portfolio', href: 'https://github.com/ahmedMhamdan/portfolio' }
checked: Checked against the site's code on 7 December 2026.
---

## Tuning is the navigation

Every station is a real page with its own address, built ahead of time. The dial's marks, the preset keys and the seek buttons are plain links, so the site works with no script at all.

With the script, tuning never loads a page. Every page carries the other stations' panels as inert `<template>` elements. When the needle locks on a station, its panel swaps in and the address bar follows with `history.pushState`. The browser's back and forward buttons turn the dial.

**In the code.** [Program.astro](https://github.com/ahmedMhamdan/portfolio/blob/main/src/components/Program.astro), [panel.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/panel.ts), [tuner.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/tuner.ts).

## The tuning model

- The needle chases the frequency you are tuning to. Each frame it covers 7.5% of the distance left, so it eases in without a fixed animation.
- Signal strength falls to nothing 0.4 MHz either side of a station. It drives the meter, the static, the noise on the wall and the filters on the music.
- Within 0.06 MHz of a station the radio locks: the TUNED lamp lights, the panel swaps in, and its words decode out of random characters.
- Automatic frequency control: when the dial rests for 420 ms within 0.35 MHz of a station, it pulls the needle onto it, and the AFC lamp lights.
- Stations stand at least 0.8 MHz apart, twice the reach of AFC and a margin, so two stations never pull at the needle at once. The build fails if they are closer.
- One turn of the knob is 2 MHz. On the focused knob the arrow keys move 0.1 MHz, and the keys 1 to 5 jump to a band.

**In the code.** [dial.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/lib/dial.ts), [tuning.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/lib/tuning.ts) and its unit tests, [tuning.test.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/lib/tuning.test.ts).

## The LED wall

- The canvas has one pixel per LED. CSS scales it up eight times without smoothing, and a mask cuts each cell down to its dot, so a frame is a few thousand pixels whatever is lit, and nothing at all when nothing changed.
- Words on the wall use a 5×7 dot-matrix font, grown two or three times with the Scale2x and Scale3x pixel-art filters, so curves round off instead of turning into blocks. The LCD's letters are the same font, made into a web font.
- Each band has its own animation. A station with a picture shows it as an LED billboard, sampled from a copy 320 pixels wide; PHOTOS, CAPRI and JARVIS play scenes instead.
- It draws about 30 frames a second, and stops while it is off screen or the tab is hidden.

**In the code.** [wall.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/wall.ts), [ledfont.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/ledfont.ts).

## The sound

The music plays through the radio, built with Web Audio:

- The song runs through a high-pass and a low-pass filter. Tuned to a station they open wide; between stations the music thins out and the static rises.
- The static is white noise through a band-pass filter at 2200 Hz. A sine wave whistles while the needle is near a station but not on it, dropping in pitch as it closes in, and a click marks the lock.
- Every change glides, so the filters never click, and a value is only sent when its target moves, so a radio at rest costs nothing.
- Browsers play sound only after a click or a tap. The power button on the first page is that click, so the radio and the first song come on together.

**In the code.** [audio.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/audio.ts), [sound.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/lib/sound.ts) and its unit tests.

## Light on purpose

- One `requestAnimationFrame` loop drives everything. Each part says whether it still needs frames; when none does, the loop sleeps, and it sleeps in a hidden tab too while the music plays on.
- The parts that move while tuning (the LCD, the needle, the knobs' grips, the antenna) have their own layers, so the browser never redraws the radio's case under them.
- No framework: the whole script is about 31 KB gzipped.

**In the code.** [main.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/main.ts), [state.ts](https://github.com/ahmedMhamdan/portfolio/blob/main/src/scripts/state.ts).

## Readable first

- Every word is real HTML under the effects. The canvases and the unlit segments are decoration, hidden from screen readers.
- The tuning knob is a slider for keyboards and screen readers, and every station can be reached with links and keys.
- When the dial settles, the station is announced.
- With reduced motion, tuning is instant, words don't scramble, the wall stands still and pictures don't resolve from blocks.

## Private by default

- No analytics, trackers, embeds or third-party requests. Fonts, music and pictures are all served from the site itself.
- A strict Content Security Policy allows scripts only from the site itself, and the pages have no inline scripts.
- Photos are re-encoded without their metadata before they go online.
