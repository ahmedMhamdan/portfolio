// Tuner entry: one state object and one requestAnimationFrame loop that sleeps whenever nothing
// changes and while the tab is hidden (QR-04). The music keeps playing in a hidden tab; only the
// pictures stop. Without this script every page still works: the
// dial marks are plain links and each station is a real page.
// Power on: a page opens with the radio off (global.css); after POWER_MS it switches on below the page's
// station and tunes in to it, static and all, and on the lock the panel's rows glitch in (panel.ts). The
// first page of a visit gets the full power-up (Ahmed, 2026-11-30): a segment test (every LCD segment lit
// for TEST_MS), the dial's backlight warming up (global.css) and the wall opening from a line (wall.ts).
// A press or a key meanwhile goes straight to the station. Not with reduced motion, nor where CSS cannot
// tell that scripts run (then there is no "off" to start from).
// The power button (Ahmed, 2026-12-02): with music on the site, the first page of a visit stays switched off
// (data-await) behind a power button: the LED wall's power sign where the panel stands (2026-12-03; a plate
// with a button on phones). Browsers play sound only after a click or tap, so that press both turns the radio
// on and starts the first song (player.ts): they come on together, for every visitor. The press plays the
// hello: the panel stays out of the way (data-hello) for HELLO_MS while the wall's eyes wake up and the radio
// powers on and tunes in. A press anywhere else does the same (on the radio itself it skips the power-up and goes straight
// to the station); a key turns the radio on without the music, which then waits for a click or tap as on
// any other page. With reduced motion the radio comes on at once.
// A language switch (the radio's EN and ع keys; carry.ts) opens the other page already on and tuned, as if the
// same radio had only changed its language.
import { LO, type PageDots, type StationInfo } from '../lib/dial';
import { createAudio } from './audio';
import { setLanguage } from './lang';
import { carried, onSwitch } from './carry';
import { createDial } from './dial';
import { createDock } from './dock';
import { createPanel } from './panel';
import { createPhotos } from './photos';
import { createPlayer } from './player';
import { createReadouts } from './readouts';
import { ARRIVE_MS, HELLO_MS, createState, need } from './state';
import { createTuner } from './tuner';
import { backPanel } from './note';
import { createWall } from './wall';

const POWER_MS = 450;
const TEST_MS = 220; // the segment test
const BOOT_MHZ = 0.5; // how far below its station the dial wakes up
const FULL_MHZ = 1.2; // the same on the full power-up (never past half-way to the station below)
const FONT_WAIT_MS = 1500; // the LCD's segments are a web font: the power-up waits for it, up to this long
const SKIP_UNTIL_MS = 3000; // a press or a key skips the power-up until then
const SEEN_KEY = 'radio-on'; // sessionStorage: the full power-up has played in this visit

/** The first page of this visit (and remember that it was). Without storage, every page is a first. */
function firstOfVisit() {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // storage blocked: the full power-up every time
  }
  return true;
}

interface RadioData {
  current: string;
  stations: StationInfo[];
  /** An Arabic page's words in dots for the LCD and the wall. */
  dots?: PageDots;
}

function start() {
  const data: RadioData = JSON.parse(need(document, '#radio-data').textContent ?? '');
  let radio = need(document, '[data-radio]');
  let program = need(document, '.program');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const s = createState(data.stations, data.current, motion.matches);
  s.dots = data.dots;
  backPanel(s.current, s.stations);
  const root = document.documentElement;
  const scripting = matchMedia('(scripting: enabled)').matches;
  const first = scripting && firstOfVisit();
  const boot = !s.reduceMotion && scripting && !carried;
  const full = boot && first;
  // Sound and the player exist only when the page has a player (a track in src/data/tracks.ts).
  const player = program.querySelector<HTMLElement>('[data-player]');
  const prompt = program.querySelector<HTMLElement>('[data-power-prompt]');
  const waiting = first && !!player && !!prompt;
  if (waiting) {
    root.dataset.await = '';
    prompt.hidden = false;
    s.waiting = true;
  }
  if (boot) {
    // Below the station, but nearer to it than to the station under it, so it is the one that comes in.
    const home = s.current.freq;
    const under = s.stations.filter((st) => st.freq < home).at(-1);
    const reach = full ? FULL_MHZ : BOOT_MHZ;
    s.f = s.target = home - Math.min(reach, home - LO, under ? (home - under.freq) / 2 - 0.05 : reach);
    s.booting = true;
    if (full) root.dataset.boot = 'full';
  }

  let raf = 0;
  let last = 0;
  const schedule = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!raf) last = performance.now();
    schedule();
  };

  const speaker = need(radio, '[data-speaker]');
  const sound = player ? createAudio(need(player, 'audio'), s) : null;
  const music = player && sound ? createPlayer(player, radio, s, sound, wake, waiting) : null;
  let controls = new AbortController();
  function bind() {
    const signal = controls.signal;
    createPhotos(program, s, signal);
    return [
      createTuner(radio, s, wake, signal),
      ...(sound ? [sound.render] : []),
      createDial(radio, s, wake),
      createReadouts(radio, program, s),
      createPanel(program, s),
      createDock(radio, program, s, signal),
      createWall(program, s, wake, signal),
      ...(music ? [music.render] : []),
    ];
  }
  let renders = bind();
  onSwitch((page) => {
    const next: RadioData = JSON.parse(need(page, '#radio-data').textContent ?? '');
    const shell = need(page, '.page');
    const nextRadio = need(shell, '[data-radio]');
    const nextProgram = need(shell, '.program');
    controls.abort();
    controls = new AbortController();
    if (player) need(nextProgram, '[data-player]').replaceWith(player);
    need(nextRadio, '[data-speaker]').replaceWith(speaker);
    need(document, '.page').replaceWith(shell);
    for (const selector of ['.skip', '#radio-data', '[data-tuner-status]'])
      need(document, selector).replaceWith(need(page, selector));
    radio = nextRadio;
    program = nextProgram;
    root.lang = page.documentElement.lang;
    root.dir = page.documentElement.dir;
    setLanguage(root.lang === 'ar' ? 'ar' : 'en');
    const metadata = 'title, meta[name="description"], meta[name="robots"], meta[property], meta[name^="twitter:"], link[rel="canonical"], link[rel="alternate"], link[rel="manifest"], script[type="application/ld+json"]';
    document.head.querySelectorAll(metadata).forEach(el => el.remove());
    document.head.append(...page.head.querySelectorAll(metadata));
    Object.assign(s, createState(next.stations, next.current, motion.matches), { audio: s.audio, lit: s.lit, dots: next.dots });
    delete root.dataset.await;
    delete root.dataset.hello;
    root.dataset.power = 'on';
    renders = bind();
    music?.localize();
    frame(performance.now());
    if (document.activeElement === document.body)
      document.querySelector<HTMLElement>('[data-lang-switch]')?.focus({ preventScroll: true });
  });

  function frame(now: number) {
    // The first frame is called directly, after the modules may have asked for one while they were made:
    // drop that request, or it would run a second loop beside this one until the page next went idle.
    cancelAnimationFrame(raf);
    raf = 0;
    const dt = Math.min(50, Math.max(0, now - last));
    last = now;
    let busy = false;
    for (const render of renders) busy = render(dt, now) || busy;
    if (busy) schedule();
  }

  motion.addEventListener('change', () => {
    s.reduceMotion = motion.matches;
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return wake();
    cancelAnimationFrame(raf);
    raf = 0;
  });
  // First frame right away, even in a background tab, so the slider has its value from the start.
  last = performance.now();
  frame(last);

  let timer = 0;
  const on = (skipped: boolean) => {
    clearTimeout(timer);
    if (root.dataset.power === 'on') return;
    root.dataset.power = 'on';
    if (full && !skipped && performance.now() - s.helloAt > 3000) s.wakeAt = performance.now();
    // Tune in, unless the visitor already took the dial.
    if (s.booting) {
      s.target = s.current.freq;
      s.lastMove = performance.now();
    }
    wake();
  };
  /** The full power-up's segment test, then on (at once on a later page of the visit). */
  const powerUp = () => {
    if (!full) return on(false);
    root.dataset.power = 'test';
    timer = window.setTimeout(() => on(false), TEST_MS);
  };
  // A press or a key during the power-up: on at once, and at the station (unless that press took the dial
  // elsewhere).
  const skip = () => {
    done();
    on(true);
    if (s.booting) s.f = s.target = s.current.freq;
    wake();
  };
  const done = () => {
    removeEventListener('pointerdown', skip, true);
    removeEventListener('keydown', skip, true);
  };
  const skippable = () => {
    addEventListener('pointerdown', skip, true);
    addEventListener('keydown', skip, true);
    setTimeout(done, SKIP_UNTIL_MS);
  };

  if (waiting) {
    const button = need<HTMLButtonElement>(prompt, '[data-power-button]');
    // The button, or a press on the page: the power-up. A press on the radio, or a key: straight to the
    // station. Each happens once.
    const turnOn = (straight: boolean) => {
      if (!('await' in root.dataset)) return;
      delete root.dataset.await;
      prompt.hidden = true;
      s.waiting = false;
      removeEventListener('pointerdown', press, true);
      removeEventListener('keydown', key, true);
      if (!boot) root.dataset.power = 'on';
      else if (straight) skip();
      else {
        // The hello: the wall's eyes wake up where the sign stood while the radio powers on and tunes in; the
        // panel stays out of the way until they have smiled and faded, then arrives (data-arrive: its plate
        // fades and rises in, its rows slide in, the station's picture turns in on the wall).
        s.helloAt = performance.now();
        root.dataset.hello = '';
        window.setTimeout(() => {
          delete root.dataset.hello;
          root.dataset.arrive = '';
          window.setTimeout(() => delete root.dataset.arrive, ARRIVE_MS);
          wake();
        }, HELLO_MS);
        powerUp();
        skippable();
      }
      wake();
    };
    const press = (e: PointerEvent) => turnOn(!!(e.target as Element | null)?.closest?.('[data-radio]'));
    const key = (e: KeyboardEvent) => {
      // Moving the focus is not turning on; the button's own Enter or Space comes back as its click.
      if (e.key === 'Tab' || e.key === 'Shift' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target === button && (e.key === 'Enter' || e.key === ' ')) return;
      turnOn(true);
    };
    button.addEventListener('click', () => turnOn(false));
    addEventListener('pointerdown', press, true);
    addEventListener('keydown', key, true);
  } else if (!boot) root.dataset.power = 'on';
  else {
    // Counted from when the LCD's font is there, so the segment test is seen on a slow connection too.
    const font = new Promise((r) => window.setTimeout(r, FONT_WAIT_MS));
    void Promise.race([document.fonts.ready, font]).then(() => {
      if (root.dataset.power !== 'on') timer = window.setTimeout(powerUp, POWER_MS);
    });
    skippable();
  }
}

start();
