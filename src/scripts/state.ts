// The one state object. The tuner writes the signal once per frame; the player and the audio write
// `audio`; every other module only reads it.
import { lineOf, type PageDots, type StationInfo } from '../lib/dial';
import { RADIO_COLOR, SOUND } from '../lib/sound';

/** The hello after the power button (wall.ts draws it; main.ts keeps the panel out of the way meanwhile), ms.
 * 2.4 s since 2026-12-04 (was 2.1), so the smile is seen before the eyes fade. */
export const HELLO_MS = 2400;
/** After the hello, how long the station's picture takes to turn in on the wall (wall.ts) while the panel arrives, ms. */
export const ARRIVE_MS = 800;

export interface AudioState {
  /** The Web Audio graph exists (made when the music first plays or DIAL FX is pressed, never before). */
  ready: boolean;
  /** The music is playing. */
  playing: boolean;
  /** DIAL FX: static, whistle, filters and the lock click follow the dial. */
  fx: boolean;
  /** 0..1, as the visitor set it (the music may still be fading in to it). */
  volume: number;
  /** performance.now() of the last turn of the volume by hand: the LCD shows the level for a moment. */
  volumeAt: number;
  /** Music level 0..1 for the speaker cone (0 with reduced motion). */
  level: number;
  /** Analyser bins 0..255, low to high, for the wall's spectrum (empty until the graph exists). */
  bins: Uint8Array<ArrayBuffer>;
}

export interface RadioState {
  /** All stations in dial order. */
  stations: StationInfo[];
  /** An Arabic page: the words the LCD and the LED wall spell in dots (src/build/arabic.ts). */
  dots?: PageDots;
  /** Frequency on the dial (MHz) and where it is heading. */
  f: number;
  target: number;
  /** The knob is being dragged: f follows the hand directly. */
  dragging: boolean;
  /** performance.now() of the last tuning input (AFC waits for the dial to rest). */
  lastMove: number;

  // Derived by the tuner each frame.
  near: StationInfo;
  /** MHz from f to the nearest station. */
  dist: number;
  /** 0..1 */
  strength: number;
  /** Station inside the lock window this frame, or null between stations. */
  locked: StationInfo | null;
  /** performance.now() when the dial last locked onto a station: the hidden station's Morse counts from here, so
   *  the wall, the panel and the speaker keep step (src/lib/morse.ts). */
  lockAt: number;
  /** The dial is locked on the end of the dial (src/lib/dial.ts, END), past the last station: the goodbye. */
  end: boolean;
  /** AFC lamp. */
  afc: boolean;
  /** Band row under the needle, 0–4. */
  row: number;
  /** Line of the dial scale under the needle, 0–5 (WORK is printed on two lines; src/lib/dial.ts, LINES). */
  line: number;
  /** MHz the dial moved this frame (drives the antenna). */
  df: number;
  /** Station the dial has come to rest on; its page is the one in the address bar. */
  current: StationInfo;

  reduceMotion: boolean;
  /** The page just opened and the radio is tuning in to its station (main.ts). */
  booting: boolean;
  /** Switched off, waiting for the power button (the first page of a visit, main.ts). */
  waiting: boolean;
  /** performance.now() when the power button was pressed: the wall's hello plays (-Infinity: none). */
  helloAt: number;
  /** performance.now() when the radio switched on with the full power-up: the wall opens from a line. */
  wakeAt: number;
  /** The LED colour (hex): the playing song's, or the radio's red. The wall and the static draw with it. */
  lit: string;

  audio: AudioState;
}

export function createState(stations: StationInfo[], currentId: string, reduceMotion: boolean): RadioState {
  const current = stations.find((s) => s.id === currentId) ?? stations[0];
  return {
    stations,
    f: current.freq,
    target: current.freq,
    dragging: false,
    lastMove: 0,
    near: current,
    dist: 0,
    strength: 1,
    locked: current,
    lockAt: performance.now(),
    end: false,
    afc: false,
    row: current.row,
    line: lineOf(current.freq),
    df: 0,
    current,
    reduceMotion,
    booting: false,
    waiting: false,
    helloAt: -Infinity,
    wakeAt: -Infinity,
    lit: RADIO_COLOR.lit,
    audio: { ready: false, playing: false, fx: false, volume: SOUND.volume, volumeAt: -Infinity, level: 0, bins: new Uint8Array(0) },
  };
}

/** Required element inside `root`; a missing hook stops the script and leaves the static page working. */
export function need<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Radio: missing ${selector}`);
  return el;
}
