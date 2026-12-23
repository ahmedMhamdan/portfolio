import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WAVES, createWaves } from './waves.ts';

const FRAME = 1000 / 30;
const run = (w: ReturnType<typeof createWaves>, sec: number) => {
  for (let t = 0; t < sec * 1000; t += FRAME) w.step(FRAME);
};

test('at rest it costs nothing and stays flat', () => {
  const w = createWaves(80, 40);
  run(w, 1);
  assert.equal(w.live, false);
  assert.ok(w.z.every((v) => v === 0));
});

test('a ring spreads at the set speed', () => {
  const w = createWaves(161, 161);
  w.drop(80, 80, 2, 1);
  run(w, 1);
  let at = 0;
  let top = 0;
  for (let x = 80; x < 161; x++) {
    const v = Math.abs(w.z[80 * 161 + x]);
    if (v > top) [top, at] = [v, x - 80];
  }
  // The front runs at the set speed; the crest follows it by about the drop's own width.
  assert.ok(at > WAVES.speed - 8 && at <= WAVES.speed, `crest at ${at}`);
});

test('it is the same in every direction (a ring, not a diamond)', () => {
  const w = createWaves(101, 101);
  w.drop(50, 50, 2.5, 1);
  run(w, 0.4);
  assert.ok(Math.abs(w.z[50 * 101 + 68] - w.z[68 * 101 + 50]) < 1e-6);
  const straight = Math.max(...Array.from({ length: 45 }, (_, r) => Math.abs(w.z[50 * 101 + 50 + r])).slice(8));
  const slant = Math.max(...Array.from({ length: 32 }, (_, r) => Math.abs(w.z[(50 + r) * 101 + 50 + r])).slice(6));
  assert.ok(Math.abs(straight - slant) / straight < 0.25, `${straight} and ${slant}`);
});

test('it bounces off the edges, never blows up, and comes to rest', () => {
  const w = createWaves(60, 20);
  w.drop(2, 10, 3, 1.6);
  for (let i = 0; i < 60; i++) {
    w.drop(30, 10, 1.5, 0.3); // a pointer held busy over one spot
    w.step(FRAME);
    assert.ok(w.z.every((v) => Math.abs(v) < 12));
  }
  run(w, 8);
  assert.equal(w.live, false);
  assert.ok(w.z.every((v) => v === 0));
});

test('a long pause (a hidden tab) does not make it catch up', () => {
  const w = createWaves(60, 20);
  w.drop(30, 10, 2, 1);
  const t0 = performance.now();
  w.step(60_000);
  assert.ok(performance.now() - t0 < 50);
  assert.ok(w.live);
});

test('waves stay in a shallower basin, and bounce off its floor', () => {
  const w = createWaves(60, 40);
  w.drop(30, 30, 3, 1);
  w.resize(12);
  assert.ok(w.z.subarray(12 * 60).every((v) => v === 0));
  w.drop(30, 6, 2, 1);
  run(w, 0.3);
  assert.ok(w.z.subarray(0, 12 * 60).some((v) => v !== 0));
  assert.ok(w.z.subarray(12 * 60).every((v) => v === 0));
});
