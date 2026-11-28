// Scales and "nice" tick generation for charts.
export function niceNum(range, round) {
  const exp = Math.floor(Math.log10(range)), f = range / 10 ** exp;
  let nf;
  if (round) nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
  else nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nf * 10 ** exp;
}
export function niceTicks(min, max, count = 5) {
  if (min === max) { max = min + 1; }
  const range = niceNum(max - min, false), step = niceNum(range / (count - 1), true);
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10));
  return { ticks, min: lo, max: hi, step };
}
export function linear(d0, d1, r0, r1) {
  const f = (v) => (d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0));
  f.invert = (p) => (r1 === r0 ? d0 : d0 + ((p - r0) / (r1 - r0)) * (d1 - d0));
  return f;
}
export function band(labels, r0, r1, padding = 0.25) {
  const n = labels.length, step = (r1 - r0) / n, bw = step * (1 - padding);
  const f = (l) => r0 + labels.indexOf(l) * step + (step - bw) / 2;
  f.width = bw; return f;
}
export function formatNumber(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return +(v / 1e9).toFixed(1) + 'B';
  if (a >= 1e6) return +(v / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return +(v / 1e3).toFixed(1) + 'k';
  return String(+v.toFixed(2));
}
