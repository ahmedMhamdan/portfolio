// The LED wall (FR-07): a dot matrix behind the program area that answers the signal.
// Each band has its own animation; a station with an image shows it as an LED billboard (ELANCER's and JAWLA's
// roll down the wall and come round again), and four play a
// scene instead (PHOTOS a camera, CAPRI her face in a chat, JARVIS a graph that grows, the hidden station its
// Morse on a lamp and a tape). While music plays, an equaliser stands along the foot of the stage. At the end of the
// dial (the arrow past the last station) the panel steps aside and a pair of LED eyes says goodbye across the
// whole wall, and again after a pause while the dial stays there. While the radio waits for its power button
// the wall shows a breathing power sign where the panel stands; the press flashes it and the eyes say hello.
// Two things happen to every one of those pictures (2026-12-23). The dial turns it: its dots hang at different
// depths and line up only at the station's own frequency, so tuning takes one picture apart and puts the next
// together (src/lib/cloud.ts). And the wall has a surface: the pointer, a press, every lock and the music's bass
// send real waves over it, which light the dark LEDs and bend the picture (src/lib/waves.ts).
// Numbers: docs/design/direction.md, "LED wall".
// Drawing: the unlit dots are the CSS background of .program. The canvas has one pixel per LED; CSS scales
// it up 8× without smoothing and a CSS mask cuts each cell down to its 5×5 dot, so a frame is one
// putImageData of a few thousand pixels whatever is lit, and none at all when nothing changed.
// About 30 fps; stops while the wall is off screen or the tab is hidden (QR-04).
// Reduced motion: one still frame per station, no cloud and no waves (QR-03).
import { unpack } from '../lib/bits';
import { CLOUD, createCloud, drawCloud, type Cloud } from '../lib/cloud';
import { END } from '../lib/dial';
import { MORSE, morseAt, stillUnits, timeline, type Timeline } from '../lib/morse';
import { ROLL, rollAt } from '../lib/roll';
import { rgbOf } from '../lib/sound';
import { createWaves, type Waves } from '../lib/waves';
import { ui } from './lang';
import { dotText, type DotText } from './ledfont';
import { ARRIVE_MS, HELLO_MS, need, type RadioState } from './state';

const P = 8; // dot pitch, CSS px (the dot shape itself is the CSS mask in Program.astro)
const STAGE_GAP = 8; // the stage stops this far above the panel (300 px row → 36 rows; phone strip → 15)
const FRAME_MS = 1000 / 30;
const MIN_GAP_MS = FRAME_MS - 4; // a little slack for rAF jitter: every 2nd frame at 60 Hz, every 4th at 120 Hz
const DECAY = 0.74; // per 30 fps frame
const OFF = 0.05; // dimmer than this, a dot is unlit
const NAME_SPEED = 15; // cells per second: one cell every second frame
// Reduced motion: animation time of the still frame per band (ME starts at the name; CONTACT shows a thread
// of four messages, the last one read).
const STILL_T = [0, 3, 3, 3, 11.5];
// The wall's surface (waves.ts): how it shows.
const CREST = 3.4; // a crest's light on the dark LEDs, per unit of height over CREST_FROM
const CREST_FROM = 0.035; // lower ones only bend the picture: too dim an amber reads as mud
const CREST_MAX = 0.8;
const BEND = 7; // LEDs the picture shifts per unit of slope
const BEND_MAX = 3;
const DEEP_FRAMES = 40; // drawn frames: longer than anything takes to fade out
const FLAT = 0.5 / BEND; // a slope too small to shift it by an LED
const TROUGH = 1.2; // how much a trough dims the picture
// What drops into it: [width in LEDs, force].
const WAKE = [2, 0.3]; // the pointer, every WAKE_STEP LEDs along its way
const WAKE_STEP = 2;
const PRESS = [2.6, 2.4];
const ARRIVAL = [4.5, 2.6]; // the signal of a lock, from the radio's side
const KICK = [3.5, 1.5]; // the music's bass, from the radio's side, at its loudest
const KICK_GAP_MS = 260;
const BASIN = 26; // the rows of a laptop's stage, which the sizes above are for: a phone's strip gets smaller, weaker waves
const KICK_RISE = 0.05; // of full scale: this far over its own recent level, the bass counts as a kick
// The cloud turns in from this far off (MHz) where the dial does not turn it: after the hello, and when a
// station's picture has loaded late.
const TURN_IN = 0.55;
const SPECTRUM_BINS = 48; // the lowest analyser bins (up to about 8 kHz), mirrored across the width
const SPECTRUM_V = 0.35; // a bar's LEDs
const SPECTRUM_TOP = 0.85; // its top LED
const PEAK_DECAY = 0.985; // per frame: a band's peak sinks back over a few seconds
const PEAK_MIN = 24; // of 255: near silence keeps the bars low instead of stretching noise to full height
const WAKE_MS = 420; // the full power-up: the wall opens from a line across the stage's middle
const BYE_PAUSE_MS = 1500; // dark between two goodbyes, while the dial stays at the end
const EYES_S = 4.4; // the goodbye's eyes: open, look around, blink, smile
const EYES_MAX = 16; // rows: on the whole stage at the end of the dial the eyes stop growing here
const BREATH_S = 2.4; // the power sign breathes once in this long, and sends a ring at its brightest
const FLASH_S = 0.18;
const WORDS_HOLD_S = 2.4; // each half of the goodbye's words, when it fits the wall without moving
const WORDS_SPEED = 30; // cells per second, when it has to scroll (a phone's narrow strip)
const SHOT_S = 3.2; // PHOTOS' camera: one photo this often
const FIRE_S = 2.2; // the flash fires this far into each shot (after the lens has focused)
const EJECT_S = 0.6; // a photo slides out of the camera over this long
const STILL_CAMERA_S = 5 * SHOT_S + 1; // reduced motion: five photos out, between two shots
const CAPRI_BLINK_S = 3.7; // CAPRI blinks this often
const GLITCH_S = 4.7; // and glitches this often, for GLITCH_LEN_S
const GLITCH_LEN_S = 0.22;
const NOTE_S = 0.13; // JARVIS: a new note this often (the hubs come first, HUB_S apart)
const HUB_S = 0.3;
const FIRST_NOTES = 14; // the graph that lines up as the dial comes near; it grows on from there once locked
const NOTE_FLY_S = 0.5; // a note's flight in from the radio's side
const LINK_DIM = 0.16; // a settled link; a new one shines brighter and dims over LINK_FRESH_S
const LINK_FRESH_S = 0.9;
const RECALL_S = 2.4; // an amber recall runs along the links this often, for RECALL_RUN_S
const RECALL_RUN_S = 1.5;

// Packed RGB as ImageData stores it (little-endian ABGR, as in every browser): --amber. The LED colour
// (--lit) comes from the state: the playing song's, gliding over GLIDE_MS like the CSS colours.
const AMBER = 0x00b0ff;
// Where a station's id would stand: the eyes' hello and goodbye.
const HELLO_ID = 'hello';
const END_ID = 'end';
const GLIDE_MS = 1200;

// CONTACT's conversation: one message every CHAT_S seconds. It types for CHAT_TYPE_S, opens over CHAT_OPEN_S,
// and its words appear over CHAT_WORDS_S; the thread scrolls up over CHAT_SCROLL_S as each message begins.
const CHAT_S = 3;
const CHAT_TYPE_S = 1.4;
const CHAT_OPEN_S = 0.3;
const CHAT_WORDS_S = 0.3;
const CHAT_SCROLL_S = 0.35;

/** 0..1 from an integer, the same every time (a message's width and words). */
function hash(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

interface Billboard {
  img: HTMLImageElement;
  ok: boolean | null;
  size: string;
  v: Float32Array | null;
}

export function createWall(program: HTMLElement, s: RadioState, wake: () => void, signal: AbortSignal) {
  const box = need(program, '.wall'); // the area the wall may light (CSS decides it)
  const canvas = need<HTMLCanvasElement>(box, 'canvas');
  const stagehead = need(program, '.stagehead');
  const panel = need(program, '.panel');
  const foot = need(program, '.foot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => false;

  // Grid, in cells: W × H, of which the top STG rows are the stage above the panel. The stage head (when
  // shown) covers the rows above TOP; the music's bars stand in the last SPEC rows of the stage (6 on a
  // laptop, fewer on a phone's strip).
  let W = 0;
  let H = 0;
  let STG = 0;
  let TOP = 1;
  let SPEC = 2;
  let N = 0;
  let red = new Float32Array(0);
  let amber = new Float32Array(0);
  // What is not part of the picture: the static between stations and the equaliser; and the picture's dots while
  // the dial turns it, drawn anew every frame (their streaks are their trails).
  let air = new Float32Array(0);
  let airAmber = new Float32Array(0);
  let loose = new Float32Array(0);
  let looseAmber = new Float32Array(0);
  let cloud: Cloud | null = null;
  let waves: Waves | null = null;
  let image: ImageData | null = null;
  let pixels = new Uint32Array(0); // the canvas's pixels: one per cell

  let pending: { w: number; h: number; stage: number; foot: number; head: number } | null = null;
  let stagePanel = 4; // the stage's rows above the panel
  let stageEnd = 4; // at the end of the dial, where the panel steps aside (desktop, tablet): down to the footer
  let panelRow = 0; // the panel's top row and the footer's, for what is centred where the panel stands
  let footRow = 0;
  let full = false; // the stage runs down to the footer (the end of the dial, the power sign, the hello)
  let visible = true;
  let t = 0; // animation clock, seconds
  let drawnAt = -Infinity;
  let locked: RadioState['locked'] | undefined;
  let motion = !s.reduceMotion;
  let stillKey = '';
  let dirty = true; // something async arrived (font, image, size): redraw the still frame
  let rnd: () => number = Math.random;
  let shown = ''; // whose picture is on the wall: the nearest station's id, HELLO_ID or END_ID
  let fresh = true; // it has not locked since it came near: its scene and its roll have not begun
  let rollAtMs = 0; // performance.now() when its picture began to roll
  let turnInAt = -Infinity; // performance.now() when the cloud began to turn in on its own
  let turnedAt = 0; // MHz off its station when the cloud was last drawn (its streaks start there)
  let cloudy = false; // this frame's picture is a cloud: its own dots do not show
  let wakeFrom: { x: number; y: number; at: number } | null = null;
  let bass = 0; // the bass's recent level, 0..1
  // Drawn frames left in which the rows below the stage may be lit. Only SECURITY and POETRY & WRITING reach down
  // there; otherwise a frame leaves those rows (two thirds of a laptop's wall) alone.
  let deep = 0;
  let kickAt = -Infinity;
  let pointer = { x: 0, y: 0, at: -Infinity }; // the pointer over the wall, in cells (the goodbye's eyes follow it)
  let end = false; // the dial is at the end of the dial
  let sceneAt = 0; // t when the station's scene began (its last lock)
  let byeAt = -1; // performance.now() when the goodbye began (or begins again, after a pause), or -1
  let litHex = s.lit;
  let lit = rgbOf(litHex);
  let litFrom = lit;
  let litTo = lit;
  let glideAt = -1;
  let LIT = packed(lit);

  // ---- size: measured when it changes, applied at the next frame (never read layout mid-frame) ----
  // Pixel ratio does not matter: the canvas has one pixel per cell and CSS scales it.
  // The stage is the wall above the panel: below the stage head on a desktop, the strip above the
  // panel's top edge on a phone (where there is no stage head).
  const measure = () => {
    // The stage head's words, when shown: the wall's own words start below them.
    const words = stagehead.firstElementChild;
    const head =
      words && getComputedStyle(stagehead).visibility === 'visible' && stagehead.offsetHeight
        ? words.getBoundingClientRect().bottom - box.getBoundingClientRect().top
        : 0;
    pending = { w: box.clientWidth, h: box.clientHeight, stage: panel.offsetTop, foot: foot.offsetTop, head };
    wake();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(box);
  resize.observe(stagehead);
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  visibility.observe(box);
  signal.addEventListener('abort', () => { visibility.disconnect(); resize.disconnect(); });

  function applySize({ w, h, stage, foot, head }: NonNullable<typeof pending>) {
    const nw = Math.floor(w / P);
    const nh = Math.floor(h / P);
    stagePanel = Math.max(4, Math.min(nh, Math.floor((stage - STAGE_GAP) / P)));
    // The footer inside the wall (not a phone, whose wall is a strip above the panel): at the end of the dial
    // the stage runs down to it.
    stageEnd = foot < h ? Math.max(stagePanel, Math.floor((foot - STAGE_GAP) / P)) : stagePanel;
    panelRow = Math.floor(stage / P);
    footRow = foot < h ? Math.floor((foot - STAGE_GAP) / P) : 0;
    TOP = head > 0 ? Math.ceil(head / P) + 1 : 1;
    setStage();
    dirty = true;
    if (nw === W && nh === H) return;
    W = nw;
    H = nh;
    N = W * H;
    // Whole cells only, so every canvas pixel lands on one dot of the background grid.
    canvas.width = Math.max(1, W);
    canvas.height = Math.max(1, H);
    canvas.style.width = `${W * P}px`;
    canvas.style.height = `${H * P}px`;
    red = new Float32Array(N);
    amber = new Float32Array(N);
    air = new Float32Array(N);
    airAmber = new Float32Array(N);
    loose = new Float32Array(N);
    looseAmber = new Float32Array(N);
    cloud = createCloud(W, H);
    waves = createWaves(W, H);
    waves.resize(STG);
    image = N ? ctx!.createImageData(W, H) : null;
    pixels = image ? new Uint32Array(image.data.buffer) : new Uint32Array(0);
  }

  /** The stage's rows, and the music's bars at its foot: the whole wall above the footer at the end of the dial. */
  function setStage() {
    deep = DEEP_FRAMES; // what stood below its new end fades out
    STG = full ? stageEnd : stagePanel;
    SPEC = Math.min(6, Math.max(2, Math.floor(STG / 4)));
    // The waves run on the stage, between its edges and the panel's: never under the panel or the footer's text.
    waves?.resize(STG);
    for (const B of [air, airAmber]) B.fill(0, STG * W);
  }

  // ---- the two intensity buffers: writes keep the brighter value ----
  function put(B: Float32Array, x: number, y: number, v: number) {
    if (v <= 0 || x < -0.5 || y < -0.5 || x >= W - 0.5 || y >= H - 0.5) return;
    const i = ((y + 0.5) | 0) * W + ((x + 0.5) | 0);
    if (v > B[i]) B[i] = v;
  }

  // ---- Arabic (2026-12-07): the words come shaped from the build (src/build/arabic.ts) at 21, 14 and 11 dots tall,
  // and the wall picks the tallest that fits. They read and move from right to left: a line too wide to stand still
  // comes in from the left. ----
  const arabic = s.dots;
  const arCache = new Map<string, DotText>();
  /** Arabic words at the tallest size up to `rows` dots (or the smallest when `smallest`), else null. */
  function arWords(text: string, rows: number, smallest = false): DotText | null {
    const sizes = arabic?.wall[text];
    if (!sizes) return null;
    const packed = sizes.find((d) => d.h <= rows) ?? (smallest ? sizes.at(-1) : undefined);
    if (!packed) return null;
    const key = `${text}|${packed.h}`;
    let d = arCache.get(key);
    if (!d) arCache.set(key, (d = unpack(packed)));
    return d;
  }

  // ---- ME: the station's words (or the name) in the 5×7 LED font, as big as the stage allows ----
  // Each font dot is k × k LEDs (k = 1 to 3), centred between the stage head and the music's bars.
  let name: (DotText & { key: string; y0: number }) | null = null;
  function nameMask() {
    const words = s.near.wall ?? ui.siteName;
    const text = `${words}  ·  `;
    const key = `${text}|${STG}|${TOP}|${SPEC}`;
    if (name?.key !== key) {
      const room = STG - SPEC - 1 - TOP;
      const ar = arabic && arWords(words, room, true);
      if (ar) {
        // The words and a gap with a dot in its middle, as the English "  ·  ".
        const gap = ar.h;
        const dot = Math.max(1, Math.round(ar.h / 8));
        const w = ar.w + 2 * gap + dot;
        const m = new Uint8Array(w * ar.h);
        for (let y = 0; y < ar.h; y++) m.set(ar.m.subarray(y * ar.w, (y + 1) * ar.w), y * w);
        const dy = Math.round(ar.h * 0.55 - dot / 2);
        for (let y = 0; y < dot; y++) for (let x = 0; x < dot; x++) m[(dy + y) * w + ar.w + gap + x] = 1;
        name = { w, h: ar.h, m, key, y0: Math.max(0, TOP + Math.floor((room - ar.h) / 2)) };
      } else {
        const k = Math.max(1, Math.min(3, Math.floor(room / 7)));
        name = { ...dotText(text, k), key, y0: Math.max(0, TOP + Math.floor((room - 7 * k) / 2)) };
      }
    }
    return name;
  }

  // ---- the band animations: (time in s, weight 0..1) ----
  // What faces the radio (the scan cursor's run, the firewall, the pings) sits on the radio's side of the
  // wall: the left, or the right in a right-to-left page. Text and the name scroll never mirror.
  let rtl = false;
  const side = (x: number) => (rtl ? W - 1 - x : x);
  const bands: ((t: number, w: number) => void)[] = [
    // ME: the station's words scroll 15 cells/s, to the left (Arabic: to the right, so its words come in first).
    (t, w) => {
      const b = nameMask();
      const off = Math.floor(t * NAME_SPEED);
      for (let x = 0; x < W; x++) {
        const cx = arabic ? (((x - off) % b.w) + b.w) % b.w : (x + off) % b.w;
        for (let y = 0; y < b.h; y++) if (b.m[y * b.w + cx]) put(red, x, b.y0 + y, w);
      }
    },
    // WORK: bar columns every 2 cells scroll 6 cells/s; an amber cursor sweeps right to left at 40 cells/s.
    (t, w) => {
      const off = Math.floor(t * 6);
      for (let x = 0; x < W; x += 2) {
        const k = x / 2 + off;
        const h = 3 + Math.floor((Math.sin(k * 1.7) * 0.5 + 0.5) * (Math.sin(k * 0.27) * 0.5 + 0.5) * (STG - 5));
        for (let y = 0; y < h; y++) put(red, x, STG - 1 - y, w * (y === h - 1 ? 1 : 0.55));
      }
      const cx = side(W - 1 - (Math.floor(t * 40) % W));
      for (let y = 0; y < STG; y++) put(amber, cx, y, w * 0.6);
    },
    // SECURITY: packets run right to left in lanes; every sixth is malicious and bursts on the amber firewall.
    (t, w) => {
      // Computed as if the radio were on the left; side() mirrors each column for a right-to-left page.
      const fw = Math.floor(W * 0.26);
      for (let y = 0; y < H; y += 2) put(amber, side(fw), y, w * 0.7);
      const loop = W + 50;
      for (let lane = 0; lane < Math.floor(STG / 3); lane++) {
        const y = 1 + lane * 3;
        const speed = 22 + (lane % 5) * 7;
        for (let p = 0; p < 3; p++) {
          const raw = t * speed + p * 71 + lane * 43;
          const x = W - 1 - (raw % loop);
          if ((p + lane * 2 + Math.floor(raw / loop)) % 6 !== 0) {
            put(red, side(x), y, w);
            put(red, side(x + 1), y, w);
            put(red, side(x + 2), y, w * 0.5);
          } else if (x > fw + 1) {
            put(amber, side(x), y, w);
            put(amber, side(x + 1), y, w);
            put(amber, side(x + 2), y, w);
          } else {
            const k = (fw + 1 - x) / 4;
            if (k < 4)
              for (let j = 0; j < 8; j++) {
                const a = (j / 8) * Math.PI * 2;
                put(amber, side(fw + 1 + Math.cos(a) * k * 1.6), y + Math.sin(a) * k, w * (1 - k / 4));
              }
          }
        }
      }
    },
    // POETRY: layered sine waves; two faint ones lower on the wall.
    (t, w) => {
      const mid = STG * 0.5;
      for (let x = 0; x < W; x++) {
        put(red, x, mid + Math.sin(x * 0.07 + t) * Math.sin(x * 0.019 - t * 0.32) * STG * 0.38, w);
        put(amber, x, mid + Math.sin(x * 0.041 - t * 0.6) * STG * 0.2, w * 0.4);
        put(red, x, H * 0.62 + Math.sin(x * 0.05 + t * 0.5) * H * 0.08, w * 0.22);
        put(red, x, H * 0.8 + Math.sin(x * 0.033 - t * 0.42) * H * 0.06, w * 0.16);
      }
    },
    // CONTACT: a conversation in speech bubbles (chat(), below).
    (t, w) => chat(t, w),
  ];

  // ---- CONTACT (Ahmed asked for it in place of the Morse, 2026-12-02): a conversation. Speech bubbles take
  // turns, from the radio's side in the LED colour and from the far side in amber. Each one types (three dots
  // in a wave), opens to its message (lines of LED "words", no real text) and the thread scrolls up for the
  // next. Between the stage head and the music's bars, in a column centred on the wall; a short or narrow
  // stage gets small bubbles. ----
  function chat(t: number, w: number, col?: { x: number; w: number }) {
    const bottom = STG - SPEC - 3; // a bubble's last row; its tail takes the two rows under it
    const room = bottom - TOP + 1;
    if (room < 5) return;
    // CAPRI's chat stands in the column beside her face; CONTACT's, in the middle of the wall.
    const big = room >= 12 && (col ? col.w : W) >= 80;
    const h = big ? 7 : 5; // bubble height
    const d = big ? 3 : 1; // a typing dot's size
    const g = big ? 2 : 1; // the gap between the dots
    const p = big ? 3 : 2; // inner padding
    const typingW = 2 + 2 * p + 3 * d + 2 * g;
    const colW = Math.min(col ? col.w : W - 4, big ? 112 : 72);
    const colX = col ? col.x + Math.floor((col.w - colW) / 2) : Math.floor((W - colW) / 2);
    const maxW = Math.max(typingW + 6, Math.floor(Math.min(colW * 0.62, big ? 64 : 40)));
    const step = h + 2;
    const cell = (B: Float32Array, x: number, y: number, v: number) => {
      if (y >= TOP && y <= bottom + 2) put(B, side(x), y, v);
    };
    const now = Math.floor(t / CHAT_S);
    const u = t - now * CHAT_S;
    const k0 = Math.min(1, u / CHAT_SCROLL_S);
    const lift = (1 - k0) * (1 - k0) * step;
    for (let k = 0; k <= now; k++) {
      const j = now - k;
      const y0 = Math.round(bottom - h + 1 - k * step + lift);
      if (y0 + h + 2 < TOP) break;
      const far = j % 2 === 1;
      const B = far ? amber : red;
      const v = w * (far ? 0.8 : 1);
      const msgW = Math.round(maxW * (0.55 + 0.45 * hash(j)));
      const age = k === 0 ? u : CHAT_S;
      const opening = Math.min(1, Math.max(0, (age - CHAT_TYPE_S) / CHAT_OPEN_S));
      const e = 1 - (1 - opening) * (1 - opening);
      const bw = Math.round(typingW + (msgW - typingW) * e);
      const x0 = far ? colX + colW - bw : colX;

      // The bubble: an outline with rounded corners, a faint fill, and a tail under the speaker's corner.
      for (let y = 0; y < h; y++)
        for (let x = 0; x < bw; x++) {
          const ex = x === 0 || x === bw - 1;
          const ey = y === 0 || y === h - 1;
          if (ex && ey && !(y === h - 1 && x === (far ? bw - 1 : 0))) continue;
          cell(B, x0 + x, y0 + y, ex || ey ? v * 0.9 : v * 0.13);
        }
      const tx = far ? x0 + bw - 1 : x0;
      cell(B, tx, y0 + h, v * 0.9);
      cell(B, tx + (far ? 1 : -1), y0 + h + 1, v * 0.9);

      if (age < CHAT_TYPE_S) {
        // Typing: three dots in a wave, each rising a row at its brightest.
        for (let n = 0; n < 3; n++) {
          const wave = Math.sin(age * 7 - n * 0.9);
          const up = wave > 0.55 ? 1 : 0;
          const dx = x0 + 1 + p + n * (d + g);
          const dy = y0 + Math.floor((h - d) / 2) - up;
          for (let yy = 0; yy < d; yy++) for (let xx = 0; xx < d; xx++) cell(B, dx + xx, dy + yy, v * (0.5 + 0.5 * Math.max(0, wave)));
        }
      } else if (opening >= 1) {
        // The message: words (runs of LEDs) on one line, or two on a big bubble, appearing left to right.
        const shown = Math.min(1, (age - CHAT_TYPE_S - CHAT_OPEN_S) / CHAT_WORDS_S);
        const inner = bw - 2 - 2 * p;
        const lines = big ? [y0 + 2, y0 + 4] : [y0 + 2];
        lines.forEach((ly, li) => {
          const len = li === 0 ? inner : Math.max(4, Math.round(inner * (0.35 + 0.5 * hash(j * 7 + 3))));
          const to = Math.round(len * shown);
          for (let x = 0, n = 0; x < to; n++) {
            const wl = 2 + Math.floor(hash(j * 131 + li * 17 + n) * (big ? 6 : 4));
            for (let c = 0; c < wl && x + c < to; c++) cell(B, x0 + 1 + p + x + c, ly, v);
            x += wl + (big ? 2 : 1);
          }
        });
      }
    }
  }

  // ---- PHOTOS' scene (Ahmed, 2026-12-02): a camera on the radio's side of the wall. Its lens focuses, the
  // shutter button goes down, the flash fires and a photo slides out of the camera, then drifts towards the
  // far side behind the ones before it: a portrait, a landscape or two friends. Between the stage head and
  // the music's bars; it starts afresh on every lock. ----
  let fired = -1; // the last shot whose flash went off
  function camera(t: number, w: number, still: boolean) {
    const room = STG - SPEC - 1 - TOP;
    if (room < 6) return;
    const bump = room >= 14 ? 2 : 1;
    const bh = room - bump; // the body's height
    const bw = Math.round(bh * 1.55);
    const x0 = Math.max(3, Math.round(W * 0.18 - bw / 2)); // the body's left edge
    const y0 = TOP + bump; // its top row
    const x1 = x0 + bw - 1;
    const y1 = y0 + bh - 1;
    const cell = (B: Float32Array, x: number, y: number, v: number) => {
      if (y >= TOP && y <= y1) put(B, side(x), y, v);
    };
    const shot = Math.floor(t / SHOT_S);
    const u = t - shot * SHOT_S; // time into this shot
    const flash = u >= FIRE_S ? u - FIRE_S : Infinity; // time since the flash
    const pressed = !still && u > FIRE_S - 0.12 && u < FIRE_S + 0.18;

    // The photos: shot n leaves the camera at n·SHOT_S + FIRE_S, slides out over EJECT_S and drifts on.
    const ph = Math.max(4, Math.round(bh * 0.72));
    const pw = Math.max(4, Math.round(ph * 0.86));
    const py = y0 + Math.floor((bh - ph) / 2);
    const drift = (pw + Math.max(3, Math.round(pw * 0.5))) / SHOT_S; // a photo's width and a gap per shot
    for (let n = u >= FIRE_S ? shot : shot - 1; n >= 0; n--) {
      const age = t - (n * SHOT_S + FIRE_S);
      const k = Math.min(1, age / EJECT_S);
      const px = Math.round(x1 - pw + (pw + 2) * (1 - (1 - k) * (1 - k)) + drift * age);
      if (px >= W) break;
      photo(n, px, py, pw, ph, x1, cell, w);
    }

    // The body: a lit outline with rounded corners and a faint fill.
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const ex = x === x0 || x === x1;
        const ey = y === y0 || y === y1;
        if (ex && ey) continue;
        cell(red, x, y, ex || ey ? w * 0.9 : w * 0.1);
      }
    // On top: the viewfinder's hump in the middle and the shutter button on the right (down while it fires).
    const hw = Math.max(4, Math.round(bw * 0.34));
    const hx = x0 + Math.floor((bw - hw) / 2);
    for (let r = 1; r <= bump; r++) {
      const inset = r === bump && bump > 1 ? 1 : 0;
      for (let x = hx + inset; x < hx + hw - inset; x++) put(red, side(x), y0 - r, w * 0.9);
    }
    if (!pressed) {
      const bs = Math.max(2, Math.round(bw * 0.12));
      for (let x = x1 - 1 - bs; x < x1 - 1; x++) put(red, side(x), y0 - 1, w * 0.9);
    }
    // The flash window, top left: amber while it fires, fading over 0.4 s.
    const fw = Math.max(2, Math.round(bw * 0.14));
    const fh = Math.max(1, Math.round(bh * 0.16));
    const fv = flash < 0.4 ? 1 - flash / 0.4 : 0;
    for (let y = y0 + 1; y <= y0 + fh; y++)
      for (let x = x0 + 2; x < x0 + 2 + fw; x++) {
        cell(red, x, y, w * 0.45);
        if (fv) cell(amber, x, y, w * fv);
      }
    // The lens: an outer ring, a focus ring that breathes until the shot, glass with a glint; white at the shot.
    const lx = x0 + (bw - 1) / 2;
    const ly = y0 + (bh - 1) / 2 + 0.5;
    const R1 = bh * 0.36;
    const R2 = R1 * (0.6 + (u < FIRE_S && !still ? 0.06 * Math.sin(u * 6) : 0));
    const white = flash < 0.12;
    for (let y = Math.floor(ly - R1 - 1); y <= Math.ceil(ly + R1 + 1); y++)
      for (let x = Math.floor(lx - R1 - 1); x <= Math.ceil(lx + R1 + 1); x++) {
        const d = Math.hypot(x - lx, y - ly);
        if (Math.abs(d - R1) < 0.62) cell(red, x, y, w * 0.95);
        else if (Math.abs(d - R2) < 0.55) cell(red, x, y, w * 0.6);
        else if (d < R2) cell(red, x, y, white ? w : w * 0.14);
      }
    const g = Math.max(1, Math.round(R2 * 0.35));
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) cell(red, Math.round(lx - R2 * 0.45) + x, Math.round(ly - R2 * 0.45) + y, w);

    // The flash: a ring out of the window and a short glow over the stage (once per shot).
    if (!still && flash < 0.1 && fired !== shot) {
      fired = shot;
      drop(side(x0 + 2 + fw / 2), y0 + fh / 2, 2, 1.8);
      for (let y = TOP; y < STG - SPEC; y++) for (let x = 0; x < W; x++) put(amber, x, y, 0.3 * w);
    }
  }

  /** Photo n at column px: a frame with a wider foot and a picture in it; only the part out of the camera. */
  function photo(
    n: number,
    px: number,
    py: number,
    pw: number,
    ph: number,
    behind: number,
    cell: (B: Float32Array, x: number, y: number, v: number) => void,
    w: number,
  ) {
    const foot = ph >= 9 ? 2 : 1;
    const ix0 = px + 1;
    const ix1 = px + pw - 2;
    const iy0 = py + 1;
    const iy1 = py + ph - 1 - foot;
    const lit = (x: number, y: number, v: number) => {
      if (x > behind) cell(red, x, y, v);
    };
    for (let y = py; y < py + ph; y++)
      for (let x = px; x < px + pw; x++) {
        const inside = x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1;
        lit(x, y, inside ? w * 0.08 : w * 0.85);
      }
    const iw = ix1 - ix0 + 1;
    const ih = iy1 - iy0 + 1;
    if (iw < 3 || ih < 3) return;
    const kind = Math.floor(hash(n * 13 + 5) * 3);
    const v = w * 0.8;
    const person = (cx: number, r: number) => {
      // A head and a pair of shoulders, standing on the picture's foot.
      const hy = iy1 - Math.round(ih * 0.42);
      const top = hy + r + 1;
      for (let y = iy0; y <= iy1; y++)
        for (let x = ix0; x <= ix1; x++) {
          const head = Math.hypot(x - cx, y - hy) <= r;
          const body = y >= top && Math.abs(x - cx) <= r * 1.9 * Math.min(1, 0.55 + (y - top) * 0.3);
          if (head || body) lit(x, y, v);
        }
    };
    if (kind === 0) person(ix0 + (iw - 1) / 2, Math.max(1, ih * 0.2));
    else if (kind === 1) {
      // A mountain and the sun.
      const peak = ix0 + Math.round(iw * (0.3 + 0.3 * hash(n)));
      for (let x = ix0; x <= ix1; x++) {
        const hgt = Math.round(ih * 0.65 - Math.abs(x - peak) * 0.9);
        for (let y = 0; y < hgt; y++) lit(x, iy1 - y, v);
      }
      const sr = Math.max(0.6, ih * 0.13);
      const sx = ix1 - sr - 0.5;
      const sy = iy0 + sr + 0.5;
      for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) if (Math.hypot(x - sx, y - sy) <= sr) lit(x, y, v);
    } else {
      const r = Math.max(0.8, ih * 0.15);
      person(ix0 + iw * 0.3, r);
      person(ix0 + iw * 0.72, r);
    }
  }

  // ---- CAPRI's scene (Ahmed, 2026-12-04: animations, not pictures): Capri herself on the radio's side of the
  // wall, after the poster: an angular mask with two ringed eyes, a crown of spikes and a jagged grin, her head
  // tilted like a smirk. She lines up out of loose lights, a digital construct, and chats in the rest of the
  // wall (CONTACT's bubbles): hers in the LED colour, a visitor's in amber. She looks up while she types, talks
  // as her words appear, watches the visitor's bubble, follows the pointer, blinks, and now and then glitches
  // (rows of her face slip sideways, an amber ghost beside them). Reduced motion: still, a thread of four. ----
  const pts: number[] = []; // CAPRI's lit cells this frame: x, y, brightness
  function capri(t: number, w: number, still: boolean) {
    const room = STG - SPEC - 1 - TOP;
    if (room < 7) return;
    // Sizes from the stage's rows: the eyes as big as the room allows, then the grin's teeth (two rows deep
    // when they fit) and how far her jaw drops as she talks.
    const er = Math.max(2, Math.min(6, Math.floor((room - 9) / 2))); // an eye's radius
    const budget = room - 2 * er - 3; // rows left for the mouth
    const th = budget >= 6 ? 2 : 1; // a tooth's depth
    const drop = Math.max(0, Math.min(2, budget - 2 * th - 1));
    const used = 2 * er + 3 + 2 * th + 1 + drop;
    const sep = er + 2; // from the middle of her face to an eye's centre
    const reach = sep + 2 * er + 4; // to a wing's tip
    // On the radio's side with the chat beside her; alone in the middle where it does not fit (a phone).
    const near = Math.max(reach + 1, Math.round(W * 0.16));
    const col = near + reach + 4;
    const chats = W - 2 - col >= 26;
    const cx = chats ? near : Math.round((W - 1) / 2);
    // Centred in the room; on a short stage the brows' tips and the lower lip give way first.
    const ey = TOP + Math.floor((room - used) / 2) + er + 2;
    if (chats) chat(t, w, { x: col, w: W - 2 - col });

    // Where she looks and what her mouth does follow the chat (her own messages are the even ones).
    const msg = Math.floor(t / CHAT_S);
    const u = t - msg * CHAT_S;
    const hers = msg % 2 === 0;
    let look = !hers ? [1, 0.4] : u < CHAT_TYPE_S ? [-0.6, -1] : [0.3, 0.2];
    if (!still && performance.now() - pointer.at < 1500) {
      const px = rtl ? W - 1 - pointer.x : pointer.x;
      look = [Math.max(-1, Math.min(1, (px - cx) / (W / 4))), Math.max(-1, Math.min(1, (pointer.y - ey) / (room / 2)))];
    }
    const talking = !still && hers && u >= CHAT_TYPE_S && u < CHAT_TYPE_S + CHAT_OPEN_S + CHAT_WORDS_S + 0.5;
    const gap = talking ? Math.round(drop * Math.abs(Math.sin(u * 11))) : 0;
    const shut = !still && t % CAPRI_BLINK_S > CAPRI_BLINK_S - 0.14;

    pts.length = 0;
    const dot = (x: number, y: number, v: number) => pts.push(x, y, v);
    const seg = (x0: number, y0: number, x1: number, y1: number, v: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) dot(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), v);
    };
    for (const k of [-1, 1]) {
      const ex = cx + k * sep;
      const y = ey + (k > 0 ? 1 : 0); // her head leans: the right eye a row lower, as on the poster
      // The mask's edge: a brow falling towards the middle and cutting into the eye (her cocky, half-lidded
      // look); it runs on out into a sharp wing that folds back to the eye's side.
      const brow = (o: number) => -er - 1 + (3 * (o + er + 1)) / (2 * er + 1); // o: towards the middle
      seg(ex + k * (er + 1), y + brow(-er - 1), ex - k * er, y + brow(er), 0.85);
      seg(ex + k * (er + 1), y - er - 1, ex + k * (2 * er + 4), y - 1, 0.7);
      seg(ex + k * (2 * er + 4), y - 1, ex + k * (er + 1), y + Math.ceil(er / 2), 0.7);
      if (shut) {
        seg(ex - er, y, ex + er, y, 1);
        continue;
      }
      // The ring, and the pupil inside it with a dark cell between them, both under the brow.
      const pr = Math.max(1, er * 0.45);
      const px = ex + look[0] * Math.max(0, er - pr - 1.1);
      const py = y + look[1] * Math.max(0, er - pr - 1.1);
      for (let yy = -er; yy <= er; yy++)
        for (let xx = -er; xx <= er; xx++) {
          if (yy < brow(-k * xx) + 0.5) continue;
          const d = Math.hypot(xx, yy);
          if (Math.abs(d - er) < 0.62) dot(ex + xx, y + yy, 1);
          else if (d < er - 0.6 && Math.hypot(ex + xx - px, y + yy - py) < pr) dot(ex + xx, y + yy, 1);
        }
    }
    // The grin: sharp teeth with the dark of her mouth between them, the upper and lower rows interlocking,
    // between two dimmer lips; her jaw drops as she talks.
    const gy = ey + er + 3;
    const gb = gy + 2 * th + gap;
    const g0 = cx - sep;
    const g1 = cx + sep + 1;
    const tw = 2 * th + 1; // a tooth's width at its root
    for (let x = g0; x <= g1; x++) {
      dot(x, gy, 0.6);
      dot(x, gb, 0.6);
      const p = (x - g0 + 1) % (2 * tw);
      const lower = p >= tw;
      const depth = th - Math.abs((lower ? p - tw : p) - th) + 1; // 1 … th + 1 … 1 across a tooth
      for (let y = 1; y < depth; y++) dot(x, lower ? gb - y : gy + y, 1);
    }
    for (let y = gy; y <= gb; y++) {
      dot(g0 - 1, y, 0.6);
      dot(g1 + 1, y, 0.6);
    }

    // Drawn: while she glitches, rows slip with an amber ghost.
    const glitch = !still && t > GLITCH_LEN_S && t % GLITCH_S < GLITCH_LEN_S;
    const frame = Math.floor(t * 30);
    const bottom = STG - SPEC - 1;
    for (let i = 0; i < pts.length; i += 3) {
      const y = pts[i + 1];
      const v = pts[i + 2] * w;
      const shift = glitch && hash(frame * 31 + (y >> 1)) < 0.4 ? Math.round((hash(frame * 17 + y) - 0.5) * 8) : 0;
      const x = pts[i] + shift;
      if (y < TOP || y > bottom) continue;
      put(red, side(x), y, v);
      if (shift) put(amber, side(x + 1), y, v * 0.5);
    }
  }

  // ---- JARVIS's scene (Ahmed, 2026-12-04): his second brain as a graph that grows, after Obsidian's graph
  // view. Notes fly in from the radio's side, settle around a few hubs and link to theirs (now and then to a
  // note elsewhere); a new link shines, then dims into the web. Every RECALL_S an amber recall runs along the
  // links: from a note to its hub, along the hubs to another, out to a note there, which rings. Reduced
  // motion: the whole graph, still. ----
  type Note = { x: number; y: number; hub: number; to: number[] };
  let brain: { key: string; hubs: number; notes: Note[] } | null = null;
  /** The graph for this wall: where each note sits and what it links to, the same every time. */
  function brainMap() {
    const key = `${W}|${STG}|${TOP}|${SPEC}`;
    if (brain?.key === key) return brain;
    const room = STG - SPEC - 1 - TOP;
    const cy = TOP + (room - 1) / 2;
    const hubs = Math.max(2, Math.min(6, Math.round(W / 30)));
    const span = W / hubs;
    const ry = Math.max(2, (room - 1) / 2 - 0.5); // a cluster's radius in rows, and across
    const rx = Math.min(span * 0.4, ry * 1.7);
    const notes: Note[] = [];
    for (let h = 0; h < hubs; h++)
      notes.push({
        x: Math.round(span * (h + 0.5) + (hash(h * 5) - 0.5) * span * 0.2),
        y: Math.round(cy + (h % 2 ? 1 : -1) * (0.08 + 0.12 * hash(h * 9 + 1)) * room),
        hub: h,
        to: h ? [h - 1] : [],
      });
    // Each hub's notes stand round it on spokes, a starburst as in Obsidian, in two rings, a bigger cluster
    // wider; they arrive in turns across the hubs, so the whole graph grows at once. Now and then a note links
    // to the cluster before.
    const count = Array.from({ length: hubs }, (_, h) => 6 + Math.floor(hash(h * 7 + 3) * 9));
    const turn = hash(hubs) * Math.PI;
    for (let i = 0; i < Math.max(...count); i++)
      for (let h = 0; h < hubs; h++) {
        if (i >= count[h]) continue;
        const a = turn + h + (Math.PI * 2 * (i + 0.4 * hash(h * 31 + i))) / count[h];
        const r = (i % 2 ? 0.6 : 1) * (0.8 + 0.2 * hash(h * 37 + i)) * (0.6 + (0.4 * (count[h] - 6)) / 8);
        const to = [h];
        if (h && hash(h * 41 + i) < 0.14) {
          const near = notes.filter((p, n) => n >= hubs && p.hub === h - 1);
          if (near.length) to.push(notes.indexOf(near[Math.floor(hash(h * 43 + i) * near.length)]));
        }
        notes.push({
          x: Math.max(0, Math.min(W - 1, Math.round(notes[h].x + Math.cos(a) * rx * r))),
          y: Math.max(TOP, Math.min(TOP + room - 1, Math.round(notes[h].y + Math.sin(a) * ry * r))),
          hub: h,
          to,
        });
      }
    return (brain = { key, hubs, notes });
  }
  let recalled = -1; // the last recall whose note rang
  function graph(sec: number, w: number, still: boolean) {
    const { hubs, notes } = brainMap();
    const born = (n: number) => (n < hubs ? n * HUB_S : hubs * HUB_S + (n - hubs) * NOTE_S);
    const t = sec + born(hubs + FIRST_NOTES);
    const bottom = STG - SPEC - 1;
    const cell = (B: Float32Array, x: number, y: number, v: number) => {
      if (y >= TOP && y <= bottom) put(B, side(x), y, v);
    };
    const T = still ? Infinity : t;
    let shown = 0;
    for (let n = 0; n < notes.length; n++) {
      const p = notes[n];
      const age = T - born(n);
      if (age < 0) {
        // On its way: an amber dot flying in from the radio's side (its fading trail is the amber's decay).
        if (age < -NOTE_FLY_S) break;
        const k = 1 + age / NOTE_FLY_S;
        cell(amber, p.x * (1 - (1 - k) * (1 - k)), p.y, w);
        continue;
      }
      shown = n + 1;
      const v = w * (LINK_DIM + 0.6 * Math.max(0, 1 - age / LINK_FRESH_S));
      for (const m of p.to) {
        const q = notes[m];
        const len = Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y), 1);
        for (let i = 0; i <= len; i++) cell(red, p.x + ((q.x - p.x) * i) / len, p.y + ((q.y - p.y) * i) / len, v);
      }
    }
    // The notes over their links: hubs as a breathing cross, a note as one dot, brighter as it lands.
    for (let n = 0; n < shown; n++) {
      const p = notes[n];
      if (n < hubs) {
        const v = w * (0.85 + 0.15 * Math.sin(t * 2 + n));
        for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) cell(red, p.x + dx, p.y + dy, v);
      } else cell(red, p.x, p.y, w * (T - born(n) < 0.25 ? 1 : 0.7));
    }
    if (still || shown < hubs + 5) return;
    // The recall: its head runs the path in RECALL_RUN_S, leaving an amber trail; the note at its end rings.
    const r = Math.floor(t / RECALL_S);
    const k = (t - r * RECALL_S) / RECALL_RUN_S;
    const a = hubs + Math.floor(hash(r * 19 + 7) * (shown - hubs));
    const b = hubs + Math.floor(hash(r * 23 + 11) * (shown - hubs));
    const path = [a];
    for (let h = notes[a].hub; ; h += h < notes[b].hub ? 1 : -1) {
      path.push(h);
      if (h === notes[b].hub) break;
    }
    path.push(b);
    if (k >= 1) {
      if (recalled !== r) {
        recalled = r;
        drop(side(notes[b].x), notes[b].y, 1.4, 0.9);
      }
      return;
    }
    const seg = (i: number) => Math.max(Math.abs(notes[path[i + 1]].x - notes[path[i]].x), Math.abs(notes[path[i + 1]].y - notes[path[i]].y));
    let left = k * path.slice(1).reduce((sum, _, i) => sum + seg(i), 0);
    for (let i = 0; i < path.length - 1; i++) {
      const L = seg(i);
      if (left <= L) {
        const p = notes[path[i]];
        const q = notes[path[i + 1]];
        const f = L ? left / L : 1;
        cell(amber, p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, w);
        break;
      }
      left -= L;
    }
  }

  // ---- the power sign (Ahmed, 2026-12-03): while the radio waits for its power button, a big LED ⏻ and the
  // words TURN ON stand where the panel was, breathing, and send a faint ring at their brightest. On a phone
  // they stand in the strip (2026-12-09), the one part of the program always on screen under the radio. ----
  let breaths = -1;
  interface SignBox {
    key: string;
    R: number;
    /** The ring and its bar are drawn (a narrow strip has room for the words alone). */
    ring: boolean;
    cx: number;
    cy: number;
    words: DotText | null;
    wx: number;
    wy: number;
  }
  let sign: SignBox | null = null;
  /** Where the sign goes and how big: centred in the panel's area above a line of text (desktop, tablet), or
   * in the strip (phones); TURN ON under it at 2× or 1× where it fits. Computed once per size. */
  function signBox(): SignBox {
    const key = `${W}|${STG}|${TOP}|${SPEC}|${panelRow}|${footRow}`;
    if (sign?.key === key) return sign;
    if (footRow <= panelRow + 8) return (sign = stripSign(key));
    const top = panelRow;
    const bottom = footRow - 7; // room under it for the line of text
    const avail = bottom - top;
    const R = Math.max(3, Math.min(13, Math.round(avail * 0.27)));
    const k = avail >= 2 * R + 1 + 3 * 2 + 14 ? 2 : avail >= 2 * R + 1 + 3 + 7 ? 1 : 0;
    const words = !k ? null : arabic ? arWords(ui.powerWall, k === 2 ? 14 : avail - (2 * R + 1 + 3)) : dotText(ui.powerWall, k);
    const total = 2 * R + 1 + (words ? 3 * k + words.h : 0);
    const cy = top + Math.floor((avail - total) / 2) + R;
    return (sign = { key, R, ring: true, cx: (W - 1) / 2, cy, words, wx: words ? Math.floor((W - words.w) / 2) : 0, wy: cy + R + 1 + 3 * k });
  }
  /** A phone's strip: the sign and TURN ON side by side where both fit (the sign at the start of the line), else
   * TURN ON alone, else the sign alone. The music's rows are free: nothing plays before the power button. */
  function stripSign(key: string): SignBox {
    const avail = STG - TOP;
    const words = arabic ? arWords(ui.powerWall, avail - 2) : dotText(ui.powerWall, 1);
    const R = words ? Math.max(3, Math.floor((words.h - 1) / 2)) : 3;
    const ink = words ? words.w - (arabic ? 0 : 1) : 0; // the LED font's text ends in a blank column
    const pair = 2 * R + 1 + 3 + ink;
    // The bar reaches one row above the ring.
    const cy = TOP + Math.floor((avail - (2 * R + 2)) / 2) + R + 1;
    const wy = words ? cy - Math.floor(words.h / 2) : 0;
    if (words && pair + 4 <= W) {
      const x0 = Math.floor((W - pair) / 2);
      const rtlNow = document.dir === 'rtl';
      return { key, R, ring: true, cx: rtlNow ? x0 + pair - 1 - R : x0 + R, cy, words, wx: rtlNow ? x0 : x0 + 2 * R + 4, wy };
    }
    if (words && ink <= W) return { key, R, ring: false, cx: (W - 1) / 2, cy, words, wx: Math.floor((W - ink) / 2), wy };
    return { key, R, ring: true, cx: (W - 1) / 2, cy, words: null, wx: 0, wy: 0 };
  }
  function powerSign(t: number, still: boolean, bright = false) {
    const { R, ring, cx, cy, words, wx, wy } = signBox();
    const phase = (t / BREATH_S) % 1;
    const v = still || bright ? 1 : 0.6 + 0.4 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
    if (ring) {
      const th = R >= 8 ? 1.1 : 0.6; // the ring's half-thickness
      const gap = 0.62; // radians either side of straight up
      for (let y = Math.floor(cy - R - 2); y <= Math.ceil(cy + R + 2); y++)
        for (let x = Math.floor(cx - R - 2); x <= Math.ceil(cx + R + 2); x++) {
          const dx = x - cx;
          const dy = y - cy;
          if (Math.abs(Math.hypot(dx, dy) - R) < th && Math.abs(Math.atan2(dx, -dy)) > gap) put(red, x, y, v);
        }
      // The bar: from above the ring's top down to just short of the centre, through the gap.
      const bw = R >= 8 ? 2 : 1;
      for (let y = Math.round(cy - R - 1); y <= Math.round(cy - R * 0.2); y++)
        for (let b = 0; b < bw; b++) put(red, Math.round(cx - (bw - 1) / 2) + b, y, v);
    }
    if (words)
      for (let y = 0; y < words.h; y++) for (let x = 0; x < words.w; x++) if (words.m[y * words.w + x]) put(red, wx + x, wy + y, v * 0.9);
    const n = Math.floor(t / BREATH_S + 0.5);
    if (!still && !bright && n !== breaths) {
      breaths = n;
      // cx is where it stands on screen, in either direction (no side()).
      if (t > 0.5) drop(cx, cy, Math.max(1.5, R * 0.3), 1);
    }
  }

  // ---- the hello (Ahmed, 2026-12-03): the power button pressed, the sign flashes and sends a ring, then the
  // goodbye's eyes wake up where it stood, look left and right, blink and smile, while the radio powers on and
  // tunes in; then the smile comes apart into loose lights, which turn in as the station's picture while the
  // panel arrives (2026-12-23; a fade before).
  // Not with reduced motion. ----
  const HELLO_EYES = { open: 0.3, left: [0.4, 0.7], right: [0.78, 1.08], blinks: [[1.16, 1.26]], smile: 1.4, look: [0, 0] };
  const HELLO_PART = [1.75, HELLO_MS / 1000 - FLASH_S]; // the smile comes apart between these times (s into the eyes)
  let flashed = false;
  /** The hello at t (s). Returns how far off the eyes are (MHz), as if the dial were turning them away. */
  function hello(t: number): number {
    if (t < FLASH_S) {
      powerSign(0, false, true);
      if (!flashed) {
        flashed = true;
        const { cx, cy } = signBox();
        drop(cx, cy, 5, 3);
        for (let y = TOP; y < STG - SPEC; y++) for (let x = 0; x < W; x++) put(amber, x, y, 0.25);
      }
      return 0;
    }
    const et = t - FLASH_S;
    eyes(et, signBox().cy, HELLO_EYES);
    const k = Math.max(0, (et - HELLO_PART[0]) / (HELLO_PART[1] - HELLO_PART[0]));
    return -TURN_IN * k * k;
  }

  // ---- billboards: the station's image as an LED halftone, computed once per image and wall size ----
  const billboards = new Map<string, Billboard>();
  // A logo is fitted whole between the stage head and the music's bars; a picture covers the stage.
  const sample = (img: HTMLImageElement, logo: boolean) =>
    logo ? halftone(img, W, STG, { top: TOP, bottom: STG - SPEC - 1 }) : halftone(img, W, STG);
  /** The image as LEDs, or null until it is there; it is asked for only once `wanted`. */
  function billboard(src: string, logo: boolean, wanted: boolean): Float32Array | null {
    let b = billboards.get(src);
    if (!b) {
      if (!wanted) return null;
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      const entry: Billboard = { img, ok: null, size: '', v: null };
      const done = (ok: boolean) => {
        entry.ok = ok;
        // Sample the image now, in its own task, so no animation frame pays for it (only a resize does).
        if (ok && N) {
          entry.v = sample(img, logo);
          entry.size = `${W}x${STG}x${TOP}x${SPEC}`;
        }
        // Too late for the dial to turn it in: it turns in on its own.
        if (ok && s.locked?.billboard === src) turnIn(performance.now());
        dirty = true;
        wake();
      };
      img.decode().then(() => done(true), () => done(false));
      billboards.set(src, (b = entry));
    }
    if (!b.ok) return null;
    const size = `${W}x${STG}x${TOP}x${SPEC}`;
    if (b.size !== size) {
      b.v = sample(b.img, logo);
      b.size = size;
    }
    return b.v;
  }

  /** The picture on the stage. A rolling one (ELANCER, JAWLA), `sec` seconds into its roll, slides on down out of the
   * wall and comes round again (src/lib/roll.ts), an amber line at its leading edge; else it stands in place. */
  function drawBillboard(v: Float32Array, w: number, sec: number | null) {
    const r = sec === null ? { off: 0, entering: false } : rollAt(sec, STG);
    if (!r) return;
    for (let y = Math.max(0, r.off); y < Math.min(STG, STG + r.off); y++)
      for (let x = 0; x < W; x++) {
        const b = v[(y - r.off) * W + x];
        if (b > 0.12) put(red, x, y, b * w);
      }
    const edge = r.off + STG - 1;
    if (r.entering && edge >= 0 && edge < STG) for (let x = 0; x < W; x++) put(amber, x, edge, w * 0.9);
  }

  // ---- between stations, among the cloud's loose lights: random specks, and flickering columns where the
  // neighbours sit (±2 MHz) ----
  function noise(n: number) {
    if (n <= 0.02) return;
    const specks = s.reduceMotion ? 180 : 50; // a still frame has no cloud to fill the gap
    for (let i = 0; i < specks * n; i++) put(air, rnd() * W, rnd() * STG, 0.2 + rnd() * 0.5 * n);
    for (const st of s.stations) {
      const x = ((st.freq - s.f + 2) / 4) * W;
      if (x >= 0 && x < W) for (let y = 0; y < STG; y++) if (rnd() < 0.5) put(air, x, y, (s.reduceMotion ? 0.7 : 0.4) * n);
    }
  }

  // ---- the wall's surface (src/lib/waves.ts): the pointer draws a wake along its way, a press on empty wall
  // drops a stone, and the signal and the music's bass come in from the radio's side ----
  /** Drops something `r` LEDs wide on the surface, to the measure of the stage: a phone's shallow strip would be
   * all wave, and no picture. */
  function drop(x: number, y: number, r: number, force: number) {
    const calm = Math.min(1, STG / BASIN);
    waves?.drop(x, y, Math.max(1.2, r * calm), force * calm * calm);
  }
  const fromRadio = ([r, force]: number[], share = 1) => drop(document.dir === 'rtl' ? W - 1 : 0, STG * 0.45, r, force * share);
  const wet = () => !s.reduceMotion && !!W && visible;
  program.addEventListener(
    'pointermove',
    (e) => {
      if (!wet()) return;
      const b = box.getBoundingClientRect();
      const now = performance.now();
      const x = (e.clientX - b.left) / P;
      const y = (e.clientY - b.top) / P;
      pointer = { x, y, at: now };
      // A pointer that comes back after a while (or from outside) starts a new wake where it is.
      if (!wakeFrom || now - wakeFrom.at > 200) wakeFrom = { x, y, at: now };
      const dx = x - wakeFrom.x;
      const dy = y - wakeFrom.y;
      const steps = Math.floor(Math.hypot(dx, dy) / WAKE_STEP);
      wakeFrom.at = now;
      if (!steps) return;
      for (let i = 1; i <= Math.min(steps, 24); i++) drop(wakeFrom.x + (dx * i) / steps, wakeFrom.y + (dy * i) / steps, WAKE[0], WAKE[1]);
      wakeFrom = { x, y, at: now };
      wake();
    },
    { passive: true },
  );
  program.addEventListener('pointerdown', (e) => {
    if (!wet() || (e.target as Element | null)?.closest?.('a, button, input, [tabindex], .panel')) return;
    const b = box.getBoundingClientRect();
    drop((e.clientX - b.left) / P, (e.clientY - b.top) / P, PRESS[0], PRESS[1]);
    wake();
  });
  /** The music's bass pushes the surface from the radio's side, harder the more it stands out. */
  function kick(now: number) {
    const b = s.audio.bins.length ? (s.audio.bins[0] + s.audio.bins[1]) / 510 : 0;
    const over = b - bass;
    bass += over * 0.12;
    if (over < KICK_RISE || now - kickAt < KICK_GAP_MS) return;
    kickAt = now;
    fromRadio(KICK, Math.min(1, over / 0.25));
  }

  // ---- the music (Ahmed, 2026-12-02): an equaliser along the stage's last SPEC rows. Bars two LEDs wide, a
  // gap between them, mirrored about the middle: the bass in the centre, the treble out to both edges. Each
  // bar rises from the floor towards its own band's recent peak, so the whole strip moves, the quiet treble
  // as much as the bass. The top LED of a bar is brighter; falling bars fade out over a few frames. ----
  const peaks = new Float32Array(SPECTRUM_BINS); // each band's recent peak, decaying (and never below PEAK_MIN)
  function spectrum() {
    const bins = s.audio.bins;
    if (bins.length < SPECTRUM_BINS) return;
    for (let i = 0; i < SPECTRUM_BINS; i++) peaks[i] = Math.max(bins[i], peaks[i] * PEAK_DECAY, PEAK_MIN);
    const bars = Math.floor((W + 1) / 3);
    for (let b = 0; b < bars; b++) {
      const d = Math.abs(b + 0.5 - bars / 2) / (bars / 2); // 0 in the middle, 1 at the edges
      const i = Math.min(SPECTRUM_BINS - 1, Math.floor(Math.pow(d, 1.2) * SPECTRUM_BINS));
      const h = Math.max(0, Math.min(SPEC, Math.round(Math.pow(bins[i] / peaks[i], 2.2) * SPEC)));
      for (let y = 0; y < h; y++) {
        const v = y === h - 1 ? SPECTRUM_TOP : SPECTRUM_V;
        put(airAmber, b * 3, STG - 1 - y, v);
        put(airAmber, b * 3 + 1, STG - 1 - y, v);
      }
    }
  }



  // ---- the goodbye (Ahmed, 2026-12-01): at the end of the dial a pair of LED eyes opens, looks around (and
  // at the pointer), blinks and smiles; then the words "THANKS FOR TUNING IN", "HOPE TO SEE YOU AGAIN", each
  // held still where it fits the wall, else scrolled once. All between the stage head and the music's bars;
  // on a desktop or tablet the stage runs down to the footer there, as the panel steps aside (2026-12-02):
  // the eyes stop at EYES_MAX rows, and the words take the largest size that fits, broken into lines.
  // Reduced motion: the eyes open and still, then the words that fit, still. ----
  type Line = DotText & { x0: number; y0: number };
  type Words = { lines: Line[]; scroll: boolean; dur: number };
  let bye: { key: string; words: Words[] } | null = null;
  /** Words broken at spaces into lines at most maxW LEDs wide at size k, or null when a word alone is wider. */
  function wrap(text: string, k: number, maxW: number): DotText[] | null {
    const lines: DotText[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (dotText(next, k).w <= maxW) line = next;
      else {
        if (!line || dotText(word, k).w > maxW) return null;
        lines.push(dotText(line, k));
        line = word;
      }
    }
    if (line) lines.push(dotText(line, k));
    return lines;
  }
  function byeWords(still: boolean) {
    const key = `${W}|${STG}|${TOP}|${SPEC}|${still}`;
    if (bye?.key !== key) {
      const room = STG - SPEC - 1 - TOP;
      const words = ui.goodbyeWall.map((text): Words => {
        // Arabic: each half whole on one line, at the tallest size that fits; else it comes in from the left.
        if (arabic) {
          for (const rows of [21, 14, 11]) {
            const d = arWords(text, rows);
            if (!d || d.h !== rows || d.h > room || d.w > W - (rows > 11 ? 24 : 4)) continue;
            const line = { ...d, x0: Math.floor((W - d.w) / 2), y0: TOP + Math.floor((room - d.h) / 2) };
            return { lines: [line], scroll: false, dur: WORDS_HOLD_S };
          }
          const d = arWords(text, 0, true)!;
          const y0 = Math.max(0, TOP + Math.floor((room - d.h) / 2));
          return { lines: [{ ...d, x0: -d.w, y0 }], scroll: true, dur: still ? 0 : (d.w + W) / WORDS_SPEED };
        }
        // The largest size whose lines fit the room and the width; at 1× a single line may scroll instead.
        for (let k = 3; k >= 1; k--) {
          const lines = wrap(text, k, W - (k > 1 ? 24 : 4));
          if (!lines) continue;
          const gap = 3 * k;
          const total = lines.reduce((sum, d) => sum + d.h, 0) + gap * (lines.length - 1);
          if (total > room) continue;
          let y = TOP + Math.floor((room - total) / 2);
          const placed = lines.map((d) => {
            const at = { ...d, x0: Math.floor((W - d.w) / 2), y0: y };
            y += d.h + gap;
            return at;
          });
          return { lines: placed, scroll: false, dur: WORDS_HOLD_S };
        }
        const d = dotText(text, 1);
        const y0 = Math.max(0, TOP + Math.floor((room - d.h) / 2));
        return { lines: [{ ...d, x0: W, y0 }], scroll: true, dur: still ? 0 : (d.w + W) / WORDS_SPEED };
      });
      bye = { key, words };
    }
    return bye.words;
  }
  /** How long the goodbye lasts, in s. */
  const byeLength = (still: boolean) => byeWords(still).reduce((sum, d) => sum + d.dur, EYES_S);
  /**
   * The goodbye at time t (s) since it began; false once it is over. Before it begins (t < 0, the pause
   * between two goodbyes) the wall stays dark. With reduced motion the last words that fit stay on.
   */
  function goodbye(t: number, still: boolean): boolean {
    if (t < 0) return true;
    if (t < EYES_S) {
      eyes(still ? 1 : t);
      return true;
    }
    let u = t - EYES_S;
    const words = byeWords(still);
    const draw = (w: Words, shift: number) => {
      for (const d of w.lines)
        for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (d.m[y * d.w + x]) put(red, d.x0 + shift + x, d.y0 + y, 1);
    };
    for (const w of words) {
      if (u < w.dur) {
        draw(w, w.scroll ? Math.round((arabic ? u : -u) * WORDS_SPEED) : 0);
        return true;
      }
      u -= w.dur;
    }
    const last = still ? words.findLast((w) => w.dur > 0) : undefined;
    if (last) draw(last, 0);
    return !!last;
  }
  /** The goodbye's timeline (s): open, look left, look right, at the pointer, blink, smile. */
  const BYE_EYES = { open: 0.45, left: [0.7, 1.4], right: [1.6, 2.3], blinks: [[2.45, 2.6], [3.4, 3.55]], smile: 3.75, look: [2.4, 3.5] };
  /** Two lit, rounded eyes with a dark glint, centred on the stage (or on row cyAt); at t (s) into timeline T,
   * at brightness v. */
  function eyes(t: number, cyAt?: number, T = BYE_EYES, v = 1) {
    const room = STG - SPEC - 1 - TOP;
    const eh = Math.max(4, Math.min(EYES_MAX, Math.round(room * 0.82), cyAt === undefined ? Infinity : Math.round(signBox().R * 2.2)));
    const ew = Math.max(3, Math.round(eh * 0.7));
    const gap = Math.max(3, Math.round(ew * 1.1));
    const cy = cyAt ?? TOP + (room - 1) / 2;
    // Open from a line, then look left, right and at the pointer (when it moved lately), blink twice, smile.
    const open = Math.min(1, t / T.open);
    let lx = t > T.left[0] && t < T.left[1] ? -1 : t > T.right[0] && t < T.right[1] ? 1 : 0;
    let ly = 0;
    if (t > T.look[0] && t < T.look[1] && performance.now() - pointer.at < 1500) {
      lx = Math.max(-1, Math.min(1, (pointer.x - W / 2) / (W / 3)));
      ly = Math.max(-1, Math.min(1, (pointer.y - cy) / Math.max(4, room)));
    }
    const blink = T.blinks.some(([a, b]) => t > a && t < b);
    const smile = t >= T.smile;
    const dx = Math.round(lx * ew * 0.45);
    const dy = Math.round(ly * room * 0.08);
    for (const side of [-1, 1]) {
      const ex = Math.round(W / 2 + side * (gap / 2 + ew / 2) - ew / 2) + dx;
      if (smile) {
        // A happy arc, like ^: the top of a ring, two LEDs thick (one on a small wall).
        const R = ew / 2;
        const th = Math.max(eh > 8 ? 2 : 1, Math.round(eh / 9));
        for (let c = 0; c < ew; c++) {
          const u = c + 0.5 - R;
          const top = Math.round(cy - Math.sqrt(Math.max(0, R * R - u * u)) * 0.9 + R * 0.35);
          for (let k = 0; k < th; k++) put(red, ex + c, top + k, v);
        }
        continue;
      }
      const h = blink ? 1 : Math.max(1, Math.round(eh * open));
      const top = Math.round(cy - h / 2) + dy;
      const r = Math.min(Math.max(2, Math.round(ew / 5)), Math.floor(Math.min(ew, h) / 3)); // corner radius in cells
      const glint = h >= 6 ? Math.max(1, Math.round(ew / 5)) : 0;
      // The glint: a dark square near the top, towards the middle of the face.
      const gx = side < 0 ? ew - 1 - glint - 1 : 1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < ew; x++) {
          const cxr = x < r ? r - x : x >= ew - r ? x - (ew - 1 - r) : 0;
          const cyr = y < r ? r - y : y >= h - r ? y - (h - 1 - r) : 0;
          if (cxr * cxr + cyr * cyr > r * r) continue;
          if (glint && x >= gx && x < gx + glint && y >= 1 && y < 1 + glint) continue;
          put(red, ex + x, top + y, v);
        }
    }
  }

  // ---- the hidden station (Ahmed, 2026-12-07): its line in Morse. A small lamp at the far end of the wall blinks it,
  // and a tape runs out of the lamp to the left like a ticker, recording every mark, each letter in LED dots under
  // its marks once it has come through, so the line reads left to right (never mirrored: the letters are Latin).
  // Timed from the lock (src/lib/morse.ts), like the panel and the speaker. The lamp stays small (at most 11 × 11
  // LEDs) so its blinking never flashes a large part of the screen. ----
  let tape: { key: string; tl: Timeline; glyphs: (DotText | null)[] } | null = null;
  function morseTape(units: number, w: number) {
    const text = s.near.morse ?? '';
    const room = STG - SPEC - 1 - TOP;
    const k = room >= 20 ? 2 : 1; // the letters' size; a unit of time is 3 LEDs of tape at 2×, 2 at 1×
    const key = `${text}|${k}`;
    if (tape?.key !== key) tape = { key, tl: timeline(text), glyphs: [...text].map((ch) => (ch === ' ' ? null : dotText(ch, k))) };
    const { tl, glyphs } = tape;
    const cpu = k + 1;
    const bar = k + 1; // the tape's rows
    const block = bar + (k + 1) + 7 * k; // tape, gap, letters
    const y0 = TOP + Math.max(0, Math.floor((room - block) / 2));
    const glyphY = y0 + bar + k + 1;
    const R = Math.min(5, Math.floor((block - 1) / 2));
    const cx = W - 3 - R;
    const cy = y0 + Math.floor(block / 2);
    const x1 = cx - R - 4; // where the tape comes out of the lamp: now
    const at = (u: number) => x1 - (units - u) * cpu; // the tape's column for a moment of the line
    // Before the lock (the dial coming near): the lamp's rim and the empty tape only.
    const now = units >= 0 ? morseAt(tl, units) : null;

    // The lamp: lit while the key is down, else its rim, faint.
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d > R + 0.3) continue;
        put(red, cx + x, cy + y, now?.key ? w : d > R - 0.8 ? w * 0.28 : 0);
      }
    // The tape's edge, faint, so it shows before the first mark.
    for (let x = 0; x <= x1; x++) put(red, x, y0 + bar, w * 0.12);

    // Every pass so far, newest first, until the tape has run off the wall.
    for (let p = now ? now.pass : -1; p >= 0; p--) {
      const base = p * tl.length;
      if (at(base + tl.message) < 0) break;
      for (const m of tl.marks) {
        const a = base + m.at;
        if (a >= units) break;
        const e = Math.min(a + m.len, units);
        for (let x = Math.max(0, Math.round(at(a))); x < Math.min(x1 + 1, Math.round(at(e))); x++)
          for (let y = 0; y < bar; y++) put(red, x, y0 + y, w);
      }
      tl.spans.forEach((sp, i) => {
        const g = glyphs[i];
        if (!sp || !g || base + sp.end > units) return;
        const left = Math.round(at(base + (sp.at + sp.end) / 2) - g.w / 2);
        if (left + g.w < 0) return;
        for (let y = 0; y < g.h; y++)
          for (let x = 0; x < g.w; x++) if (g.m[y * g.w + x] && left + x <= x1) put(red, left + x, glyphY + y, w * 0.9);
      });
    }
  }

  // ---- power-up (main.ts): only a band of the stage shows, opening from one bright line across its middle;
  // its edges are lit full, and leave a fading trace as they move out ----
  function opening(k: number) {
    const e = 1 - Math.pow(1 - k, 3);
    const mid = (STG - 1) / 2;
    const half = e * (STG / 2 + 0.5);
    const lo = Math.round(mid - half);
    const hi = Math.round(mid + half);
    for (let y = 0; y < H; y++) {
      if (y >= lo && y <= hi && y < STG) continue;
      for (const B of [red, amber, air, airAmber]) B.fill(0, y * W, (y + 1) * W);
    }
    const v = 1 - 0.4 * e;
    for (let x = 0; x < W; x++) {
      put(air, x, lo, v);
      put(air, x, hi, v);
    }
  }

  // ---- one picture of the signal into the buffers ----
  function compose(time: number, now: number, still: boolean) {
    rtl = document.dir === 'rtl';
    const st = s.near;
    // The dial turns the picture (cloud.ts), so with motion a scene is always drawn whole; the still frame dims it.
    const weight = s.locked ? 1 : s.strength * 0.6;
    const w = still ? weight : 1;
    // The image starts loading as the dial approaches; until it is ready the band animation stands in.
    const bb = st.billboard ? billboard(st.billboard, !!st.logo, s.strength > 0) : null;
    const helloT = (now - s.helloAt) / 1000;
    if (s.waiting) return powerSign(time, still);
    if (!still && helloT < HELLO_MS / 1000) return turn(hello(helloT));
    // A scene waits at its beginning until its station locks.
    const sec = fresh ? 0 : time - sceneAt;
    if (s.end) {
      // The goodbye stands in for the band animation; once over, it plays again after a pause.
      if (byeAt >= 0 && !goodbye((now - byeAt) / 1000, still)) byeAt = now + BYE_PAUSE_MS;
    } else if (bb && (s.locked || !still)) drawBillboard(bb, w, still || fresh || !st.roll ? null : (now - rollAtMs) / 1000);
    else if (st.scene === 'camera') camera(still ? STILL_CAMERA_S : sec, w, still);
    else if (st.scene === 'capri') capri(still ? STILL_T[4] : sec, w, still);
    else if (st.scene === 'jarvis') graph(sec, w, still);
    else if (st.scene === 'morse') morseTape((still ? !s.locked : fresh) ? -1 : still ? stillUnits(timeline(st.morse ?? '')) : (now - s.lockAt) / MORSE.unitMs, w);
    else bands[st.row](time, w);
    noise(s.locked || s.end ? 0 : 1 - weight);
    if (still) return;
    const k = Math.min(1, Math.max(0, (now - turnInAt) / ARRIVE_MS));
    turn((s.end ? END : st.freq) - s.f + TURN_IN * (1 - k) ** 3);
    if (s.audio.playing) {
      spectrum();
      kick(now);
    }
  }

  /** The picture turns in without the dial: from TURN_IN off, over ARRIVE_MS. */
  function turnIn(now: number) {
    turnInAt = now;
    turnedAt = TURN_IN;
  }

  /** Turns the stage's picture into its cloud, its station `u` MHz up the dial; on the station it is the picture. */
  function turn(u: number) {
    cloudy = Math.abs(u) > CLOUD.still;
    if (cloudy && cloud) {
      loose.fill(0, 0, STG * W);
      looseAmber.fill(0, 0, STG * W);
      drawCloud(cloud, red, loose, looseAmber, STG, u, turnedAt);
      drawCloud(cloud, amber, looseAmber, looseAmber, STG, u, turnedAt);
    }
    turnedAt = u;
  }

  /** The cell whose light shows at x, y where the surface slopes by dx, dy. */
  function bent(x: number, y: number, dx: number, dy: number): number {
    const sx = x + Math.max(-BEND_MAX, Math.min(BEND_MAX, Math.round(dx * BEND)));
    const sy = y + Math.max(-BEND_MAX, Math.min(BEND_MAX, Math.round(dy * BEND)));
    return Math.max(0, Math.min(STG - 1, sy)) * W + Math.max(0, Math.min(W - 1, sx));
  }

  // ---- buffers to canvas: the picture, bent by the surface, under what is in the air; amber over red, alpha =
  // brightness; uploaded only when a pixel changed ----
  function paint(rows = H) {
    if (!image) return;
    const z = waves?.live ? waves.z : null;
    // Below the stage a picture is not a cloud (its rows are few and faint there): it goes as its station does.
    const below = cloudy ? Math.max(0, 1 - Math.abs(turnedAt) / CLOUD.soft) : 1;
    const picture = cloudy ? loose : red;
    const pictureAmber = cloudy ? looseAmber : amber;
    let changed = false;
    for (let y = 0, i = 0; y < rows; y++) {
      const stage = y < STG;
      const bends = z !== null && !cloudy && y > 0 && y < STG - 1;
      for (let x = 0; x < W; x++, i++) {
        let r: number;
        let a: number;
        if (stage) {
          let j = i;
          if (bends && x > 0 && x < W - 1) {
            const dx = z![i + 1] - z![i - 1];
            const dy = z![i + W] - z![i - W];
            if (dx > FLAT || dx < -FLAT || dy > FLAT || dy < -FLAT) j = bent(x, y, dx, dy);
          }
          r = picture[j];
          a = pictureAmber[j];
          if (air[i] > r) r = air[i];
          if (airAmber[i] > a) a = airAmber[i];
          if (z) {
            const h = z[i];
            // A trough dims the picture; a crest brightens it, and lights the dark LEDs beside it.
            if (h < 0) {
              const dim = Math.max(0.35, 1 + h * TROUGH);
              r *= dim;
              a *= dim;
            } else if (h > CREST_FROM) {
              if (r > OFF && a <= OFF) r = Math.min(1, r + h);
              else a = Math.max(a, Math.min(CREST_MAX, (h - CREST_FROM) * CREST));
            }
          }
        } else {
          r = red[i] * below;
          a = amber[i] * below;
        }
        const px = a > OFF ? (alpha(a) | AMBER) >>> 0 : r > OFF ? (alpha(r) | LIT) >>> 0 : 0;
        if (px !== pixels[i]) {
          pixels[i] = px;
          changed = true;
        }
      }
    }
    if (changed) ctx!.putImageData(image, 0, 0);
  }

  return function render(_dt: number, now: number): boolean {
    if (pending) {
      applySize(pending);
      pending = null;
    }
    if (!N) return false;

    if (motion !== !s.reduceMotion) {
      motion = !s.reduceMotion;
      if (N) (waves = createWaves(W, H)).resize(STG);
      dirty = true;
    }
    // A new song's colour: glide to it (at once with reduced motion).
    if (s.lit !== litHex) {
      litHex = s.lit;
      litFrom = lit;
      litTo = rgbOf(litHex);
      glideAt = now;
    }
    let gliding = false;
    if (glideAt >= 0) {
      const k = s.reduceMotion ? 1 : Math.min(1, (now - glideAt) / GLIDE_MS);
      const e = 1 - (1 - k) * (1 - k);
      lit = litFrom.map((c, i) => Math.round(c + (litTo[i] - c) * e)) as typeof lit;
      LIT = packed(lit);
      dirty = true;
      gliding = k < 1;
      if (!gliding) glideAt = -1;
    }

    // The signal arrives from the radio's side of the wall (the right side in a right-to-left page), on a
    // lock and at the end of the dial, where the goodbye begins.
    const arrive = () => motion && visible && fromRadio(ARRIVAL);
    if (s.locked !== locked) {
      locked = s.locked;
      if (locked) arrive();
    }
    // Another picture on the wall: the hello, a station's, the goodbye. A station's scene and roll begin when it
    // locks; after the hello its picture turns in on its own, as the panel arrives (main.ts, data-arrive).
    const greeting = motion && now - s.helloAt < HELLO_MS;
    const id = greeting ? HELLO_ID : s.end ? END_ID : s.near.id;
    if (id !== shown) {
      turnedAt = greeting ? 0 : (s.end ? END : s.near.freq) - s.f;
      if (shown === HELLO_ID) turnIn(now);
      shown = id;
      fresh = true;
      fired = -1;
    }
    if (fresh && s.locked && !greeting) {
      fresh = false;
      sceneAt = t;
      rollAtMs = now - ROLL.in * 1000; // it stands in place already
    }
    const fullNow = s.end || s.waiting || now - s.helloAt < HELLO_MS;
    if (fullNow !== full) {
      full = fullNow;
      setStage();
      dirty = true;
    }
    if (s.end !== end) {
      end = s.end;
      byeAt = end ? now : -1;
      bye = null;
      dirty = true;
      if (end) arrive();
    }
    if (!visible) return false;

    if (!motion) {
      // One still frame for this station (or this spot on the dial), redrawn only when it changes.
      // During the goodbye, a new still frame for the eyes and for each half of the words; then the last stays.
      const bt = byeAt >= 0 ? (now - byeAt) / 1000 : -1;
      const total = byeAt >= 0 ? byeLength(true) : 0;
      const phase = bt < 0 ? -1 : bt >= total ? 'held' : bt < EYES_S ? 0 : 1 + Math.floor((bt - EYES_S) / WORDS_HOLD_S);
      const key = `${s.near.id}|${s.locked ? 'locked' : s.f.toFixed(2)}|${phase}|${s.waiting}`;
      if (key === stillKey && !dirty) return false;
      stillKey = key;
      dirty = false;
      for (const B of [red, amber, air, airAmber]) B.fill(0);
      cloudy = false;
      rnd = seeded(7);
      compose(STILL_T[s.near.row], now, true);
      rnd = Math.random;
      paint();
      // During the goodbye, wake again when its next still frame is due (and no frames in between).
      if (byeAt >= 0 && bt >= 0 && bt < total) {
        const next = bt < EYES_S ? EYES_S : EYES_S + (Math.floor((bt - EYES_S) / WORDS_HOLD_S) + 1) * WORDS_HOLD_S;
        setTimeout(wake, (Math.min(next, total) - bt) * 1000 + 30);
      }
      return gliding;
    }
    stillKey = '';

    // About 30 fps; the loop keeps running for the other modules in between.
    if (now - drawnAt < MIN_GAP_MS) return true;
    const step = Math.min(100, now - drawnAt);
    drawnAt = now;
    t += step / 1000;

    // Everything fades out over a few frames, except the ME words, the scenes, CONTACT's and CAPRI's bubbles
    // (both colours) and the goodbye: they are redrawn whole every frame, so a letter, a bubble or an eye that
    // moves on leaves no trail of dim dots (the stage's rows above the music's bars). JARVIS's amber flights
    // and recalls keep their fading trails. What is in the air always fades.
    const d = Math.pow(DECAY, step / FRAME_MS);
    const rows = (STG - SPEC) * W;
    const chatting = (s.near.row === 4 || s.near.scene === 'capri') && !s.end;
    const crisp = ((s.near.row === 0 || chatting) && !s.near.billboard) || s.near.scene || s.near.roll || byeAt >= 0 || s.waiting || now - s.helloAt < HELLO_MS ? rows : 0;
    const crispAmber = chatting ? rows : 0;
    if (!s.near.scene && (s.near.row === 2 || s.near.row === 3)) deep = DEEP_FRAMES;
    else if (deep > 0) deep--;
    const reach = deep > 0 ? H : STG;
    for (let i = 0; i < reach * W; i++) {
      const r = i < crisp ? 0 : red[i] * d;
      const a = i < crispAmber ? 0 : amber[i] * d;
      red[i] = r < 0.01 ? 0 : r;
      amber[i] = a < 0.01 ? 0 : a;
    }
    // The air is the stage's: below it there is neither static nor music.
    for (let i = 0; i < STG * W; i++) {
      air[i] = air[i] < 0.02 ? 0 : air[i] * d;
      airAmber[i] = airAmber[i] < 0.02 ? 0 : airAmber[i] * d;
    }
    waves?.step(step);
    cloudy = false;
    compose(t, now, false);
    if (now - s.wakeAt < WAKE_MS && now - s.helloAt >= HELLO_MS) opening(Math.max(0, now - s.wakeAt) / WAKE_MS);
    paint(reach);
    return true;
  };
}

/** RGB as a packed pixel without its alpha (little-endian ABGR). */
const packed = ([r, g, b]: number[]) => (b << 16) | (g << 8) | r;

/** Brightness as the alpha byte of a packed pixel. */
const alpha = (v: number) => (v >= 1 ? 255 : (v * 255 + 0.5) | 0) << 24;

/**
 * An image as LED brightness at W × S cells. A picture: luminance^1.4, cropped to cover, a little above
 * centre. A logo (`fit`): drawn whole and centred between rows top and bottom, lit by its coverage (alpha),
 * so its shape shows at full brightness in the LED colour whatever its own colour.
 */
function halftone(img: HTMLImageElement, W: number, S: number, fit?: { top: number; bottom: number }): Float32Array {
  const v = new Float32Array(W * S);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x || !img.naturalWidth) return v;
  const room = fit ? Math.max(1, fit.bottom - fit.top) : S;
  const r = fit ? Math.min(W / img.naturalWidth, room / img.naturalHeight) : Math.max(W / img.naturalWidth, S / img.naturalHeight);
  const w = img.naturalWidth * r;
  const h = img.naturalHeight * r;
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, (W - w) / 2, fit ? fit.top + (room - h) / 2 : (S - h) / 2.6, w, h);
  const d = x.getImageData(0, 0, W, S).data;
  for (let i = 0; i < v.length; i++)
    v[i] = fit ? d[i * 4 + 3] / 255 : Math.pow((d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255, 1.4);
  return v;
}

/** Small deterministic random source, so a still frame looks the same every time it is drawn. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let z = a;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}
