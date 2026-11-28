import { niceTicks, linear, band, formatNumber } from './src/scale.js';
import { smoothPath, areaPath, donutSlices } from './src/paths.js';
import { months, revenue, orders, channels } from './src/data.js';

const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const COL = ['var(--a)', 'var(--b)', 'var(--c)', 'var(--d)'];
let metric = 'rev';
const money = (v) => '$' + v.toLocaleString('en-US');
const series = () => (metric === 'rev' ? revenue : orders);
const fmt = (v) => (metric === 'rev' ? '$' + formatNumber(v) : formatNumber(v));

function kpis() {
  const r = revenue, o = orders, tot = r.reduce((a, b) => a + b, 0), ord = o.reduce((a, b) => a + b, 0);
  const g = (a) => ((a[11] - a[0]) / a[0]) * 100;
  const items = [['Revenue', money(tot), g(r)], ['Orders', ord.toLocaleString('en-US'), g(o)], ['Avg order', '$' + (tot / ord).toFixed(2), ((r[11] / o[11]) / (r[0] / o[0]) - 1) * 100], ['Best month', months[r.indexOf(Math.max(...r))], null]];
  $('kpis').innerHTML = items.map(([l, v, d]) => `<div class="kpi"><span>${l}</span><b>${v}</b>${d === null ? '<em class="up">Peak of the year</em>' : `<em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${d.toFixed(1)}% since Jan</em>`}</div>`).join('');
}

function line() {
  const data = series(), W = 1100, H = 320, m = { l: 52, r: 16, t: 14, b: 30 };
  const t = niceTicks(0, Math.max(...data), 5), x = linear(0, data.length - 1, m.l, W - m.r), y = linear(t.min, t.max, H - m.b, m.t);
  const pts = data.map((v, i) => [x(i), y(v)]);
  let s = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".38"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient><linearGradient id="stroke" x1="0" x2="1"><stop offset="0" stop-color="var(--a)"/><stop offset="1" stop-color="var(--b)"/></linearGradient></defs>`;
  for (const v of t.ticks) s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 10}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  months.forEach((l, i) => (s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${l}</text>`));
  s += `<path d="${areaPath(pts, y(t.min))}" fill="url(#fill)"/><path d="${smoothPath(pts)}" fill="none" stroke="url(#stroke)" stroke-width="3.2" stroke-linecap="round"/>`;
  s += `<line id="cx" class="gl" y1="${m.t}" y2="${H - m.b}" x1="-10" x2="-10" stroke-dasharray="4 4" style="stroke:var(--mut)"/><circle id="dot" r="6" cx="-20" cy="0" fill="var(--bg)" stroke="var(--a)" stroke-width="3"/>`;
  s += `<rect id="hit" x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H}" fill="transparent"/></svg>`;
  $('line').innerHTML = s;
  const svg = $('line').firstChild, hit = svg.querySelector('#hit'), tip = $('tip');
  hit.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(data.length - 1, Math.round(x.invert(px))));
    svg.querySelector('#cx').setAttribute('x1', x(i)); svg.querySelector('#cx').setAttribute('x2', x(i));
    svg.querySelector('#dot').setAttribute('cx', x(i)); svg.querySelector('#dot').setAttribute('cy', y(data[i]));
    tip.innerHTML = `${months[i]}<b>${metric === 'rev' ? money(data[i]) : data[i] + ' orders'}</b>`;
    tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY - 50 + 'px'; tip.style.opacity = 1; tip.style.transform = 'none';
  });
  hit.addEventListener('pointerleave', () => { tip.style.opacity = 0; svg.querySelector('#cx').setAttribute('x1', -10); svg.querySelector('#cx').setAttribute('x2', -10); svg.querySelector('#dot').setAttribute('cx', -20); });
  $('t1').textContent = (metric === 'rev' ? 'Revenue' : 'Orders') + ' by month';
  const d = ((data[11] - data[0]) / data[0]) * 100; $('delta').textContent = `+${d.toFixed(0)}% Jan to Dec`;
}

function bars() {
  const W = 520, H = 250, m = { l: 40, r: 6, t: 10, b: 26 }, t = niceTicks(0, Math.max(...orders), 4);
  const bx = band(months, m.l, W - m.r, 0.3), y = linear(t.min, t.max, H - m.b, m.t);
  let s = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)"/><stop offset="1" stop-color="var(--a)"/></linearGradient></defs>`;
  for (const v of t.ticks) s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${formatNumber(v)}</text>`;
  months.forEach((l, i) => { const h = y(t.min) - y(orders[i]); s += `<rect class="bar" x="${bx(l)}" y="${y(orders[i])}" width="${bx.width}" height="${h}" rx="5" fill="url(#bg)"><title>${l}: ${orders[i]} orders</title></rect><text x="${bx(l) + bx.width / 2}" y="${H - 8}" text-anchor="middle">${l[0]}</text>`; });
  $('bars').innerHTML = s + '</svg>';
}

function donut() {
  const vals = channels.map((c) => c[1]), sl = donutSlices(vals, 110, 110, 100, 66);
  let s = `<svg viewBox="0 0 220 220" style="max-width:240px;margin:0 auto">`;
  sl.forEach((p, i) => (s += `<path class="bar" d="${p.d}" fill="${COL[i]}"><title>${channels[i][0]} ${vals[i]}%</title></path>`));
  s += `<text x="110" y="108" text-anchor="middle" style="fill:var(--ink);font:700 26px Inter,system-ui,sans-serif">${vals[0]}%</text><text x="110" y="128" text-anchor="middle">${channels[0][0]}</text></svg>`;
  $('donut').innerHTML = s;
  $('leg').innerHTML = channels.map((c, i) => `<li><i style="background:${COL[i]}"></i>${c[0]}<b>${c[1]}%</b></li>`).join('');
}

document.querySelectorAll('#seg button').forEach((b) => (b.onclick = () => { metric = b.dataset.m; document.querySelectorAll('#seg button').forEach((x) => x.classList.toggle('on', x === b)); line(); }));
$('theme').onclick = () => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; };
kpis(); line(); bars(); donut(); window.__ready = true;
