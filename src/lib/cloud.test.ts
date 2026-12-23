import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLOUD, createCloud, drawCloud, place, viewAt } from './cloud.ts';

const W = 140;
const ROWS = 26;
const cloud = createCloud(W, ROWS);
/** A picture with edges to lose: a frame and a bar. */
const picture = () => {
  const p = new Float32Array(W * ROWS);
  for (let y = 5; y < 20; y++) for (let x = 40; x < 100; x++) if (x < 43 || x > 96 || y < 7 || y > 17 || (y > 10 && y < 13)) p[y * W + x] = 1;
  return p;
};
const draw = (u: number, from = u) => {
  const dst = new Float32Array(W * ROWS);
  const spark = new Float32Array(W * ROWS);
  drawCloud(cloud, picture(), dst, spark, ROWS, u, from);
  return { dst, spark };
};
/** The share of the picture's dots that stand lit in their own cells. */
const inPlace = (u: number) => {
  const { dst } = draw(u);
  const p = picture();
  const home = [...p.keys()].filter((i) => p[i]);
  return home.filter((i) => dst[i] > 0.05).length / home.length;
};

test('on its station the cloud is the picture, dot for dot', () => {
  const { dst, spark } = draw(0);
  const p = picture();
  dst.forEach((v, i) => assert.ok(Math.abs(v - p[i]) < 1e-5));
  assert.ok(spark.every((v) => v === 0));
});

test('every depth covers its own cell from the station, whatever the depth', () => {
  const out = new Float32Array(3);
  for (const z of [-40, -7, 0, 12, 44]) {
    place(out, 33, -9, z, viewAt(0, W), W);
    assert.ok(Math.abs(out[0] - 33) < 1e-3 && Math.abs(out[1] + 9) < 1e-3);
  }
});

test('the picture comes apart as the dial leaves it, and is gone before the next station takes over', () => {
  const near = inPlace(0.01);
  const lock = inPlace(0.06);
  const far = inPlace(0.4);
  assert.ok(near > 0.5, `almost tuned: ${near}`);
  assert.ok(lock < near && lock > far, `at the lock window: ${lock}`);
  assert.ok(far < 0.15, `between stations: ${far}`);
});

test('it goes the other way on the other side of the station', () => {
  const out = new Float32Array(3);
  place(out, 0, 0, 20, viewAt(0.1, W), W);
  const right = out[0];
  place(out, 0, 0, 20, viewAt(-0.1, W), W);
  assert.ok(right > 0 && out[0] < 0);
});

test('between stations a few loose lights are left, however full the picture was', () => {
  const lit = (src: Float32Array, u: number) => {
    const dst = new Float32Array(W * ROWS);
    drawCloud(cloud, src, dst, dst, ROWS, u, u);
    return dst.reduce((n, v) => n + (v > 0 ? 1 : 0), 0);
  };
  assert.ok(lit(picture(), 0.05) > lit(picture(), 0.2) && lit(picture(), 0.2) > lit(picture(), 0.5));
  const most = CLOUD.loose * W * ROWS * 1.3;
  for (const src of [picture(), new Float32Array(W * ROWS).fill(1)]) {
    const n = lit(src, 0.7);
    assert.ok(n > 10 && n < most, `${n} of at most ${most}`);
  }
});

test('a moving dot leaves a streak no longer than the limit, a still one none', () => {
  const one = new Float32Array(W * ROWS);
  one[13 * W + 70] = 1;
  const count = (u: number, from: number) => {
    const dst = new Float32Array(W * ROWS);
    drawCloud(cloud, one, dst, dst, ROWS, u, from);
    return dst.reduce((n, v) => n + (v > 0 ? 1 : 0), 0);
  };
  assert.equal(count(0.02, 0.02), 1);
  assert.ok(count(0.02, 0.6) > 1 && count(0.02, 0.6) <= CLOUD.streak + 1);
});
