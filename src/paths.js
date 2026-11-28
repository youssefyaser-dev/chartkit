// SVG path builders: straight, smooth (monotone cubic) lines, areas and donut arcs.
const f = (n) => +n.toFixed(2);
export function linePath(pts) { return pts.map(([x, y], i) => (i ? 'L' : 'M') + f(x) + ' ' + f(y)).join(' '); }
export function smoothPath(pts) {
  const n = pts.length;
  if (n < 3) return linePath(pts);
  const dx = [], m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1); }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${f(pts[i][0] + h)} ${f(pts[i][1] + t[i] * h)} ${f(pts[i + 1][0] - h)} ${f(pts[i + 1][1] - t[i + 1] * h)} ${f(pts[i + 1][0])} ${f(pts[i + 1][1])}`;
  }
  return d;
}
export function areaPath(pts, baseY, smooth = true) {
  const top = smooth ? smoothPath(pts) : linePath(pts);
  return `${top} L${f(pts[pts.length - 1][0])} ${f(baseY)} L${f(pts[0][0])} ${f(baseY)} Z`;
}
export function donutSlices(values, cx, cy, r, inner) {
  const total = values.reduce((a, b) => a + b, 0) || 1;
  let a0 = -Math.PI / 2;
  return values.map((v) => {
    const sweep = (v / total) * Math.PI * 2 - 0.02, a1 = a0 + Math.max(sweep, 0);
    const p = (rad, a) => [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    const [x0, y0] = p(r, a0), [x1, y1] = p(r, a1), [x2, y2] = p(inner, a1), [x3, y3] = p(inner, a0);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d = `M${f(x0)} ${f(y0)} A${r} ${r} 0 ${large} 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${inner} ${inner} 0 ${large} 0 ${f(x3)} ${f(y3)} Z`;
    const share = v / total; a0 += (v / total) * Math.PI * 2;
    return { d, share };
  });
}
