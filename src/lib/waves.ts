// The LED wall's surface (2026-12-23): real waves instead of drawn circles. One height per LED, moved by the wave
// equation, so rings spread, cross, add up and come back off the wall's edges on their own. src/scripts/wall.ts
// drops things in (the pointer, a press, the signal arriving, the music's bass) and draws what the surface does: a
// crest lights the dark LEDs, and the picture bends where the surface slopes.
// Pure math, unit tested in waves.test.ts.

export const WAVES = {
  speed: 45, // LEDs per second
  stepsPerSec: 90, // half an LED per step: well inside what the equation keeps stable (0.7)
  keep: 0.982, // of its height a wave has left after one step
  quiet: 0.018, // lower than this everywhere, nothing of it shows: the surface is still
} as const;

export interface Waves {
  w: number;
  /** The rows in use, from the top: the basin the waves run in and bounce about. */
  h: number;
  /** The surface's height per LED, 0 at rest. Read it again after step(): the buffers take turns. */
  z: Float32Array<ArrayBuffer>;
  /** Something still moves. */
  live: boolean;
  /** Drops something `r` LEDs wide at column x, row y: a push of `force` in the middle, drawn from the ring round it
   *  (so the surface as a whole stays level). */
  drop(x: number, y: number, r: number, force: number): void;
  /** Moves the surface on by `ms`. */
  step(ms: number): void;
  /** Makes the basin `rows` rows deep; what lay under them is gone. */
  resize(rows: number): void;
}

export function createWaves(w: number, rows: number): Waves {
  let was = new Float32Array(w * rows);
  let next = new Float32Array(w * rows);
  let owed = 0;
  const c2 = (WAVES.speed / WAVES.stepsPerSec) ** 2;
  // The wave equation, one LED on: its height now, one step ago, and its four neighbours' together.
  const own = (2 - 4 * c2) * WAVES.keep;
  const pull = c2 * WAVES.keep;
  const move = (here: number, before: number, round: number) => own * here - WAVES.keep * before + pull * round;

  const waves: Waves = {
    w,
    h: rows,
    z: new Float32Array(w * rows),
    live: false,
    drop(x, y, r, force) {
      const reach = Math.ceil(r * 3);
      const { z, h } = waves;
      for (let j = Math.max(0, Math.round(y) - reach); j <= Math.min(h - 1, Math.round(y) + reach); j++)
        for (let i = Math.max(0, Math.round(x) - reach); i <= Math.min(w - 1, Math.round(x) + reach); i++) {
          const d = ((i - x) ** 2 + (j - y) ** 2) / (2 * r * r);
          const v = force * (1 - d) * Math.exp(-d);
          z[j * w + i] += v;
          was[j * w + i] += v; // set down at rest, not thrown
        }
      waves.live = true;
    },
    step(ms) {
      const { h } = waves;
      if (!waves.live || w < 3 || h < 3) return;
      owed = Math.min(6, owed + (ms / 1000) * WAVES.stepsPerSec);
      if (owed < 1) return;
      for (; owed >= 1; owed--) {
        const { z } = waves;
        for (let y = 0; y < h; y++) {
          // Past an edge the surface is level with the edge itself: waves bounce off it.
          const row = y * w;
          const up = y > 0 ? -w : 0;
          const down = y < h - 1 ? w : 0;
          const end = row + w - 1;
          next[row] = move(z[row], was[row], z[row] + z[row + 1] + z[row + up] + z[row + down]);
          for (let i = row + 1; i < end; i++) next[i] = move(z[i], was[i], z[i - 1] + z[i + 1] + z[i + up] + z[i + down]);
          next[end] = move(z[end], was[end], z[end - 1] + z[end] + z[end + up] + z[end + down]);
        }
        [was, waves.z, next] = [z, next, was];
      }
      let top = 0;
      for (let i = 0; i < w * h; i++) top = Math.max(top, Math.abs(waves.z[i]));
      if (top < WAVES.quiet) {
        was.fill(0);
        waves.z.fill(0);
        waves.live = false;
        owed = 0;
      }
    },
    resize(h) {
      waves.h = Math.min(rows, h);
      for (const b of [was, waves.z, next]) b.fill(0, w * waves.h);
    },
  };
  return waves;
}
