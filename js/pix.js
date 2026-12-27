// Пиксельный набор: растровый шрифт, изометрические кубики, обводка, спрайты-строки.
'use strict';
const INK = '#1c1118';

// ---------- цвет ----------
const _cc = new Map();
function col(hex) {
  let v = _cc.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    _cc.set(hex, v);
  }
  return v;
}
function mix(a, b, t) {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
  const f = s => Math.round(((p >> s) & 255) * (1 - t) + ((q >> s) & 255) * t);
  return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
}
const lite = (c, t = .25) => mix(c, '#ffffff', t);
const dark = (c, t = .25) => mix(c, '#2a0a1e', t);

// ---------- буфер ----------
class Buf {
  constructor(w, h, ox = 0, oy = 0) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.d = new Uint32Array(w * h); }
  set(x, y, c) {
    if (!c) return;
    x = Math.floor(x) + this.ox; y = Math.floor(y) + this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = col(c);
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  map(rows, pal, x = 0, y = 0, flip = false) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch !== '.' && ch !== ' ') this.set(x + (flip ? r.length - 1 - i : i), y + j, pal[ch]); } });
    return this;
  }
  // Изометрический кубик. 1 единица по оси = 1 пиксель по ширине экрана.
  box(x, y, z, w, d, h, C) {
    const val = (c, u, v) => typeof c === 'function' ? c(u, v) : c;
    if (C.t) for (let sx = Math.ceil(x - y - d); sx < x + w - y; sx++) {
      const cx = sx + .5, X0 = Math.max(x, y + cx), X1 = Math.min(x + w, y + d + cx);
      const a = Math.floor(X0 - cx / 2 - z - h), b = Math.floor(X1 - cx / 2 - z - h);
      for (let sy = a; sy < b; sy++) { const X = sy + .5 + z + h + cx / 2; this.set(sx, sy, val(C.t, X - x, X - cx - y)); }
    }
    if (C.l) for (let i = 0; i < w; i++) {
      const X = x + i + .5, top = Math.floor((X + y + d) / 2 - z - h), sx = Math.floor(X - y - d);
      for (let v = 0; v < h; v++) this.set(sx, top + v, val(C.l, i, v));
    }
    if (C.r) for (let i = 0; i < d; i++) {
      const Y = y + d - i - .5, top = Math.floor((x + w + Y) / 2 - z - h), sx = Math.floor(x + w - Y);
      for (let v = 0; v < h; v++) this.set(sx, top + v, val(C.r, i, v));
    }
    return this;
  }
  // Кубик одного цвета с автоматическим светом
  cube(x, y, z, w, d, h, c) {
    const t = lite(c, .22), l = c, r = dark(c, .28), e = lite(c, .45);
    return this.box(x, y, z, w, d, h, { t, l: (u, v) => v === 0 ? e : l, r: (u, v) => v === 0 ? t : r });
  }
  outline(c = INK) {
    const o = col(c), { w, h, d } = this, src = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (src[i]) continue;
      if ((x && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y && src[i - w]) || (y < h - 1 && src[i + w])) d[i] = o;
    }
    return this;
  }
  // Сдвиг плоской картинки на стену: dir=-1 левая стена, dir=1 правая
  skew(dir) {
    const n = new Buf(this.w, this.h + Math.ceil(this.w / 2) + 1);
    for (let x = 0; x < this.w; x++) {
      const s = dir > 0 ? Math.floor(x / 2) : Math.floor((this.w - 1 - x) / 2);
      for (let y = 0; y < this.h; y++) n.d[(y + s) * n.w + x] = this.d[y * this.w + x];
    }
    return n;
  }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const x = c.getContext('2d'), im = x.createImageData(this.w, this.h);
    new Uint32Array(im.data.buffer).set(this.d); x.putImageData(im, 0, 0); return c;
  }
  // Обрезка по содержимому → готовый спрайт с точкой привязки
  sprite() {
    let a = this.w, b = this.h, c = -1, e = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.d[y * this.w + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; }
    if (c < 0) return { c: new Buf(1, 1).canvas(), ox: 0, oy: 0, w: 1, h: 1 };
    const n = new Buf(c - a + 1, e - b + 1);
    for (let y = 0; y < n.h; y++) for (let x = 0; x < n.w; x++) n.d[y * n.w + x] = this.d[(y + b) * this.w + x + a];
    return { c: n.canvas(), ox: this.ox - a, oy: this.oy - b, w: n.w, h: n.h, d: n.d };
  }
}

// ---------- шрифт ----------
const G = {
  'А': '.XX./X..X/X..X/XXXX/X..X/X..X', 'Б': 'XXXX/X.../XXX./X..X/X..X/XXX.', 'В': 'XXX./X..X/XXX./X..X/X..X/XXX.',
  'Г': 'XXXX/X.../X.../X.../X.../X...', 'Д': '..XX./.X.X./.X.X./.X.X./XXXXX/X...X', 'Е': 'XXXX/X.../XXX./X.../X.../XXXX',
  'Ё': '^X..X/..../XXXX/X.../XXX./X.../X.../XXXX', 'Ж': 'X.X.X/X.X.X/.XXX./X.X.X/X.X.X/X.X.X', 'З': 'XXX./...X/.XX./...X/...X/XXX.',
  'И': 'X..X/X..X/X.XX/XX.X/X..X/X..X', 'Й': '^.XX./..../X..X/X..X/X.XX/XX.X/X..X/X..X', 'К': 'X..X/X.X./XX../X.X./X..X/X..X',
  'Л': '..XXX/.X..X/.X..X/.X..X/.X..X/X...X', 'М': 'X...X/XX.XX/X.X.X/X...X/X...X/X...X', 'Н': 'X..X/X..X/XXXX/X..X/X..X/X..X',
  'О': '.XX./X..X/X..X/X..X/X..X/.XX.', 'П': 'XXXX/X..X/X..X/X..X/X..X/X..X', 'Р': 'XXX./X..X/X..X/XXX./X.../X...',
  'С': '.XXX/X.../X.../X.../X.../.XXX', 'Т': 'XXXXX/..X../..X../..X../..X../..X..', 'У': 'X..X/X..X/.XXX/...X/...X/XXX.',
  'Ф': '..X../.XXX./X.X.X/X.X.X/.XXX./..X..', 'Х': 'X..X/X..X/.XX./.XX./X..X/X..X', 'Ц': 'X..X./X..X./X..X./X..X./XXXXX/....X',
  'Ч': 'X..X/X..X/.XXX/...X/...X/...X', 'Ш': 'X.X.X/X.X.X/X.X.X/X.X.X/X.X.X/XXXXX', 'Щ': 'X.X.X./X.X.X./X.X.X./X.X.X./XXXXXX/.....X',
  'Ъ': 'XX.../.X.../.XXX./.X..X/.X..X/.XXX.', 'Ы': 'X...X/X...X/XX..X/X.X.X/X.X.X/XX..X', 'Ь': 'X.../X.../XXX./X..X/X..X/XXX.',
  'Э': 'XXX./...X/.XXX/...X/...X/XXX.', 'Ю': 'X..X./X.X.X/XXX.X/X.X.X/X.X.X/X..X.', 'Я': '.XXX/X..X/X..X/.XXX/.X.X/X..X',
  'D': 'XXX./X..X/X..X/X..X/X..X/XXX.', 'F': 'XXXX/X.../XXX./X.../X.../X...', 'G': '.XXX/X.../X.XX/X..X/X..X/.XXX',
  'I': 'XXX/.X./.X./.X./.X./XXX', 'J': '..XX/...X/...X/...X/X..X/.XX.', 'L': 'X.../X.../X.../X.../X.../XXXX',
  'N': 'X..X/XX.X/XX.X/X.XX/X.XX/X..X', 'Q': '.XX./X..X/X..X/X..X/X.X./.X.X', 'R': 'XXX./X..X/X..X/XXX./X.X./X..X',
  'S': '.XXX/X.../.XX./...X/...X/XXX.', 'U': 'X..X/X..X/X..X/X..X/X..X/.XX.', 'V': 'X...X/X...X/X...X/.X.X./.X.X./..X..',
  'W': 'X...X/X...X/X...X/X.X.X/X.X.X/.X.X.', 'Y': 'X...X/X...X/.X.X./..X../..X../..X..', 'Z': 'XXXX/...X/..X./.X../X.../XXXX',
  '0': '.XX./X..X/X.XX/XX.X/X..X/.XX.', '1': '.X/XX/.X/.X/.X/.X', '2': 'XXX./...X/.XX./X.../X.../XXXX', '3': 'XXX./...X/.XX./...X/...X/XXX.',
  '4': 'X..X/X..X/XXXX/...X/...X/...X', '5': 'XXXX/X.../XXX./...X/...X/XXX.', '6': '.XX./X.../XXX./X..X/X..X/.XX.', '7': 'XXXX/...X/..X./..X./.X../.X..',
  '8': '.XX./X..X/.XX./X..X/X..X/.XX.', '9': '.XX./X..X/X..X/.XXX/...X/.XX.',
  '.': './././././X', ',': '../../../../.X/X.', '!': 'X/X/X/X/./X', '?': 'XXX./...X/..X./.X../..../.X..', ':': '././X/././X', ';': '../../.X/../.X/X.',
  '-': '.../.../XXX/.../.../...', '+': '.../.X./XXX/.X./.../...', '=': '.../XXX/.../XXX/.../...', '%': 'X..X/...X/..X./.X../X.../X..X',
  '(': '.X/X./X./X./X./.X', ')': 'X./.X/.X/.X/.X/X.', '"': 'X.X/X.X/.../.../.../...', "'": 'X/X/./././.', '/': '..X/..X/.X./.X./X../X..',
  '₽': '.XXX./.X..X/.XXX./XXX../.X.../.X...', '$': '.XXX/X.X./.XX./..XX/X.XX/XXX.', '*': '.../X.X/.X./X.X/.../...', '#': '.X.X./XXXXX/.X.X./.X.X./XXXXX/.X.X.',
  '<': '..X/.X./X../X../.X./..X', '>': 'X../.X./..X/..X/.X./X..', '{': '.XX/.X./X../X../.X./.XX', '}': 'XX./.X./..X/..X/.X./XX.', '_': '..../..../..../..../..../XXXX',
  '×': '.../X.X/.X./X.X/.../...', '&': '.X../X.X./.X../X.XX/X.X./.X.X', '@': '.XXX./X...X/X.XXX/X.XXX/X..../.XXX.', '~': '..../..../.X.X/X.X./..../....', '№': 'X..X.X/XX.X.X/X.XX../X..X.X/X..X.X/X..X..'
};
for (const [a, b] of ['AА', 'BВ', 'CС', 'EЕ', 'HН', 'KК', 'MМ', 'OО', 'PР', 'TТ', 'XХ']) G[a] = G[b];
G['—'] = G['-']; G['–'] = G['-']; G['«'] = G['"']; G['»'] = G['"'];
const FONT = {};
for (const k in G) { let s = G[k], up = 0; if (s[0] === '^') { s = s.slice(1); up = 2; } const r = s.split('/'); FONT[k] = { r, w: r[0].length, up }; }
function textW(s) { let w = 0; for (const ch of s.toUpperCase()) { const g = FONT[ch]; w += g ? g.w + 1 : 3; } return Math.max(0, w - 1); }
function drawText(B, s, x, y, c) {
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch]; if (!g) { x += 3; continue; }
    g.r.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') B.set(x + i, y + j - g.up, c); });
    x += g.w + 1;
  }
  return x;
}
const _tc = new Map();
function textSprite(s, c, out) {
  const k = s + '|' + c + '|' + (out || ''); let r = _tc.get(k);
  if (!r) {
    const B = new Buf(textW(s) + 4, 12); drawText(B, s, 2, 4, c); if (out) B.outline(out);
    r = B.canvas(); if (_tc.size > 500) _tc.clear(); _tc.set(k, r);
  }
  return r;
}
function wrapText(s, max) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (textW(t) > max && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
const _bc = new Map();
// Табличка с репликой: имя цветом, текст чёрным
function bubble(name, text, nameCol = '#d81e2c', max = 84) {
  const k = name + '|' + text + '|' + max; let r = _bc.get(k); if (r) return r;
  const lines = wrapText(text, max), nm = name ? 1 : 0;
  const w = Math.max(...lines.map(textW), name ? textW(name) : 0) + 10, h = (lines.length + nm) * 9 + 6;
  const B = new Buf(w + 2, h + 6, 1, 1);
  B.rect(0, 0, w, h, '#fff6e6'); B.rect(0, h - 1, w, 1, '#e8cfae');
  B.rect(w / 2 - 2, h, 4, 1, '#fff6e6'); B.rect(w / 2 - 1, h + 1, 2, 1, '#fff6e6'); B.outline();
  if (name) drawText(B, name, Math.floor((w - textW(name)) / 2), 4, nameCol);
  lines.forEach((l, i) => drawText(B, l, Math.floor((w - textW(l)) / 2), 4 + (i + nm) * 9, INK));
  r = B.canvas(); if (_bc.size > 160) _bc.clear(); _bc.set(k, r); return r;
}
