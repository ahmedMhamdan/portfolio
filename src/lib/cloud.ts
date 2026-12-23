// The LED wall's picture as a cloud of lights (2026-12-23). Every lit dot of a station's picture hangs at its own
// depth in front of the wall or behind it, placed on the line from the eye through its cell, so the cloud reads as
// the picture from one spot only: the station's own frequency. The dial turns the cloud. A little off the station
// the dots slide apart by their depth, further off they are loose lights streaming past, and the next station's
// cloud turns in and lines up. Nothing here runs on a clock: the cloud stands where the dial stands, so turning the
// knob slowly takes a picture apart and puts it together by hand.
// Pure math on brightness buffers (one float per LED), unit tested in cloud.test.ts; src/scripts/wall.ts draws it.

export const CLOUD = {
  turn: 1.45, // radians: how far the cloud turns away, far from its station (nearly edge-on)
  soft: 0.3, // MHz over which it does most of that turning
  tilt: 0.14, // of the turn, also about the horizontal axis, so the dots leave their rows
  depth: 0.32, // of the wall's width: the deepest dot, either side of the wall
  eye: 1.2, // of the wall's width: the eye's distance from the wall
  slide: 0.24, // of the wall's width per MHz: the cloud comes in from its station's side of the dial
  thin: 0.17, // MHz over which most of the dots go out, until only the loose lights between stations are left:
  loose: 0.035, // that share of the stage, however full the picture was, with the dark between them
  dim: 0.3, // how much of its light a dot loses far from its station
  streak: 9, // LEDs: the longest streak a moving dot leaves in one frame
  spark: 1.6, // a dot this many times nearer than on its station flares amber
  still: 0.0015, // MHz: nearer than this the cloud is the picture itself
} as const;

export interface Cloud {
  w: number;
  h: number;
  /** Per cell: its depth in LEDs (negative: in front of the wall), and when it goes out as the station recedes. */
  z: Float32Array;
  last: Float32Array;
  /** Room for the numbers of the cells a picture lights. */
  lit: Int32Array;
}

/** 0..1 from a cell's number, the same every time. */
function hash(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** The depths of a wall w × h LEDs. */
export function createCloud(w: number, h: number): Cloud {
  const z = new Float32Array(w * h);
  const last = new Float32Array(w * h);
  for (let i = 0; i < z.length; i++) {
    z[i] = (hash(i * 2 + 1) * 2 - 1) * CLOUD.depth * w;
    last[i] = hash(i * 2 + 2);
  }
  return { w, h, z, last, lit: new Int32Array(w * h) };
}

export interface View {
  sin: number;
  cos: number;
  tiltSin: number;
  tiltCos: number;
  slide: number;
  /** The share still lit of the dots that go out on the way, and every dot's light. */
  keep: number;
  light: number;
}

/** The cloud's pose when its station is `u` MHz up the dial (negative: down). */
export function viewAt(u: number, w: number): View {
  const turn = CLOUD.turn * Math.tanh(u / CLOUD.soft);
  const keep = Math.exp(-((Math.abs(u) / CLOUD.thin) ** 1.5));
  return {
    sin: Math.sin(turn),
    cos: Math.cos(turn),
    tiltSin: Math.sin(turn * CLOUD.tilt),
    tiltCos: Math.cos(turn * CLOUD.tilt),
    slide: u * CLOUD.slide * w,
    keep,
    light: 1 - CLOUD.dim * (1 - keep),
  };
}

/** Where a dot stands: its cell from the wall's middle (dx, dy) and its depth z, seen in pose v. Writes column, row
 *  (from the middle) and how much nearer it is than on its station (1 there) into out. */
export function place(out: Float32Array, dx: number, dy: number, z: number, v: View, w: number): void {
  const eye = CLOUD.eye * w;
  const ray = 1 + z / eye; // on the line from the eye through its cell, so at rest it covers that cell
  const x = dx * ray;
  const y = dy * ray;
  const x1 = x * v.cos + z * v.sin;
  const z1 = z * v.cos - x * v.sin;
  const y2 = y * v.tiltCos - z1 * v.tiltSin;
  const z2 = z1 * v.tiltCos + y * v.tiltSin;
  const near = eye / Math.max(eye * 0.2, eye + z2);
  out[0] = (x1 + v.slide) * near;
  out[1] = y2 * near;
  out[2] = near * ray;
}

const a = new Float32Array(3);
const b = new Float32Array(3);

/**
 * Draws the picture `src` (its first `rows` rows) as its cloud with the station `u` MHz away, into `dst`, keeping
 * the brighter value; the nearest dots flare in `spark`. Each dot leaves a streak from where it stood at `from` MHz
 * (the frame before).
 */
export function drawCloud(c: Cloud, src: Float32Array, dst: Float32Array, spark: Float32Array, rows: number, u: number, from: number): void {
  const { w, z, last, lit } = c;
  const cells = rows * w;
  let count = 0;
  for (let i = 0; i < cells; i++) if (src[i] > 0.05) lit[count++] = i;
  if (!count) return;
  const v = viewAt(u, w);
  const v0 = viewAt(from, w);
  const cx = (w - 1) / 2;
  const cy = (rows - 1) / 2;
  const loose = Math.min(1, (CLOUD.loose * cells) / count);
  const keep = loose + (1 - loose) * v.keep;
  for (let n = 0; n < count; n++) {
    const i = lit[n];
    if (last[i] > keep) continue;
    const dx = (i % w) - cx;
    const dy = ((i / w) | 0) - cy;
    place(a, dx, dy, z[i], v, w);
    place(b, dx, dy, z[i], v0, w);
    // Nearer dots shine brighter, as lights do; on its station (near = 1) a dot has the picture's own light.
    const light = src[i] * v.light * Math.min(1.25, 0.4 + 0.6 * a[2]);
    const buf = a[2] > CLOUD.spark ? spark : dst;
    let mx = b[0] - a[0];
    let my = b[1] - a[1];
    const len = Math.max(Math.abs(mx), Math.abs(my));
    const tail = Math.min(CLOUD.streak, Math.round(len));
    if (tail > 0) {
      mx /= len;
      my /= len;
    }
    for (let k = 0; k <= tail; k++) {
      const x = Math.round(cx + a[0] + mx * k);
      const y = Math.round(cy + a[1] + my * k);
      if (x < 0 || y < 0 || x >= w || y >= rows) continue;
      const val = Math.min(1, light * (1 - k / (tail + 1)));
      const at = y * w + x;
      if (val > buf[at]) buf[at] = val;
    }
  }
}
