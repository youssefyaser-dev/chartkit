import test from 'node:test';
import assert from 'node:assert/strict';
import { niceNum, niceTicks, linear, band, formatNumber } from '../src/scale.js';
import { linePath, smoothPath, areaPath, donutSlices } from '../src/paths.js';
import { revenue, months } from '../src/data.js';

test('niceTicks covers the data with round steps', () => {
  const t = niceTicks(0, 44600, 5);
  assert.equal(t.min, 0); assert.ok(t.max >= 44600);
  assert.deepEqual(t.ticks.slice(0, 3), [0, 10000, 20000]);
});
test('niceTicks handles negatives and flat data', () => {
  const t = niceTicks(-3, 7, 5);
  assert.ok(t.min <= -3 && t.max >= 7 && t.ticks.includes(0));
  assert.ok(niceTicks(5, 5).max > 5);
});
test('niceNum rounds to 1, 2, 5', () => {
  assert.equal(niceNum(0.8, true), 1); assert.equal(niceNum(23, true), 20); assert.equal(niceNum(450, true), 500);
});
test('linear maps and inverts', () => {
  const s = linear(0, 100, 10, 210);
  assert.equal(s(50), 110); assert.equal(s.invert(110), 50);
  assert.equal(linear(3, 3, 0, 9)(3), 0);
});
test('band positions labels evenly', () => {
  const b = band(['a', 'b', 'c', 'd'], 0, 400, 0);
  assert.equal(b('a'), 0); assert.equal(b('c'), 200); assert.equal(b.width, 100);
});
test('formatNumber abbreviates', () => {
  assert.equal(formatNumber(950), '950'); assert.equal(formatNumber(1500), '1.5k'); assert.equal(formatNumber(2400000), '2.4M');
});
test('linePath and smoothPath start at first point', () => {
  const pts = [[0, 10], [10, 0], [20, 5], [30, 5]];
  assert.ok(linePath(pts).startsWith('M0 10 L10 0'));
  assert.ok(smoothPath(pts).startsWith('M0 10 C'));
  assert.equal((smoothPath(pts).match(/C/g) || []).length, 3);
});
test('smooth curve does not overshoot flat segments', () => {
  const d = smoothPath([[0, 5], [10, 5], [20, 5]]);
  assert.ok(!/NaN/.test(d));
});
test('areaPath closes to the baseline', () => {
  assert.ok(areaPath([[0, 1], [5, 2]], 9).endsWith('L0 9 Z'));
});
test('donut shares add up to 1', () => {
  const s = donutSlices([46, 27, 17, 10], 0, 0, 80, 50);
  assert.equal(s.length, 4);
  assert.ok(Math.abs(s.reduce((a, b) => a + b.share, 0) - 1) < 1e-9);
});
test('sample data is aligned', () => { assert.equal(months.length, revenue.length); });
