// Мебель, декор и комнаты. Всё рисуется кодом, координаты в единицах пола (8 = одна плитка).
'use strict';
const _dot = (u, v, x, y, r) => (u - x) ** 2 + (v - y) ** 2 <= r * r;
const screenTex = (seed, bg = '#10202a', cs = ['#5fe08a', '#ffd23f', '#7fd0ff', '#ff7a7a']) => (u, v) => {
  if (v < 1 || u < 1) return bg; if (v % 2) return bg;
  const n = (v * 7 + seed * 5) % 11, len = 3 + ((v * 13 + seed * 7) % 9), ind = (v + seed) % 4;
  return u > ind && u < ind + len && (u + n) % 4 ? cs[(v + seed) % cs.length] : bg;
};
const wood = (c, s = 6) => (u, v) => Math.floor(v) % s === 0 ? dark(c, .22) : (Math.floor(u) * 7 + Math.floor(v / s) * 31) % 29 === 0 ? dark(c, .12) : c;

// Полка: Rick Owens и Balenciaga, рисунок пары 8 пикселей в ширину
const KP = { K: '#1c1118', G: '#5a5464', W: '#fff6e6', S: '#d8d0c4', R: '#e5262d', B: '#2f7de1', Y: '#ffd23f', L: '#a89cb0', O: '#ff8a1f' };
const KICKS = [
  { id: 'low', b: 'Rick Owens', n: 'Low', px: ['.KKK.........', '.KKKKW.......', '.KKKWKKW.....', '.KWKKWKKKK...', '.KKKKKKKWWWWW', 'WWWWWWWWWWWWW', 'WWWWWWWWWWWWW', 'W.W.W.W.W.W.W'] },
  { id: 'speed', b: 'Balenciaga', n: 'Speed', px: ['.KKKKK.......', '.KKKKK.......', '.KKKKKK......', '.KKKKKKK.....', '.KKWWWWKKK...', '.KKKKKKKKKKK.', '.KKKKKKKKKKKK', 'WWWWWWWWWWWWW', '.WWWW..WWWWW.'] },
  { id: 'vintage', b: 'Rick Owens', n: 'Vintage', px: ['.GGG.........', '.GSGGW.......', '.GGGWGGW.....', '.GSGGWGGGG...', '.GGSSSGGGGGGG', 'SSSSSSSSSSSSS', 'WWWWWWWWWWWWW', '.WWWWWWWWWWW.'] },
  { id: 'triple', b: 'Balenciaga', n: 'Triple S', px: ['.LLL.........', '.LSSLL.......', '.LSBSSLL.....', '.SLBBSSRL....', '.SSLBSSRSLL..', '.LSSLLSSSSLLL', '.LLLLLLLLLLLL', 'WWWWWWWWWWWWW', 'RLLRRLLRRLLRR', 'WWWWWWWWWWWWW'] },
  { id: 'geo', b: 'Rick Owens', n: 'Geobasket', px: ['.KKKWW.......', '.KKKKWW......', '.KWKKKWK.....', '.KWWKKKWK....', '.KKWWKKKWK...', '.KKKWWKKKKKK.', '.KKKKWWWKKKKK', 'WWWWWWWWWWWWW', 'WWWWWWWWWWWWW', 'SSSSSSSSSSSS.'] },
  { id: 'xl', b: 'Balenciaga', n: '3XL', px: ['.WWW.........', '.WYWSW.......', '.WYYWSSW.....', '.SWYYWSSWR...', '.WSWYYWSSRR..', '.RRWWWWSSSRRR', 'WWWWWWWWWWWWW', 'KWWKWWKWWKWWK', 'WWWWWWWWWWWWW', '.KK.KK.KK.KK.'] }
];

// «Атомная прачечная» как в жизни: синяя этикетка, жёлтые пузатые буквы, посередине барабан стиралки с оптической иллюзией
const AP = { b: '#3f86d0', y: '#f2e02c', n: '#1c2a5e', d: '#2a5ea0' };
// Этикетка «Атомной прачечной» по настоящей: синий фон, пузатые жёлтые буквы огибают барабан
function apArt(x, w, h, kind) {
 const Y = '#f2e02c', B = '#3f86d0', N = '#1c3f8f', K = '#0b1230', W = '#f6f3ea', T = Math.PI * 2;
 // Буквы на сетке 24x24: две буквы на точку, заглавная = точка изгиба
 const G = { А: 'davaTmyypyPqmqJqjyayFm meOgolklKg', Т: 'aayayhReqlQstyfyIsilHeah', О: 'UaYfYtUyEyAtAfEa OfPmOtKtJmKf', М: 'baiamkqaxaWmyyrySprknxlxhkGphyayCm', Н: 'aakakgKjmjOjogoayaWmyyoyosOpmpKpkskyayCm', П: 'aayaWmyyoyPqplPimiJijlJqkyayCm', Р: 'aaoaYayiYqpqmqLunyayCm lfPfpiPlll', Я: 'yayypyPrnrLrkyayFtfpAoaiAaka nfJfjiJlnl', Ч: 'aakakgKjmjOjogoayaWmyymyOunpArah', Е: 'aaxaxgNemhLkukuoLomrNuysyyayCm' };
 const tag = kind === 'tag', small = tag && w < 11;
 const k = small ? .4 : tag ? .5 : w / 48; // неровность краски
 let seed = 1;
 const rnd = () => { const n = Math.sin(seed++ * 91.7) * 4375.85; return n - Math.floor(n); };
 const fill = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill('evenodd'); };
 // Обводит букву через изгиб, край рваный, как у печати
 const trace = (g, map, nubs) => {
  const p = g.match(/../g).map(q => [q.toLowerCase().charCodeAt(0) - 97, q.charCodeAt(1) - 97, q < 'a']), n = p.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let a = p[0][2] ? mid(p[n - 1], p[0]) : p[0], go = 'moveTo';
  for (let j = p[0][2] ? 0 : 1, m = 0; m < n; m++, j++) {
   const q = p[j % n], r = p[(j + 1) % n], z = !q[2] ? q : r[2] ? mid(q, r) : (m++, j++, r), c = q[2] ? q : mid(a, z);
   const A = map(a), Z = map(z), d = Math.round(Math.hypot(A[0] - Z[0], A[1] - Z[1]) / k / .5) + 1;
   for (let o = 0; o < d; o++) {
    const f = o / d, e = 1 - f, P = map([0, 1].map(y => a[y] * e * e + c[y] * 2 * f * e + z[y] * f * f));
    const s = rnd(), t = rnd(), J = (nubs ? .13 : .07) * k, X = P[0] + (s - .5) * J, V = P[1] + (t - .5) * J;
    x[go](X, V); go = 'lineTo';
    if (nubs && s > .968) nubs.push([X, V, (.13 + t * .1) * k]);
   }
   a = z;
  }
  x.closePath();
 };
 // a word squeezed between two edges; cut = x of every gap at its top, middle and bottom
 const word = (s, cut, top, bot, gap) => [...s].forEach((c, i) => {
  const at = (b, v) => b[0] * (1 - v) * (1 - 2 * v) + b[1] * 4 * v * (1 - v) + b[2] * v * (2 * v - 1), nubs = [];
  const map = ([u, v]) => {
   v /= 24;
   const l = at(cut[i], v) + (i ? gap / 2 : 0), r = at(cut[i + 1], v) - (s[i + 1] ? gap / 2 : 0);
   const X = l + (r - l) * u / 24, t = top(X);
   return [X, t + (bot(X) - t) * v];
  };
  fill(Y, () => G[c].split(' ').forEach(g => trace(g, map, nubs)));
  nubs.forEach(n => fill(Y, () => x.arc(...n, 0, T)));
 });
 // Барабан общий для наклейки и плаката
 const m = small ? 1 / 3 : tag ? .75 : 2, g = small ? 1 / 3 : tag ? .3 : .72;
 const cx = w / 2, cy = h / 2, R = Math.min(w * (small ? .3 : tag ? .28 : .2125), h * (small ? .2 : .268)), lw = small ? .3 : tag ? .3 : .55, Q = R + lw / 2 + g * (small ? .95 : .8);
 const arc = X => Math.sqrt(Math.max(0, Q * Q - (X - cx) ** 2)), tilt = X => cy + (small ? 0 : (cx - X) * .05);
 const up = X => Math.min(tilt(X) - g / 2, cy - arc(X)), dn = X => Math.max(tilt(X) + g / 2, cy + arc(X));
 const cut = a => a.map(b => (b.map ? b : [b, b, b]).map(v => m + v * (w - 2 * m) / 100));
 const t0 = () => m, b0 = () => h - m;
 x.save();
 fill(B, () => x.rect(0, 0, w, h));
 if (small) {
  const a = X => m + h * (.122 + .2 * (X / w - .5) ** 2);
  word('АТОМ', cut([0, [22, 23, 28], [50, 48, 49], [71, 72, 71], 100]), t0, X => a(X) - g / 2, g);
  word('НАЯ', cut([0, [34, 32, 28], [66, 68, 72], 100]), X => a(X) + g / 2, up, g);
  word('ПРАЧЕ', cut([0, 21, [42, 41, 38], [58, 60, 62], 81, 100]), dn, X => h - a(X) - g / 2, g);
  word('ЧНАЯ', cut([0, 25, [50, 50, 49], [74, 75, 77], 100]), X => h - a(X) + g / 2, b0, g);
 } else {
  fill(Y, () => (tag ? [.25, .5] : [.8, 1.35]).forEach(i => trace('aayayyay', ([u, v]) => [i + u / 24 * (w - 2 * i), i + v / 24 * (h - 2 * i)])));
  word('АТОМНАЯ', cut([0, [11, 14, 17.8], [30, 28, 28.5], [43.5, 44.5, 42.5], [60, 59, 59.5], [74, 73, 70.5], [85, 86, 88.5], 100]), t0, up, g);
  word('ПРАЧЕЧНАЯ', cut([0, 12, [24.5, 23.5, 21.5], [33, 34, 36], [45.5, 45, 45], [55.5, 55, 55.5], [66, 66, 66.5], [78, 77.5, 77], [88, 88.5, 90.5], 100]), dn, b0, g);
 }
 // Барабан стиралки: ручка, кольцо, закрученные полумесяцы
 const disc = (X, r, c) => fill(c, () => x.arc(X, cy, r, 0, T));
 const hx = cx - R * .92, hr = R * .26;
 disc(hx, hr + g * .8, B); disc(hx, hr, Y); disc(hx, hr - lw, B);
 disc(cx, R + lw / 2 + g * .5, B);
 fill(Y, () => [R + lw / 2, R - lw / 2].forEach(r => trace('aaiaqaya', ([u]) => [cx + r * Math.cos(u * T / 24), cy + r * Math.sin(u * T / 24)])));
 const cnt = small ? 9 : tag ? 15 : 20;
 (small ? [[.87, .45], [.38, .25]] : tag ? [[.91, .64], [.57, .38], [.33, .2]] : [[.92, .665], [.605, .435], [.392, .28], [.25, .178]]).forEach(([p, q], i) => {
  p *= R; q *= R;
  const st = T / cnt, bend = (p - q) * 1.1 / (p + q), P = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const band = (c, f, t) => fill(c, () => {
   for (let j = 0; j < cnt; j++) {
    const a = (j + i * .5 + f) * st, b = a + (t - f) * st;
    x.moveTo(...P(p, a)); x.bezierCurveTo(...P(p, a - bend), ...P(q, a - bend), ...P(q, a));
    x.lineTo(...P(q, b)); x.bezierCurveTo(...P(q, b - bend), ...P(p, b - bend), ...P(p, b));
    x.closePath();
   }
  });
  if (!(small && i)) { band(N, .5, 1.02); band(K, .86, 1.02); } band(Y, 0, .54); band(W, .5, .58);
 });
 x.restore();
}
// Наклейка на правом боку кубика w×d×h: где лежит точка (0, 0) этого бока
const onSide = (x, w, d, h, u, v) => x.transform(1, -.5, 0, 1, w - d + u, (w + d - u) / 2 - h + v);
const T = {
  // --- базовая мебель ---
  desk0: { w: 24, d: 12, draw(B, f, S) { deskFrame(B, 24, 12, '#c98a4b'); laptop(B, 8, 4, '#9aa3ad', f); mug(B, 2, 7, '#fff0d8'); } },
  desk1: { w: 26, d: 12, draw(B, f) { deskFrame(B, 26, 12, '#d9a066'); laptop(B, 9, 4, '#e8edf2', f, 1); mug(B, 3, 7, '#e5262d'); } },
  desk2: { w: 28, d: 12, draw(B, f) { deskFrame(B, 28, 12, '#e6e9ee'); monitor(B, 3, 8, 10); laptop(B, 16, 4, '#e8edf2', f, 1); } },
  desk3: { w: 29, d: 12, draw(B, f) { deskFrame(B, 29, 12, '#2b2f3f'); monitor(B, 1, 8, 8, '#e5262d'); monitor(B, 10, 8, 8, '#ffd23f'); monitor(B, 19, 8, 8, '#2aa198'); } },
  desk4: { w: 30, d: 12, draw(B, f) { deskFrame(B, 30, 12, '#ffc83a'); monitor(B, 1, 8, 8, '#2fe07a'); monitor(B, 10.5, 8, 8, '#e5262d'); monitor(B, 20, 8, 8, '#2fe07a'); B.box(28, 9, 8, 12, 1, 1, '#e5262d'); } },
  tdesk: { w: 20, d: 11, draw(B, f) { deskFrame(B, 20, 11, '#dfe4ea'); laptop(B, 6, 3, '#3a4152', f, 2); mug(B, 2, 6, '#2aa198'); } },
  // столы отделов
  sd0: { w: 20, d: 11, draw(B, f) { deskFrame(B, 20, 11, '#dfe4ea'); laptop(B, 6, 3, '#3a4152', f, 2); mug(B, 2, 6, '#2fbf6a'); } },
  sd1: { w: 20, d: 11, draw(B, f) { deskFrame(B, 20, 11, '#c98a4b'); laptop(B, 5, 3, '#e8edf2', f, 1); B.cube(15, 4, 10, 3, 5, 2, '#e5262d'); B.cube(15, 5, 12, 3, 3, 1, '#1c1118'); } },
  sd2: { w: 20, d: 11, draw(B, f) { deskFrame(B, 20, 11, '#fff0d8'); laptop(B, 9, 3, '#ff9db0', f, 0); B.cube(2, 6, 10, 5, 4, 2, '#ffffff'); B.cube(2, 2, 10, 3, 3, 2, '#c8703a'); B.cube(2, 2, 12, 3, 3, 3, '#3fae5a'); } },
  sd3: { w: 20, d: 11, draw(B, f) { deskFrame(B, 20, 11, '#2b2f3f'); monitor(B, 3, 8, 9, '#7a5ac2'); mug(B, 15, 6, '#ffd23f'); } },
  cooler: { w: 11, d: 11, draw(B) { B.cube(1, 1, 0, 9, 9, 18, '#f4f7fb'); B.box(1, 1, 0, 9, 9, 18, { l: (u, v) => v > 3 && v < 8 && u > 1 && u < 7 ? (v < 5 ? (u < 4 ? '#e5262d' : '#2f7de1') : '#3a4152') : '#e2e8f0', r: '#b8c4d0', t: '#fff' }); B.cube(2, 2, 18, 7, 7, 2, '#5aa8e0'); B.cube(2, 2, 20, 7, 7, 11, '#8fd0f4'); B.cube(3, 3, 31, 5, 5, 1, '#c8ecff'); } },
  plant: { w: 9, d: 9, draw(B) { B.cube(1, 1, 0, 7, 7, 7, '#e5262d'); B.map(['...G....G..', '.GGGG..GGG.', 'GgG.GGGg.GG', 'G..GGgGGG.G', '..GGgGGgGG.', '.GG.GgG.GGG', '.G..GgG..gG', '....GgG....', '.....g.....'], { G: '#3fae5a', g: '#2a7a3e' }, -5, -15); } },
  stool: { w: 10, d: 9, draw(B, f) { B.cube(1, 1, 0, 1, 1, 6, '#8a5a30'); B.cube(8, 1, 0, 1, 1, 6, '#8a5a30'); B.cube(1, 7, 0, 1, 1, 6, '#8a5a30'); B.cube(8, 7, 0, 1, 1, 6, '#8a5a30'); B.cube(0, 0, 6, 10, 9, 2, '#c98a4b'); B.cube(2, 2, 8, 6, 4, 1, '#3a4152'); B.box(2, 5, 8, 6, 1, 5, { t: '#59627a', l: '#3a4152', r: '#2a3040' }); } },
  bunk: { w: 32, d: 14, draw(B) {
    for (const [x, y] of [[0, 0], [30, 0], [0, 12], [30, 12]]) if (y === 0) B.cube(x, y, 0, 2, 2, 34, '#7d8796');
    B.cube(1, 1, 5, 30, 12, 2, '#7d8796'); B.cube(1, 1, 7, 30, 12, 3, '#f4ead8'); B.cube(2, 3, 10, 6, 8, 2, '#ffffff');
    B.cube(1, 1, 23, 30, 12, 2, '#7d8796'); B.cube(1, 1, 25, 30, 12, 3, '#f4ead8'); B.box(9, 1, 25, 22, 12, 4, { t: (u, v) => (u + v) % 8 < 2 ? '#ffd23f' : '#e5262d', l: '#c21a26', r: '#96101c' }); B.cube(2, 3, 28, 6, 8, 2, '#ffffff');
    B.cube(0, 12, 0, 2, 2, 34, '#98a2b0'); B.cube(30, 12, 0, 2, 2, 34, '#98a2b0'); for (let i = 0; i < 4; i++) B.cube(24, 13, 9 + i * 5, 6, 1, 1, '#c3cad4');
  } },
  sofabed: { w: 32, d: 15, draw(B) { B.cube(0, 0, 0, 32, 15, 5, '#7a4a2a'); B.cube(0, 0, 5, 32, 3, 11, '#9a3a2a'); B.box(1, 3, 5, 30, 12, 4, { t: (u, v) => (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? '#c8553a' : '#d8704a', l: '#a8432e', r: '#84301e' }); B.cube(2, 4, 9, 7, 9, 2, '#fff6e6'); } },
  bigbed: { w: 34, d: 20, draw(B) { B.cube(0, 0, 0, 3, 20, 16, '#5a3a2a'); B.cube(3, 0, 0, 31, 20, 5, '#7a5038'); B.cube(3, 1, 5, 30, 18, 4, '#fff6e6'); B.cube(5, 5, 9, 7, 10, 2, '#ffffff'); } },
  pod: { w: 32, d: 16, draw(B) { B.cube(0, 0, 0, 32, 16, 4, '#2b2f3f'); B.cube(0, 0, 4, 32, 2, 16, '#e8edf2'); B.cube(0, 2, 4, 3, 14, 16, '#e8edf2'); B.cube(3, 2, 4, 28, 13, 3, '#fff6e6'); B.cube(4, 4, 7, 6, 9, 2, '#ffffff'); B.cube(0, 0, 20, 32, 4, 2, '#e5262d'); } },
  books: { w: 24, d: 7, draw(B) { shelf(B, 24, 7, 34, '#a8703c', 3); } },
  shelfW: { w: 30, d: 7, draw(B) { shelf(B, 30, 7, 36, '#eef1f5', 4); } },
  fridge0: { w: 11, d: 11, hi(x) { onSide(x, 11, 11, 24, 2, 10); apArt(x, 8, 12, 'tag'); }, draw(B) { B.cube(0, 0, 0, 11, 11, 24, '#f0ece0'); B.box(0, 0, 0, 11, 11, 24, { r: (u, v) => v === 8 ? '#a8a294' : u === 1 && v > 1 && v < 7 || u === 1 && v > 10 && v < 15 ? '#6a6458' : '#d0cabc', l: '#f0ece0' }); B.cube(2, 2, 24, 6, 6, 3, AP.b); B.rect(-1, -21, 3, 1, AP.y); } },
  fridge1: { w: 13, d: 12, hi(x) { onSide(x, 13, 12, 32, 2, 15); apArt(x, 9, 14, 'tag'); }, draw(B) { B.box(0, 0, 0, 13, 12, 32, { t: '#dfe6ee', l: '#b8c4d0', r: (u, v) => v === 12 ? '#5a6678' : u === 1 && v > 3 && v < 10 ? '#3a4458' : u > 5 && u < 9 && v > 4 && v < 8 ? '#ffd23f' : '#95a4b4' }); } },
  door: { wall: 1, fw: 16, fh: 32, flat(B) { B.rect(0, 0, 16, 32, '#6a3a22'); B.rect(2, 2, 12, 30, '#8a5030'); B.rect(4, 5, 8, 9, '#75422a'); B.rect(4, 18, 8, 10, '#75422a'); B.rect(12, 17, 1, 2, '#ffd23f'); } },
  doorGlass: { wall: 1, fw: 18, fh: 34, flat(B) { B.rect(0, 0, 18, 34, '#2b2f3f'); B.rect(2, 2, 14, 32, '#8fd0dc'); for (let i = 0; i < 10; i++) B.rect(4 + i, 14 - i, 1, 3, '#c8eef4'); B.rect(13, 16, 1, 6, '#2b2f3f'); } },
  pizza: { w: 9, d: 9, draw(B) { B.cube(0, 0, 0, 9, 9, 2, '#d8a86a'); B.box(0, 0, 2, 9, 9, 2, { t: (u, v) => _dot(u, v, 4.5, 4.5, 3) ? '#e5262d' : '#e8c088', l: '#c08a4c', r: '#9c6c38' }); B.cube(1, 1, 4, 8, 7, 2, '#e8c088'); } },

  // --- улучшения ---
  server: { w: 13, d: 12, fr: 3, draw(B, f) { B.box(0, 0, 0, 13, 12, 34, { t: '#4a5268', l: (u, v) => v % 5 === 0 ? '#12151f' : v % 5 === 2 && u > 1 && u < 11 ? ((u * 3 + v + f * 5) % 7 < 2 ? '#2fe07a' : (u + v + f) % 9 === 0 ? '#ff4a3a' : '#2b3044') : '#232838', r: (u, v) => v % 4 === 0 ? '#12151f' : '#1b1f2c' }); } },

  letters: { wall: 1, fw: 17, fh: 14, flat(B, f, S) { const n = Math.min(12, S ? S.yc.n : 3); B.rect(0, 0, 17, 14, '#c98a4b'); B.rect(1, 1, 15, 12, '#e0ab6a'); for (let i = 0; i < n; i++) { const x = 1 + (i % 4) * 4, y = 1 + Math.floor(i / 4) * 4; B.rect(x, y, 3, 3, '#fff6e6'); B.set(x + 1, y, i % 3 ? '#e5262d' : '#ff7a1f'); B.set(x, y + 1, '#8a7a6a'); B.set(x + 1, y + 2, '#8a7a6a'); } } },
  // --- для души ---
  neon: { wall: 1, glow: '#ff3d5a', fw: 30, fh: 28, fr: 2, flat(B, f) { B.rect(0, 0, 30, 28, '#1c1118'); const c = f ? '#ff3d5a' : '#ff8a9a'; drawText(B, 'LOW', 7, 3, c); drawText(B, 'SKILL', 3, 11, f ? '#ffd23f' : '#ffe79a'); drawText(B, 'ISSUE', 3, 19, c); } },
  ban: { wall: 1, fw: 44, fh: 21, flat(B, f, S) { B.rect(0, 0, 44, 21, INK); B.rect(1, 1, 42, 9, '#b3182a'); B.rect(1, 10, 42, 10, '#ffd23f'); const t = String(Math.min(99, S ? S.noban : 0)).replace(/0/g, 'О') + ' ДН'; drawText(B, t, Math.floor((44 - textW(t)) / 2), 3, '#fff6e6'); drawText(B, 'БЕЗ БАНА', Math.floor((44 - textW('БЕЗ БАНА')) / 2), 12, INK); } },
  // Предметы из списка Low Skill Issue
  cans: { w: 13, d: 5, hi(x) { const side = (w, k, off) => { x.beginPath(); x.rect(0, 0, w, 35); x.clip(); for (let r = 0; r < 5; r++) for (let u = k / 2 - (r % 2) * off; u < w + k; u += k) { const v = r * 7 + 3.5; x.fillStyle = AP.y; x.fillRect(u - k / 2 + .15, v - 2.35, k - .3, .45); x.fillRect(u - k / 2 + .15, v + 1.9, k - .3, .45); for (const [c, q] of [[AP.y, 1.45], [AP.n, 1.05], [AP.y, .62], [AP.b, .28]]) { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, Math.min(q, k / 2 - .15), q, 0, 0, 7); x.fill(); } } }; x.save(); x.transform(1, .5, 0, 1, -5, 2.5 - 35); side(13, 3.25, 1.5); x.restore(); x.save(); onSide(x, 13, 5, 35, 0, 0); side(5, 2.5, 0); x.fillStyle = '#2a0a1e44'; x.fillRect(0, 0, 5, 35); x.restore(); }, draw(B) { const can = (x, q, w) => q === 0 ? '#c8d0da' : q === 6 ? '#7a8494' : x < .9 ? lite(AP.b, .3) : x > w - .9 ? dark(AP.b, .35) : AP.b; B.box(0, 0, 0, 13, 5, 35, { t: (u, v) => _dot(u % 3.25, v % 2.5, 1.6, 1.2, 1) ? '#c8d0da' : '#6a7484', l: (u, v) => can((u + (Math.floor(v / 7) % 2) * 1.5) % 3.25, v % 7, 3.25), r: (u, v) => dark(can(u % 2.5, v % 7, 2.5), .28) }); } },
  funko: { wall: 1, fw: 25, fh: 15, flat(B) { B.rect(0, 12, 25, 3, '#8a5030'); B.rect(0, 12, 25, 1, '#c98a4b'); const F = [['YYYYY', '.RRR.', 'KKKKK', 'SESES', 'SSSSS', '.RRR.', '.BBB.', '.S.S.'], ['.GGG.', 'GGGGG', 'GSSSG', 'SESES', 'SSSSS', 'W.WWW', '.GGG.', '.K.K.'], ['.OOO.', 'OOOOO', 'OSSSO', 'OESEO', 'OSSSO', '.WWW.', '.BBB.', '.S.S.'], ['.YYY.', 'YYYYY', 'YYSSS', 'YESES', 'SSSSS', '.KKK.', '.KKK.', '.K.K.']]; const P = { Y: '#ffd23f', R: '#e5262d', K: INK, S: '#ffd8b0', E: INK, G: '#3fae5a', W: '#fff6e6', B: '#2f7de1', O: '#ff8a1f' }; F.forEach((m, i) => B.map(m, P, 1 + i * 6, 4)); } },
  dj: { w: 24, d: 11, fr: 3, glow: '#ff3d9a', draw(B, f) { deskFrame(B, 24, 11, '#23283a'); B.box(1, 1, 10, 22, 9, 2, { t: (u, v) => _dot(u, v, 4.5, 4.5, 3.6) ? (_dot(u, v, 4.5, 4.5, 1) ? '#ffd23f' : Math.floor(Math.atan2(v - 4.5, u - 4.5) * 2 + f) % 4 === 0 ? '#6a7484' : '#1c1118') : _dot(u, v, 17.5, 4.5, 3.6) ? (_dot(u, v, 17.5, 4.5, 1) ? '#e5262d' : Math.floor(Math.atan2(v - 4.5, u - 17.5) * 2 + f) % 4 === 0 ? '#6a7484' : '#1c1118') : u > 9 && u < 13 ? ((Math.floor(u) + Math.floor(v) + f) % 3 === 0 ? ['#2fe07a', '#ff3d9a', '#ffd23f'][Math.floor(v) % 3] : '#4a5268') : '#5a6478', l: '#3a4152', r: '#262b3a' }); } },
  bar: { w: 20, d: 6, draw(B) { B.cube(0, 0, 0, 2, 6, 2, '#3a4152'); B.cube(18, 0, 0, 2, 6, 2, '#3a4152'); B.cube(0, 2, 2, 2, 2, 36, '#5a6678'); B.cube(18, 2, 2, 2, 2, 36, '#5a6678'); B.cube(0, 2, 38, 20, 2, 2, '#e5262d'); B.cube(3, 2, 38, 4, 2, 2, '#23283a'); B.cube(13, 2, 38, 4, 2, 2, '#23283a'); } },
  flag: { wall: 1, fw: 27, fh: 17, fr: 2, flat(B, f) { for (let x = 0; x < 27; x++) { const o = Math.round(Math.sin(x / 4.2 + f * 1.6) * .8) + 1, sh = Math.cos(x / 4.2 + f * 1.6) > .55; for (let y = 0; y < 15; y++) B.set(x, y + o, y < 7.5 ? (sh ? '#b81a24' : '#e5262d') : (sh ? '#d8cfc4' : '#fffaf2')); } } },
  scarf: { wall: 1, fw: 40, fh: 10, flat(B) { B.rect(2, 0, 36, 9, '#1f49b8'); B.rect(2, 0, 36, 1, '#e5262d'); B.rect(2, 8, 36, 1, '#e5262d'); B.rect(2, 1, 1, 7, '#fff6e6'); B.rect(37, 1, 1, 7, '#fff6e6'); for (let i = 0; i < 9; i += 2) { B.rect(0, i, 2, 1, i % 4 ? '#e5262d' : '#fff6e6'); B.rect(38, i, 2, 1, i % 4 ? '#e5262d' : '#fff6e6'); } drawText(B, 'RANGERS', 5, 2, '#fff6e6'); } },
  sneak: { w: 8, d: 46, draw(B, f, S) { const n = S ? S.kicks || 0 : 6; B.box(0, 0, 0, 8, 46, 30, { t: '#4a4252', l: '#2b2430', r: (u, v) => v < 1 || v === 15 || v > 28 || u < 1 || u > 44 || u === 15 || u === 30 ? '#6a5f78' : v % 15 < 3 ? '#c8a070' : '#e8c89a' }); for (let i = 0; i < n; i++) { const c = i % 3, r = Math.floor(i / 3), x0 = 8 - 46 + c * 15 + 2, m = KICKS[i].px; m.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] !== '.') { const u = c * 15 + 2 + q, top = Math.floor((8 + 46 - u - .5) / 2 - 30); B.set(8 - 46 + u, top + r * 15 + 15 - m.length + j, KP[row[q]]); } }); } } },
  hookah: { w: 30, d: 30, flat3: 1, draw(B) { B.box(0, 0, 0, 30, 30, 1, { t: (u, v) => { const r = Math.hypot(u - 15, v - 15); return r > 15 ? null : r > 14 ? '#ffd23f' : r > 11 ? '#8a1626' : r > 10 ? '#ffd23f' : (Math.floor(u) + Math.floor(v)) % 6 < 1 ? '#c8303e' : '#b3182a'; } }); pouf(B, 1, 21, '#2aa198'); pouf(B, 21, 1, '#ff9a3d'); const m = ['...OOO...', '..KKKKK..', '...SSS...', '....S....', '...SSS...', '....S....', '....S....', '..SSSSS..', '....S....', '....S....', '...SSS...', '..RRSRR..', '....S....', '...GSG...', '..GGSGG..', '.GWGSGGG.', '.GWAAAAG.', '.GAAAAAG.', '.GAAAAAG.', '..GAAAG..', '..KKKKK..']; B.map(m, { O: '#ff7a1f', K: '#5a3a2a', S: '#ffd98a', R: '#e5262d', G: '#7fd0f0', A: '#3f8fd8', W: '#ffffff' }, -4, -6); } },
  // Медный чан: своё пиво «Атомная прачечная»
  atomic: { w: 15, d: 14, glow: '#ffb34a', fr: 2, hi(x) { x.translate(-7, -19); apArt(x, 14, 15, 'tag'); }, draw(B, f) { const cy = (R, y0, y1, c, ry) => { for (let x = -R; x <= R; x++) { const q = Math.sqrt(Math.max(0, 1 - (x / (R + .5)) ** 2)) * ry, u = (x + R) / (2 * R), k = u < .12 ? lite(c, .12) : u < .3 ? lite(c, .45) : u < .55 ? c : u < .8 ? dark(c, .22) : dark(c, .42); for (let y = Math.round(y0 - q); y <= Math.round(y1 + q); y++) B.set(x, y, k); } }; for (const x of [-7, 0, 6]) B.rect(x, 6, 2, x ? 6 : 8, '#5a6478'); cy(10, -20, 4, '#e08a4a', 4); cy(10, -8, -8, '#c06a30', 4); cy(8, -24, -23, '#e8985a', 3); cy(4, -28, -27, '#f0a868', 2); B.rect(-1, -36, 3, 8, '#c8d0da'); B.rect(1, -36, 9, 2, '#c8d0da'); B.rect(9, -36, 2, 12, '#9aa4b2'); B.rect(-7, -19, 14, 15, AP.b); B.rect(-1, 1, 3, 2, '#c8d0da'); B.rect(0, 3, 1, 3, '#ffc94a'); if (f) { B.set(-4, -26, '#fff6e6'); B.set(3, -31, '#fff6e6'); } else { B.set(5, -27, '#fff6e6'); B.set(-3, -32, '#fff6e6'); } } },
  // Офис, Сити и Калифорния
  coffee: { w: 13, d: 11, fr: 2, draw(B, f) { B.cube(0, 0, 0, 13, 11, 12, '#8a5030'); B.box(0, 0, 0, 13, 11, 12, { l: (u, v) => v === 0 ? '#c98a4b' : u === 6 ? '#5a3420' : v === 5 && (u === 4 || u === 8) ? '#ffd23f' : '#8a5030' }); B.box(2, 2, 12, 9, 7, 11, { t: '#f04a3a', l: (u, v) => v === 1 && u > 0 && u < 8 ? '#fff6e6' : v > 3 && v < 9 && u > 1 && u < 7 ? '#2a1418' : '#e5262d', r: '#a81a22' }); B.rect(-3, -1, 2, 3, '#8a4a20'); B.cube(4, 9, 12, 3, 2, 2, '#fff6e6'); B.cube(8, 3, 23, 3, 3, 2, '#fff6e6'); B.cube(4, 3, 23, 3, 3, 2, '#fff6e6'); B.set(1 + f, -21, '#fff6e6'); B.set(0 + f, -23, '#ffffff'); } },
  board: { wall: 1, fw: 38, fh: 25, flat(B) { B.rect(0, 0, 38, 25, '#8a94a4'); B.rect(1, 1, 36, 21, '#fbfdff'); B.rect(1, 22, 36, 2, '#c8d0da'); drawText(B, 'ПЛАН', 3, 3, '#2f7de1'); B.rect(22, 21, 4, 2, '#e5262d'); B.rect(28, 21, 4, 2, '#2f7de1'); [[3, 18], [7, 17], [11, 18], [15, 15], [18, 16], [21, 12], [24, 9], [27, 5]].forEach(([x, y], i, L) => { const n = L[i + 1]; if (!n) return; for (let k = 0; k <= 8; k++) { const X = x + (n[0] - x) * k / 8, Y = y + (n[1] - y) * k / 8; B.set(X, Y, '#e5262d'); B.set(X, Y + 1, '#e5262d'); } }); B.map(['.RRRR', '...RR', '..R.R', '.R..R'], { R: '#e5262d' }, 25, 3); drawText(B, '?', 32, 13, '#2fbf6a'); } },
  poster: { wall: 1, fw: 48, fh: 38, flat(B) { B.rect(0, 0, 48, 38, AP.b); }, hi: x => apArt(x, 48, 38, 'poster') },
  pong: { w: 36, d: 17, draw(B) { for (const [x, y] of [[2, 1], [32, 1], [2, 14], [32, 14]]) B.cube(x, y, 0, 2, 2, 9, '#3a4152'); B.box(0, 0, 9, 36, 17, 2, { t: (u, v) => u < 1 || u > 35 || v < 1 || v > 16 || (v > 8 && v < 9) ? '#fff6e6' : '#1f8a6a', l: '#17694f', r: '#0f4c39' }); B.box(17, -1, 11, 1, 19, 4, { t: '#ffffff', r: (u, v) => v === 0 ? '#ffffff' : (u + v) % 2 ? '#dfe6ee' : null, l: '#ffffff' }); B.cube(4, 3, 11, 4, 4, 1, '#e5262d'); B.cube(28, 10, 11, 4, 4, 1, '#2f7de1'); } },
  rack: { w: 14, d: 12, fr: 3, draw(B, f) { B.box(0, 0, 0, 14, 12, 34, { t: '#4a5268', l: (u, v) => u < 1 || u > 12 || v < 1 || v > 32 ? '#8a5030' : v % 5 === 0 ? '#12151f' : v % 5 === 2 && u > 1 && u < 12 ? ((u * 3 + v + f * 5) % 7 < 2 ? '#2fe07a' : (u + v + f) % 9 === 0 ? '#ff4a3a' : '#2b3044') : '#232838', r: (u, v) => v % 8 === 7 ? '#5a3420' : '#7a4a2a' }); B.cube(2, 2, 34, 8, 6, 2, '#fff6e6'); B.rect(-2, -30, 7, 1, '#e5262d'); } },
  arcade: { w: 14, d: 13, fr: 4, glow: '#5fe0ff', draw(B, f) { B.box(0, 0, 0, 14, 13, 14, { t: '#e5262d', l: (u, v) => v > 3 && v < 11 && u > 4 && u < 9 ? (v === 7 ? '#ffd23f' : '#1c1118') : u < 1 || u > 12 ? '#ffd23f' : '#c21a26', r: (u, v) => (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? '#7a1a4a' : '#96101c' }); B.box(0, 0, 14, 14, 8, 18, { t: '#ffd23f', l: (u, v) => { if (v < 4) return u < 1 || u > 12 ? '#c98a00' : (u + f) % 3 ? '#ffd23f' : '#fff6e6'; if (u < 2 || u > 11 || v > 14) return '#96101c'; const x = u - 2, y = v - 5; return y === 8 && Math.abs(x - 2 - f) < 1.5 ? '#ffd23f' : y < 5 && (y === 1 || y === 3) && (x + (f >> 1)) % 3 === 1 ? '#d97757' : y === 6 - f && x === 4 ? '#ffffff' : '#101a2c'; }, r: '#7a1a26' }); B.cube(3, 9, 14, 1, 1, 3, '#1c1118'); B.cube(8, 9, 14, 2, 2, 1, '#2fe07a'); B.cube(11, 9, 14, 2, 2, 1, '#ffd23f'); } },
  aqua: { w: 11, d: 30, fr: 4, glow: '#5ac8ff', draw(B, f) { B.cube(0, 0, 0, 11, 30, 11, '#2b2f3f'); B.box(0, 0, 11, 11, 30, 16, { t: '#bfefff', l: (u, v) => v < 1 || v > 14 || u < 1 || u > 9 ? '#c8d0da' : v > 12 ? '#e8c088' : '#4ab0e0', r: (u, v) => { if (v < 1 || v > 14 || u < 1 || u > 28) return '#9aa4b2'; if (v < 3) return '#8fe0ff'; if (v > 12) return '#d0a468'; if (v > 8 && (u === 5 || u === 24 || (u === 6 && v % 2) || (u === 23 && v % 3 === 0))) return '#2f9a4a'; return (u * 7 + v * 3 + f * 2) % 41 === 0 ? '#ffffff' : '#2f8ac8'; } }); const cr = ['.C..C.', 'CCCCCC', 'CKCCKC', 'CCCCCC', '.C..C.'], fish = ['OO..O', 'OOOOO', 'OO..O']; const at = (u, z) => [Math.floor(11 - u), Math.floor((11 + u) / 2) - z]; const a = at(16 - f % 2, 21); B.map(cr, { C: '#d97757', K: INK }, a[0] - 3, a[1]); const b = at(24 - f, 25); B.map(fish, { O: '#ffb03a' }, b[0], b[1]); const c = at(7 + f, 24); B.map(fish, { O: '#ff5a7a' }, c[0] - 2, c[1]); B.cube(0, 0, 27, 11, 30, 2, '#3a4152'); } },
  art: { wall: 1, fw: 23, fh: 26, flat(B) { B.rect(0, 0, 23, 26, '#c98a00'); B.rect(1, 1, 21, 24, '#ffd23f'); B.rect(2, 2, 19, 22, '#4a2f4a'); for (let y = 0; y < 22; y++) for (let x = 0; x < 19; x++) if ((x * 5 + y * 3) % 11 === 0) B.set(2 + x, 2 + y, '#5c3d5a'); const P = { ...PB, ...CH.hero, B: '#f0c090', P: '#e88a7a' }; B.map(['...WWWWWWWWW...', '.HHHHWLLWHHHH..', 'HHHHHWLLWHHHHHH', 'HHHHHHLLHHHHHHH'], { H: '#1c2a5e', W: '#fff6e6', L: '#e5262d' }, 4, 20); B.map(FACE, P, 4, 9); B.map(HAIR.messy[0], P, 4, 8); B.rect(5, 6, 12, 2, INK); B.rect(7, 3, 8, 3, INK); B.rect(7, 5, 8, 1, '#e5262d'); } },
  gold: { w: 14, d: 13, fr: 3, glow: '#ffd23f', draw(B, f) { B.cube(0, 0, 0, 14, 13, 9, '#e8edf2'); B.cube(1, 1, 9, 12, 11, 2, '#c8d0da'); B.rect(-4, 2, 9, 3, '#c98a00'); const g = (x, y, z, w, d, h) => B.box(x, y, z, w, d, h, { t: '#fff0a0', l: '#ffd23f', r: '#d89a10' }); for (const y of [4, 7]) for (const x of [3, 9]) g(x, y, 11, 2, 2, 3); g(2, 3, 14, 10, 7, 9); g(-1, 5, 17, 3, 3, 3); g(12, 5, 17, 3, 3, 3); g(-1, 5, 20, 2, 2, 4); g(13, 5, 20, 2, 2, 4); B.rect(-5, -11, 2, 3, INK); B.rect(0, -9, 2, 3, INK); const s = [[-7, -17], [6, -13], [1, -20]][f]; B.set(s[0], s[1], '#ffffff'); B.set(s[0] - 1, s[1], '#ffffff'); B.set(s[0] + 1, s[1], '#ffffff'); B.set(s[0], s[1] - 1, '#ffffff'); B.set(s[0], s[1] + 1, '#ffffff'); } },
  palm: { w: 12, d: 12, draw(B) { B.cube(2, 2, 0, 8, 8, 7, '#ff6fa8'); for (let i = 0; i < 24; i++) B.rect(-1 + Math.round(Math.sin(i / 9) * 2), -4 - i, 3, 1, i % 4 ? '#b8804a' : '#8a5a30'); B.map(['.....GGG...GGG.....', '...GGGGGG.GGGGGG...', '..GGgg.GGGGG.ggGG..', '.GGg..GGGgGGG..gGG.', 'GGg..GGg.g.gGG..gGG', 'Gg..GGg..g..gGG..gG', 'G...Gg...N...gG...G', '....G...NNN...G....', '....g....N....g....'], { G: '#3fbf5a', g: '#238a3e', N: '#7a4a2a' }, -8, -33); } },
  surf: { w: 9, d: 7, draw(B) { for (let i = 0; i < 44; i++) { const t = i / 43, w = Math.round(1 + 4.4 * Math.sin(Math.pow(t, .8) * 3.05)), x = Math.round((t - .5) * -5); for (let k = -w; k <= w; k++) B.set(x + k + 1, 4 - 43 + i, k === 0 ? '#ffffff' : i > 13 && i < 19 ? '#ffd23f' : i > 20 && i < 23 ? '#fff6e6' : k > w - 2 ? '#1a8a94' : i > 30 ? '#ff6fa8' : '#35c8d0'); } B.rect(1, 0, 2, 4, INK); B.rect(-6, 5, 13, 2, '#8a5030'); } },
  robot: { w: 11, d: 10, fr: 4, glow: '#7fffd0', draw(B, f) { const u = f % 2; B.cube(2, 3, 0, 3, 4, 8, '#8a94a4'); B.cube(6, 3, 0, 3, 4, 8, '#8a94a4'); B.cube(1, 2, 8, 9, 6, 11, '#f4f7fb'); B.rect(-1, -9, 4, 3, '#2fe0b0'); B.cube(-1, 3, 11 + u * 2, 2, 3, 7, '#c8d0da'); B.cube(10, 3, 13 - u * 2, 2, 3, 7, '#c8d0da'); B.box(2, 2, 20, 7, 6, 7, { t: '#ffffff', l: (x, y) => y > 1 && y < 5 ? (f === 3 ? '#1c1118' : x === 2 || x === 5 ? '#2fffc8' : '#1c1118') : '#e8edf2', r: '#b8c4d0' }); B.cube(5, 4, 27, 1, 1, 3, '#e5262d'); B.box(-1, 8, 9, 13, 4, 2, { t: ['#e5262d', '#ffd23f', '#2f7de1', '#ffd23f'][f], l: '#a01019', r: '#7a0c14' }); } },
  bill: { wall: 1, fw: 62, fh: 26, fr: 2, flat(B, f) { B.rect(4, 22, 3, 4, '#5a6678'); B.rect(55, 22, 3, 4, '#5a6678'); B.rect(0, 0, 62, 23, INK); B.rect(1, 1, 60, 21, '#ff7a1f'); B.rect(1, 1, 60, 1, f ? '#fff6e6' : '#ffd23f'); drawText(B, 'MAKE NO', 4, 4, '#fff6e6'); drawText(B, 'MISTAKES', 4, 13, INK); B.map(['C......C', 'CC.CC.CC', '.CCCCCC.', '.CKCCKC.', 'CCCCCCCC', '.CCCCCC.', '.C.CC.C.'], { C: '#8a2a1a', K: '#fff6e6' }, 49, 8); } },
  cup: { wall: 1, fw: 15, fh: 19, glow: '#ffd23f', flat(B) { B.map(['...YYYYYYYYY...', '.YYYYWYYYYYYYY.', '.Y.YYWYYYYYy.Y.', '.Y.YWYYYYYYy.Y.', '..YYWYYCYYYyY..', '...YYYCCCYyy...', '....YYYCYyy....', '.....YYYyy.....', '......Yyy......', '......Yyy......', '.....YYYyy.....', '....KKKKKKK....', '....KyyyyyK....', '....KKKKKKK....'], { Y: '#ffd23f', y: '#c98a00', W: '#fff6e6', C: '#d97757', K: '#5a3420' }, 0, 0); B.rect(0, 14, 15, 3, '#8a5030'); B.rect(0, 14, 15, 1, '#c98a4b'); } },
  sofa: { w: 28, d: 12, draw(B) { B.cube(0, 0, 0, 28, 12, 4, '#c21a26'); B.cube(0, 0, 4, 28, 4, 10, '#e5262d'); B.cube(0, 4, 4, 3, 8, 5, '#e5262d'); B.cube(25, 4, 4, 3, 8, 5, '#e5262d'); B.cube(3, 4, 4, 11, 8, 3, '#ff5a50'); B.cube(14, 4, 4, 11, 8, 3, '#ff5a50'); } }
};
function deskFrame(B, w, d, c) { for (const [x, y] of [[0, 0], [w - 2, 0], [0, d - 2], [w - 2, d - 2]]) B.cube(x, y, 0, 2, 2, 8, dark(c, .35)); B.cube(0, 0, 8, w, d, 2, c); }
function laptop(B, x, y, c, f = 0, logo = 0) { B.cube(x, y, 10, 9, 5, 1, c); B.box(x, y + 4, 11, 9, 1, 6, { t: lite(c, .4), l: (u, v) => u > 3 && u < 6 && v > 1 && v < 4 ? (logo === 2 ? '#2fe07a' : logo ? '#e5262d' : '#5a6270') : c, r: dark(c, .3) }); }
function monitor(B, x, y, w, c = '#e5262d') { B.cube(x + w / 2 - 1, y - 1, 10, 2, 2, 3, '#5a6678'); B.box(x, y, 12, w, 1, 9, { t: '#4a5268', l: (u, v) => v > 2 && v < 5 && u > w / 2 - 2 && u < w / 2 + 1 ? c : '#2e3448', r: '#1b1f2c' }); }
function mug(B, x, y, c) { B.cube(x, y, 10, 3, 3, 3, c); }
function can(B, x, y, z, c) { B.cube(x, y, z, 2.6, 2.6, 6, c); B.set(x - y - 1, (x + y) / 2 - z - 2, '#ffd23f'); }
function pouf(B, x, y, c) { B.cube(x, y, 0, 7, 7, 4, c); }
function shelf(B, w, d, h, c, rows) {
  const bk = ['#e5262d', '#ffd23f', '#2aa198', '#2f7de1', '#8a5cc2', '#ff9a3d', '#fff0d8'], rh = Math.floor((h - 2) / rows);
  B.box(0, 0, 0, w, d, h, { t: lite(c, .2), r: dark(c, .25), l: (u, v) => { const q = (v - 1) % rh, r = Math.floor((v - 1) / rh); if (u < 1 || u > w - 2 || v < 1 || q === rh - 1 || r >= rows) return c; const k = (Math.floor(u / 2) * 5 + r * 3) % 11; return q < k % 3 + 1 || k === 7 ? dark(c, .55) : u % 2 ? dark(bk[k % 7], .15) : bk[k % 7]; } });
}

const _tcache = new Map();
function thing(id, f = 0, S = null) {
  const D = T[id], fr = D.fr ? f % D.fr : 0, k = id + fr + (id === 'sneak' ? 's' + (S.kicks || 0) : id === 'ban' ? S.noban : id === 'letters' ? 'n' + Math.min(12, S.yc.n) : ''); let s = _tcache.get(k); if (s) return s;
  if (D.wall) { const mk = dir => { const B = new Buf(D.fw + 2, D.fh + 2, 1, 1); D.flat(B, fr, S); B.outline(); const q = B.skew(dir); return { c: q.canvas(), w: q.w, h: q.h, d: q.d }; }; s = { L: mk(-1), R: mk(1) }; }
  else { const B = new Buf(160, 130, 80, 80); D.draw(B, fr, S); B.outline(); s = B.sprite(); }
  _tcache.set(k, s); return s;
}
// Чёткий слой поверх пиксельной вещи (T[id].hi): рисуется с плотностью q точек на пиксель, на стене наклонён вместе со стеной
const _fine = new Map();
function fine(id, side, s, q) {
  const k = id + side + q; let c = _fine.get(k); if (c) return c; c = document.createElement('canvas'); c.width = s.w * q; c.height = s.h * q; const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0);
  if (side) x.transform(1, side === 'L' ? -.5 : .5, 0, 1, 1, side === 'L' ? 1 + T[id].fw / 2 : 1); else x.translate(s.ox, s.oy); T[id].hi(x); _fine.set(k, c); return c;
}
// Картинка предмета для витрины. Плакат показываем прямо, чтобы читался
function thingIcon(id, S) {
  const D = T[id], c = document.createElement('canvas'), x = c.getContext('2d'); if (D.wall && D.hi) { c.width = (D.fw + 2) * 6; c.height = (D.fh + 2) * 6; x.fillStyle = INK; x.fillRect(0, 0, c.width, c.height); x.setTransform(6, 0, 0, 6, 6, 6); D.hi(x); return c; }
  const s = thing(id, 0, S), q = D.wall ? s.R : s, n = D.hi ? 6 : 1; c.width = q.w * n; c.height = q.h * n; x.imageSmoothingEnabled = false; x.drawImage(q.c, 0, 0, c.width, c.height); if (D.hi) x.drawImage(fine(id, '', s, n), 0, 0); else c.className = 'px'; return c;
}

function kickIcon(i) { const B = new Buf(17, 14, 2, 2); B.map(KICKS[i].px, KP, 0, 10 - KICKS[i].px.length); B.outline(); const c = B.canvas(); c.className = 'px'; return c; }

// ---------- комнаты ----------
const herring = (a, b, c) => (u, v) => { u = Math.floor(u); v = Math.floor(v); const p = Math.floor(u / 8) + Math.floor(v / 8), q = p % 2 ? u : v, r = p % 2 ? v : u; return q % 4 === 0 ? c : (r % 8 === 0 ? c : (Math.floor(q / 4) + p) % 2 ? a : b); };
const planks = (a, b, c) => (u, v) => { u = Math.floor(u); v = Math.floor(v); const r = Math.floor(v / 6); return v % 6 === 0 || (u + r * 17) % 34 === 0 ? c : (r * 7 + Math.floor((u + r * 17) / 34) * 3) % 3 ? a : b; };
const tiles = (a, b, c, n = 12) => (u, v) => { u = Math.floor(u); v = Math.floor(v); return u % n === 0 || v % n === 0 ? c : (Math.floor(u / n) + Math.floor(v / n)) % 2 ? a : b; };

// Опенспейс: два ряда столов ближе к зрителю, у каждого отдела свой угол и свой ковёр
const STAFFP = [[8, 150], [34, 150], [60, 150], [98, 150], [124, 150], [150, 150], [8, 174], [34, 174], [60, 174], [98, 174], [124, 174], [150, 174]];
// Ковры: где кодят и где сидит каждый отдел. [x, y, w, d, цвет, кант]
const rugs = (f, L) => (u, v) => { const x = Math.floor(u), y = Math.floor(v); for (const [a, b, w, d, c, e] of L) if (x >= a && y >= b && x < a + w && y < b + d) return x === a || y === b || x === a + w - 1 || y === b + d - 1 ? e : (x + y) % 4 ? c : mix(c, e, .18); return f(u, v); };
const zones = (a, ae, b, be) => [[32, 28, 122, 90, a, ae], [4, 140, 80, 23, b, be], [94, 140, 80, 23, b, be], [4, 165, 80, 21, b, be], [94, 165, 80, 21, b, be]];
const ROOMS = [
  { name: 'Общага, комната 667', W: 92, D: 88, H: 46, floor: herring('#d39a5c', '#c68a4c', '#a86f38'),
    wall: (u, v) => v < 1 ? '#fff6e6' : v < 20 ? ((u * 7 + v * 11) % 53 === 0 ? '#e8dcc4' : '#f4ead6') : v === 20 ? '#1f6a62' : v > 42 ? '#7a4a2a' : ((u * 5 + v * 7) % 61 === 0 ? '#3a9a8c' : '#46ac9c'), shade: .1,
    base: '#7a2a2a', bed: ['bunk', 44, 2], desks: [[30, 32], [64, 32], [64, 52]], fridge: ['fridge0', 1, 6], door: [68, 'door'], win: [], winL: [30], extra: [['pizza', 80, 70]],
    put: { flag: ['L', 26, 45], letters: ['R', 44, 46], scarf: ['R', 1, 42], ban: ['R', 24, 72], neon: ['R', 60, 45], funko: ['L', 1, 45], sneak: [1, 20], cans: [78, 1], bar: [18, 7], hookah: [28, 54], dj: [62, 72] } },
  { name: 'Однушка в Бирюлёво', W: 112, D: 104, H: 48, floor: herring('#b9975a', '#a9874c', '#876a38'),
    wall: (u, v) => v < 1 ? '#fff6e6' : v > 44 ? '#2f6a48' : (u % 12 === 6 && v % 12 === 4) || (u % 12 === 0 && v % 12 === 10) ? '#d8745a' : (u % 12 >= 5 && u % 12 <= 7 && v % 12 >= 3 && v % 12 <= 5) || ((u % 12 < 2 || u % 12 === 11) && v % 12 >= 9 && v % 12 <= 11) ? '#8fc07a' : u % 6 === 3 ? '#cfe0a4' : '#dcebb8', shade: .1,
    base: '#1f4a36', bed: ['sofabed', 72, 1], desks: [[32, 32], [74, 34], [74, 58], [32, 58]], fridge: ['fridge0', 1, 8], door: [80, 'door'], win: [44], winL: [], extra: [['pizza', 14, 76]],
    put: { flag: ['L', 28, 47], letters: ['L', 60, 47], scarf: ['R', 2, 28], ban: ['R', 26, 74], neon: ['R', 76, 47], funko: ['L', 1, 47], sneak: [1, 24], cans: [54, 1], bar: [3, 52], hookah: [36, 73], dj: [80, 84] } },
  { name: 'Хакерхаус с кентами', W: 132, D: 116, H: 50, floor: planks('#c79ad0', '#bb8cc6', '#9a6caa'),
    wall: (u, v, r) => v < 1 ? '#fff6e6' : v > 46 ? '#fff6e6' : r ? (v % 6 === 0 || (u + (Math.floor(v / 6) % 2) * 6) % 12 === 0 ? '#c8a8ec' : (Math.floor(u / 12) + Math.floor(v / 6)) % 5 === 0 ? '#6a3aa8' : '#7d4cc0') : (u % 24 < 1 ? '#e0c0e8' : '#f0d8f4'), shade: .06,
    base: '#3a1c64', bed: ['bigbed', 94, 1], desks: [[34, 34], [68, 35], [102, 36], [34, 62], [68, 62]], fridge: ['fridge1', 1, 8], door: [92, 'door'], win: [42], winL: [58], extra: [['sofa', 28, 96], ['pizza', 16, 78]],
    put: { flag: ['L', 28, 48], letters: ['L', 76, 49], scarf: ['R', 1, 30], ban: ['R', 34, 76], neon: ['R', 94, 48], funko: ['L', 1, 49], sneak: [1, 24], cans: [56, 1], bar: [70, 7], hookah: [92, 82], dj: [62, 98], atomic: [114, 60] } },
  { name: 'Офис на Савёловской', W: 176, D: 187, H: 52, staff: STAFFP, floor: rugs(tiles('#e4ddd0', '#d9d0c0', '#c3b8a4', 15), zones('#8fb4dc', '#5d8cc4', '#a9c8ea', '#6f9fd4')),
    wall: (u, v, r) => v < 1 ? '#fff6e6' : v > 48 ? '#1f5fc0' : v > 45 ? '#fff6e6' : r && u % 40 > 37 ? '#a8c4e0' : r ? '#e6f0fa' : '#f4f9ff', shade: .08,
    base: '#173a78', bed: ['pod', 114, 1], desks: [[40, 40], [80, 40], [120, 40], [40, 70], [80, 70], [120, 70], [40, 100]], fridge: ['fridge1', 1, 8], door: [100, 'doorGlass'], win: [46, 149], winL: [64, 138, 161], extra: [['cooler', 163, 2], ['plant', 1, 120], ['sofa', 147, 122]],
    put: { poster: ['L', 137, 51], board: ['R', 72, 49], coffee: [20, 1], rack: [36, 1], pong: [24, 121], arcade: [161, 24], art: ['L', 64, 51], gold: [161, 56], robot: [165, 76], bill: ['L', 24, 80], cup: ['L', 101, 51], flag: ['L', 33, 51], letters: ['L', 118, 50], scarf: ['R', 6, 50], ban: ['R', 50, 78], neon: ['R', 116, 50], funko: ['L', 3, 51], sneak: [1, 27], cans: [56, 1], bar: [78, 7], hookah: [117, 100], dj: [77, 124], atomic: [161, 94] } },
  { name: 'Москва-Сити, 54 этаж', W: 176, D: 187, H: 56, staff: STAFFP, floor: rugs(tiles('#1c2244', '#222a52', '#3a4478', 20), zones('#2c2a5c', '#ffc83a', '#26345e', '#c98a2a')),
    wall: (u, v, r) => v < 1 ? '#ffc83a' : v > 53 ? '#ffc83a' : u % 30 < 2 ? '#10142c' : v < 4 ? '#10142c' : null, shade: 0, glass: true,
    base: '#0c1024', bed: ['pod', 114, 1], desks: [[40, 40], [80, 40], [120, 40], [40, 70], [80, 70], [120, 70], [40, 100], [80, 100]], fridge: ['fridge1', 1, 8], door: [100, 'doorGlass'], win: [], winL: [], extra: [['cooler', 163, 2], ['plant', 1, 120], ['sofa', 147, 122]],
    put: { poster: ['L', 137, 55], board: ['R', 72, 53], coffee: [20, 1], rack: [36, 1], pong: [24, 121], arcade: [161, 24], art: ['L', 64, 55], gold: [161, 56], robot: [165, 76], bill: ['L', 24, 84], cup: ['L', 101, 55], flag: ['L', 33, 55], letters: ['L', 118, 54], scarf: ['R', 6, 54], ban: ['R', 50, 82], neon: ['R', 116, 54], funko: ['L', 3, 55], sneak: [1, 27], cans: [56, 1], bar: [78, 7], hookah: [117, 100], dj: [77, 124], atomic: [161, 94] } },
  { name: 'Сан-Франциско, гараж за 4 500 $', W: 176, D: 187, H: 50, staff: STAFFP, floor: rugs(planks('#f0dcb4', '#e6cfa2', '#c8ac7c'), zones('#f7b7a4', '#e8806a', '#9ad8d2', '#3aa8a4')),
    wall: (u, v, r) => v < 1 ? '#ffffff' : v > 46 ? '#0e7c86' : r ? (v % 5 === 0 ? '#1f9aa4' : '#35b8c0') : (v % 5 === 0 ? '#ffd0d8' : '#ffe6ea'), shade: .06,
    base: '#0a5a63', bed: ['bigbed', 114, 1], desks: [[40, 40], [80, 40], [120, 40], [40, 70], [80, 70], [120, 70], [40, 100], [80, 100]], fridge: ['fridge1', 1, 8], door: [100, 'doorGlass'], win: [46, 149], winL: [138, 161], extra: [['palm', 162, 1], ['surf', 166, 110], ['plant', 1, 120], ['sofa', 147, 122]],
    put: { poster: ['L', 137, 49], board: ['R', 72, 47], coffee: [20, 1], rack: [36, 1], pong: [24, 121], arcade: [161, 24], art: ['L', 64, 49], gold: [161, 56], robot: [165, 76], bill: ['L', 24, 78], cup: ['L', 101, 49], flag: ['L', 33, 49], letters: ['L', 118, 48], scarf: ['R', 6, 48], ban: ['R', 50, 76], neon: ['R', 116, 48], funko: ['L', 3, 49], sneak: [1, 27], cans: [56, 1], bar: [78, 7], hookah: [117, 100], dj: [77, 124], atomic: [161, 94] } }
];
const PHASES = {
  day: { sky: ['#ff6a45', '#ff9a63', '#ffc48c', '#ffe7c4'], cloud: '#fff6e8', cl2: '#ffd9b0', far: '#f08a68', near: '#d85a48', lit: '#ffe7c4', glass: '#ffd9b0', glass2: '#fff3dc', star: null, tint: null },
  dusk: { sky: ['#8a1230', '#c81f34', '#f0503a', '#ff9450'], cloud: '#ffb486', cl2: '#f0704a', far: '#a81e34', near: '#7a1230', lit: '#ffd23f', glass: '#f0653f', glass2: '#ffa060', star: '#ffe3b8', tint: '#ffc9a8' },
  night: { sky: ['#1b0714', '#350a20', '#560f2a', '#7d1732'], cloud: '#5e1830', cl2: '#430f26', far: '#430e26', near: '#260818', lit: '#ffd23f', glass: '#3a0f26', glass2: '#5e1c38', star: '#ffe3b8', tint: '#a88aa8' }
};
// Своя гамма у каждого жилья: небо днём, на закате и ночью. Дома и облака берут цвет от неба
const MOOD = [
  null,
  { day: ['#2f8f86', '#63b894', '#b4dca0', '#f2f3c4'], dusk: ['#123f4a', '#1f6f66', '#6aa860', '#f0d070'], night: ['#061a1e', '#0c2c2c', '#144238', '#1f5c46'], tint: ['#d8f0b0', '#8ab8a8'] },
  { day: ['#6a4fd0', '#a070e0', '#e39ae0', '#ffd6e2'], dusk: ['#33156a', '#6a2a9a', '#c04aa8', '#ff9aa0'], night: ['#0e0824', '#1e0f42', '#341a62', '#50288a'], tint: ['#f0b8f0', '#a090d8'] },
  { day: ['#2f7fd8', '#66aeec', '#a8d8f8', '#eaf7ff'], dusk: ['#14285e', '#2a5298', '#7a86c8', '#ffc0a0'], night: ['#050f24', '#0a1c3e', '#122c5a', '#1c4080'], tint: ['#c8d0ff', '#88a0d8'] },
  { day: ['#141a3c', '#2c2c64', '#8a4a6a', '#ffb040'], dusk: ['#0c0f2a', '#251c4e', '#7a2a5a', '#ff8a30'], night: ['#04060f', '#0a0e22', '#141a38', '#2a2650'], tint: ['#ffd0a0', '#98a0d8'] },
  { day: ['#ff6fa8', '#ff9a9a', '#ffcaa0', '#fff2cc'], dusk: ['#7a2a8a', '#e04a88', '#ff8a6a', '#ffd27a'], night: ['#1a0a34', '#3a1454', '#6a2468', '#a83a70'], tint: ['#ffc0b0', '#b898d0'] }
];
const phaseOf = (stage, ph) => { const m = MOOD[stage], P = PHASES[ph]; if (!m) return P; const s = m[ph], n = ph === 'night', d = stage === 4; return { sky: s, cloud: n ? lite(s[3], .12) : d ? lite(s[2], .25) : lite(s[3], .4), cl2: n ? s[2] : d ? s[2] : mix(s[2], s[3], .5), far: n ? s[1] : dark(mix(s[1], s[2], .4), .16), near: n ? dark(s[0], .1) : dark(s[ph === 'day' ? 1 : 0], ph === 'day' ? .34 : .1), lit: ph === 'day' && !d ? lite(s[3], .3) : '#ffd23f', glass: n ? s[1] : s[2], glass2: n ? s[2] : lite(s[3], .3), star: n || d ? '#ffe3b8' : ph === 'dusk' ? P.star : null, tint: ph === 'day' ? null : m.tint[ph === 'dusk' ? 0 : 1] }; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hash = (a, b = 0) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967296; };

function skyCanvas(w, h, stage, ph) {
  const P = phaseOf(stage, ph), B = new Buf(w, h), n = P.sky.length;
  for (let y = 0; y < h; y++) { const t = Math.min(.999, y / h) * (n - 1), i = Math.floor(t), f = t - i; for (let x = 0; x < w; x++) { const b = (BAYER[(y % 4) * 4 + x % 4] + .5) / 16, g = Math.max(0, Math.min(1, (f - .5) * 2.4 + .5)); B.d[y * w + x] = col(P.sky[g > b ? i + 1 : i]); } }
  if (P.star) for (let i = 0; i < w * h / 700; i++) B.set(hash(i, 1) * w, hash(i, 2) * h * .6, hash(i, 3) > .5 ? P.star : P.cloud);
  const cloud = (cx, cy, r, c) => { for (let y = -r; y <= r * .5; y++) for (let x = -r * 2.6; x < r * 2.6; x++) { const e = Math.min(1, Math.hypot(x / 2.6, y * (y > 0 ? 2.2 : 1)) / r); const k = Math.hypot((x - r) / 1.6, (y + r * .35) * 1.2) / r; const m = Math.min(e, k + .15); if (m < .72 || (m < 1 && (1 - m) / .28 > (BAYER[((y + 64) % 4) * 4 + ((x + 256 | 0) % 4)] + .5) / 16)) B.set(cx + x, cy + y, c); } };
  for (let i = 0; i < 5; i++) cloud(hash(i, stage + 11) * w, h * (.1 + .5 * hash(i, stage + 21)), 6 + hash(i, 5) * 10, i % 2 ? P.cloud : P.cl2);
  const bl = (x, top, bw, c, win) => { B.rect(x, top, bw, h - top, c); if (win) for (let yy = top + 3; yy < h; yy += 5) for (let xx = x + 2; xx < x + bw - 2; xx += 4) if (hash(xx, yy) > (ph === 'day' ? .75 : .5)) B.rect(xx, yy, 2, 2, P.lit); };
  const G = h;
  if (stage === 0) { // ГЗ
    for (let i = 0; i < w; i += 14) bl(i, G - 14 - hash(i, 3) * 12, 13, P.far, false);
    const c = Math.floor(w * .8), st = (ww, t) => bl(c - ww, G - t, ww * 2, P.near, true); st(34, 26); st(22, 42); st(11, 66); st(6, 78); B.rect(c - 2, G - 92, 4, 16, P.near); B.rect(c - 1, G - 104, 2, 14, P.near); B.rect(c - 2, G - 107, 4, 4, '#ffd23f'); for (const s of [-28, 24]) { B.rect(c + s, G - 38, 6, 14, P.near); B.rect(c + s + 2, G - 44, 2, 8, P.near); }
  } else if (stage < 3) { for (let i = 0; i < w + 20; i += 30) bl(i - 6, G - 30 - Math.floor(hash(i, 4) * 26), 27, P.far, false); for (let i = 0; i < w; i += 38) bl(i + 6, G - 18 - Math.floor(hash(i, 9) * 26), 30, P.near, true); }
  else if (stage === 3) { for (let i = 0; i < w; i += 22) bl(i, G - 24 - hash(i, 4) * 30, 20, P.far, true); const c = Math.floor(w * .16); B.rect(c - 1, G - 120, 2, 120, P.near); B.rect(c - 3, G - 76, 6, 10, P.near); B.rect(c - 2, G - 60, 5, 60, P.near); B.rect(c - 5, G - 24, 11, 24, P.near); }
  else if (stage === 5) { const rd = ph === 'night' ? '#8a1f1a' : '#d8321f', dk = ph === 'night' ? '#5a120f' : '#a81f14'; for (let x = 0; x < w; x++) B.rect(x, G - 22 - Math.floor(12 * Math.sin(x / 38) + 8 * Math.sin(x / 17 + 1)), 1, 60, P.far); B.rect(0, G - 12, w, 12, ph === 'day' ? '#4aa6b8' : ph === 'dusk' ? '#8a3a5a' : '#1c1a34'); for (let i = 0; i < w / 5; i++) B.rect(hash(i, 6) * w, G - 11 + hash(i, 7) * 10, 5, 1, P.lit); const a = Math.floor(w * .12), b = Math.floor(w * .88), y0 = G - 26; for (let x = 0; x < w; x++) { const t = (x - (a + b) / 2) / ((b - a) / 2), yy = x < a ? y0 - 58 + (a - x) * 1.1 : x > b ? y0 - 58 + (x - b) * 1.1 : y0 - 6 - 52 * t * t; if (yy < y0) { B.rect(x, yy, 1, 2, rd); if (x % 6 === 0) B.rect(x, yy, 1, y0 - yy, dk); } } B.rect(0, y0, w, 3, rd); B.rect(0, y0 + 3, w, 1, dk); for (const x of [a, b]) { B.rect(x - 4, y0 - 60, 3, 86, rd); B.rect(x + 2, y0 - 60, 3, 86, rd); B.rect(x - 1, y0 - 60, 3, 86, null); for (const k of [-58, -42, -26, -10]) B.rect(x - 4, y0 + k, 9, 3, dk); } for (let i = 0; i < 6; i++) cloud(i / 5 * w, G - 2, 9, P.cloud); }
  else { for (let i = 0; i < 9; i++) { const x = Math.floor(i / 9 * w), t = 40 + hash(i, 7) * 90; bl(x, G - t, 16 + hash(i, 8) * 12, i % 2 ? P.near : P.far, true); } for (let i = 0; i < 8; i++) cloud(i / 7 * w, G - 6 - hash(i, 31) * 10, 13, P.cloud); }
  return B.canvas();
}
function windowFlat(P, w = 24, h = 24) { const B = new Buf(w + 2, h + 6, 1, 1); B.rect(0, 0, w, h, '#fff6e6'); B.rect(2, 2, w - 4, h - 4, P.glass); for (let i = 0; i < 9; i++) B.rect(4 + i, 13 - i, 2, 1, P.glass2); for (let i = 0; i < 4; i++) B.rect(4 + i * 5, h - 8 - (i * 5) % 7, 4, 8, P.near); for (let i = 0; i < 4; i++) B.rect(5 + i * 5, h - 6 - (i * 3) % 4, 1, 1, P.lit); B.rect(w / 2 - 1, 2, 2, h - 4, '#fff6e6'); B.rect(2, h / 2 - 2, w - 4, 1, '#fff6e6'); B.rect(-1, h, w + 2, 2, '#e8dcc4'); return B.outline(); }
function roomShell(stage, ph) {
  const R = ROOMS[stage], P = phaseOf(stage, ph), { W, D, H } = R, TH = 5, BH = 9;
  const B = new Buf(W + D + 2 * TH + 8, (W + D) / 2 + H + BH + 20, D + TH + 4, H + 12);
  const wl = r => (u, v) => { let c = R.wall(Math.floor(u), v, r); if (c === null) { c = ((Math.floor(u) + v * 2) % 60 < 5) ? P.glass2 : v > 30 && hash(Math.floor((u + (r ? 200 : 0)) / 7), 3) * 30 > 52 - v ? ((Math.floor(u) % 3 === 1 && v % 4 === 1) ? P.lit : P.near) : P.glass; } else if (!r) c = dark(c, R.shade + .04); const e = r ? u : D + TH - u; return e < 5 && !R.glass ? dark(c, .06) : c; };
  B.box(-TH, -TH, 0, TH, D + TH, H, { t: '#fff6e6', r: wl(0), l: '#e8cfae' });
  B.box(0, -TH, 0, W, TH, H, { t: '#fff6e6', l: wl(1), r: '#d8b894' });
  B.box(-TH, D, -BH, W + TH, 0, BH + 0, { l: null });
  B.box(0, 0, -BH, W, D, BH, { t: R.floor, l: (u, v) => v < 2 ? lite(R.base, .25) : R.base, r: (u, v) => v < 2 ? R.base : dark(R.base, .35) });
  B.box(-TH, -TH, -BH, TH, D + TH, BH, { l: R.base }); B.box(0, -TH, -BH, W, TH, BH, { r: dark(R.base, .35) });
  // тень вдоль стен
  B.outline(); const S = B.sprite();
  const c = S.c, x = c.getContext('2d');
  const put = (flat, side, at, z) => { const q = flat.skew(side === 'L' ? -1 : 1).canvas(); if (side === 'L') x.drawImage(q, S.ox - (at + flat.w), S.oy + Math.floor(at / 2) - z); else x.drawImage(q, S.ox + at, S.oy + Math.floor(at / 2) - z); };
  R.win.forEach(a => put(windowFlat(P), 'R', a, 40)); R.winL.forEach(a => put(windowFlat(P), 'L', a, 40));
  return S;
}
