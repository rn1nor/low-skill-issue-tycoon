// Что люди делают с предметами. Каждое действие: зашёл (in) → делает (loop) → вышел (out).
// t идёт в секундах от начала фазы. Рисуем прямо в сцену: r контекст, p экранная точка, W.t общее время.
'use strict';
// ---------- отдельная голова, чтобы класть её на подушку ----------
function headSprite(id, o = {}) {
  const k = 'H' + id + (o.shut ? 's' : '') + (o.open ? 'o' : ''); let s = _ch.get(k); if (s) return s;
  const C = CH[id], P = { ...PB, ...C, B: SK[C.skin || 0] }, B = new Buf(20, 22, 3, 6); P.C = C.C || dark(C.A || '#3a2a22', .3); P.A = C.A || P.C;
  B.map(FACE, P, 0, 0); if (o.shut) for (const x of [3, 9]) { B.set(x, 6, P.B); B.set(x + 1, 6, P.B); B.set(x, 7, P.E); B.set(x + 1, 7, P.E); B.set(x - 1, 7, P.E); }
  if (o.open) { B.rect(6, 9, 2, 2, '#7a2a2a'); } const hr = HAIR[C.hair]; B.map(hr[0], P, hr[1], hr[2]); for (const e of C.x || []) if (e !== 'phones' && e !== 'shades' && !(o.shut && e === 'specs')) B.map(EXTRA[e][0], P, EXTRA[e][1], EXTRA[e][2]);
  B.outline(); s = B.sprite(); s.ax = s.ox + 7; s.ay = s.oy + 11; _ch.set(k, s); return s;
}
// Тело без рук и с поджатыми ногами, для турника
function hangSprite(id, kick) {
  const k = 'G' + id + kick; let s = _ch.get(k); if (s) return s; const C = CH[id], sk = SK[C.skin || 0], P = { ...PB, ...C, B: sk, b: dark(sk, .18), h: dark(C.H, .32), t: dark(C.T || PB.T, .35), s: dark(C.S || PB.S, .3) }, B = new Buf(28, 40, 7, 9); P.C = C.C || dark(C.A || '#3a2a22', .3); P.A = C.A || P.C;
  B.map(kick ? ['..TTTTTT..', '..TTTTTT..', '...tt.TT..', '...ss.SS..'] : ['..TTTTTT..', '..TT..TT..', '..TT..TT..', '..SS..SS..'], P, 2, 17); B.map(BODY[C.body].map((r, i) => i ? '.' + r.slice(1, 9).replace(/B/g, 'H') + '.' : r), P, 2, 11); B.map(FACE, P, 0, 0); if (kick) { B.rect(3, 6, 2, 1, P.B); B.rect(9, 6, 2, 1, P.B); B.rect(6, 9, 2, 1, '#7a2a2a'); }
  const hr = HAIR[C.hair]; B.map(hr[0], P, hr[1], hr[2]); for (const e of C.x || []) B.map(EXTRA[e][0], P, EXTRA[e][1], EXTRA[e][2]); B.outline(); s = B.sprite(); s.ax = s.ox + 7; s.ay = s.oy + 11; s.sk = sk; s.H = C.H; _ch.set(k, s); return s;
}
// ---------- дым: пухлые облачка с дизерингом ----------
const _puff = []; for (let r = 1; r < 10; r++) { const B = new Buf(r * 2 + 2, r * 2 + 2); for (let y = 0; y < r * 2 + 2; y++) for (let x = 0; x < r * 2 + 2; x++) { const d = Math.hypot(x - r - .5, y - r - .5) / r, l = Math.hypot(x - r + r * .3, y - r + r * .35) / r; if (d < 1 && (1 - d) * 2.4 > (BAYER[(y % 4) * 4 + x % 4] + .5) / 16) B.set(x, y, l < .7 ? '#ffffff' : '#e8d8dc'); } _puff.push(B.canvas()); }
const puff = (r, x, y, rad, a = 1) => { const c = _puff[Math.max(0, Math.min(8, Math.round(rad) - 1))]; r.globalAlpha = a; r.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); r.globalAlpha = 1; };
const px = (r, x, y, w, h, c) => { r.fillStyle = c; r.fillRect(Math.round(x), Math.round(y), w, h); };
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

// ---------- телефон с лентой: тикток и твиттер ----------
const FW = 24, FH = 38, _reel = {};
function reel(kind, i, f) { // один ролик 20×32
  const k = kind + i + '_' + f; if (_reel[k]) return _reel[k]; const B = new Buf(20, 32), h = hash(i, 77), tk = kind === 'tt';
  if (tk) {
    const v = i % 6;
    if (v === 0) { B.rect(0, 0, 20, 32, '#7fd0ff'); B.rect(0, 14, 20, 18, '#c98a4b'); for (let q = 0; q < 3; q++) { B.rect(3 + q * 6, 14, 2, 18, '#8a94a4'); for (let y = 0; y < 5; y++) B.rect(1 + q * 6, 15 + (y * 4 + f * 2) % 18, 6, 1, '#7a4a2a'); } B.rect(8, 20 - (f % 2), 4, 6, '#2f7de1'); B.rect(8, 16 - (f % 2), 4, 4, '#ffd9b0'); B.rect(8, 15 - (f % 2), 4, 2, '#e5262d'); B.rect(1, 8 + f, 5, 9, '#e5262d'); B.rect(2, 9 + f, 3, 3, '#fff6e6'); for (let q = 0; q < 3; q++) B.set(15, 10 + (q * 6 + f * 2) % 18, '#ffd23f'); }
    else if (v === 1) { B.rect(0, 0, 20, 32, f % 2 ? '#8a1f6a' : '#5a1f8a'); B.rect(4, 26, 12, 2, '#ff9dd0'); const s = f % 2 ? 1 : -1; B.rect(8 + s, 8, 5, 5, '#ffd9b0'); B.rect(7 + s, 6, 7, 3, '#1c1118'); B.rect(8, 13, 5, 7, '#ffd23f'); B.rect(8, 20, 2, 6, '#1c1118'); B.rect(11, 20, 2, 6, '#1c1118'); B.rect(s > 0 ? 13 : 5, 9, 2, 5, '#ffd9b0'); B.rect(s > 0 ? 5 : 13, 14, 3, 2, '#ffd9b0'); }
    else if (v === 2) { B.rect(0, 0, 20, 32, '#ffe0b0'); B.map(['O..........O', 'OO........OO', 'OPO......OPO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OKKOOOOOOKKO', 'OKKOOOOOOKKO', 'OOOOOPPOOOOO', f % 2 ? 'OOOOKKKKOOOO' : 'OOOOOKKOOOOO', f % 2 ? 'OOOOKRRKOOOO' : 'OOOOOOOOOOOO', '.OOOOOOOOOO.'], { O: '#ff9a3d', K: INK, P: '#ff9db0', R: '#e5262d' }, 3, 10); drawText(B, 'МЯУ', 3, 2, INK); }
    else if (v === 3) { B.rect(0, 0, 20, 32, '#d8f0ee'); B.rect(3, 10, 14, 16, '#ff9db0'); for (let q = 0; q < f + 1; q++) { B.rect(3, 10 + q * 4, 14, 3, '#ffc7d6'); B.rect(3, 13 + q * 4, 14, 1, '#b8506a'); } B.rect(2, 9 + f * 4, 17, 2, '#8a94a4'); B.rect(16, 8 + f * 4, 4, 4, '#5a3a2a'); }
    else if (v === 4) { B.rect(0, 0, 20, 32, '#23283a'); B.rect(2, 3, 16, 22, '#3a4a6a'); B.rect(7, 7, 6, 6, '#f4c08e'); B.rect(7, 5, 6, 3, '#4a3020'); B.rect(5, 13, 10, 8, '#e5262d'); B.rect(f % 2 ? 1 : 3, f % 2 ? 9 : 13, 4, 5, '#f4c08e'); B.rect(15, 13, 3, 5, '#f4c08e'); B.rect(14, 9, 4, 5, INK); B.set(15, 10, '#ffffff'); }
    else { B.rect(0, 0, 20, 32, '#101018'); B.rect(0, 0, 20, 14, '#c98a4b'); B.rect(5, 3, 10, 8, '#ffd9b0'); B.rect(5, 2, 10, 3, '#5a3420'); B.rect(7, 6, 1, 1, INK); B.rect(12, 6, 1, 1, INK); B.rect(8, 9, 4, 1 + f % 2, '#7a2a2a'); B.rect(0, 14, 20, 1, '#ffffff'); for (let q = 0; q < 4; q++) B.rect((q * 7 + f * 2) % 20, 18 + q * 3, 4, 2, ['#2fbf6a', '#ffd23f', '#e5262d', '#7fd0ff'][q]); }
    B.map(['R.R', 'RRR', '.R.'], { R: '#ff3d5a' }, 16, 17); B.rect(16, 22, 3, 2, '#ffffff'); B.rect(16, 26, 3, 2, '#ffffff'); B.rect(1, 28, 9, 1, '#ffffff'); B.rect(1, 30, 6, 1, '#d8d0d8');
  } else if (kind === 'op') {
    const v = i % 4, sk = '#ffd9b0'; B.rect(0, 0, 20, 32, v === 3 ? '#ff8a1f' : '#7fd0ff');
    if (v === 0) { B.rect(0, 22, 20, 10, '#2f7de1'); for (let q = 0; q < 4; q++) B.rect((q * 6 + f) % 20, 23 + q % 3 * 2, 4, 1, '#d8f4ff'); B.rect(3, 19 + f % 2, 14, 5, '#8a5224'); B.rect(9, 5 + f % 2, 1, 14, '#5a3420'); B.rect(4, 7 + f % 2, 11, 8, '#fff6e6'); B.rect(8, 9 + f % 2, 3, 3, INK); }
    else if (v === 1) { B.rect(5, 6, 10, 3, '#ffd23f'); B.rect(3, 8, 14, 2, '#ffd23f'); B.rect(6, 7, 8, 1, '#e5262d'); B.rect(6, 10, 8, 7, sk); B.rect(7, 12, 1, 2, INK); B.rect(12, 12, 1, 2, INK); B.rect(8, 15, 4, 1 + f % 2, '#7a2a2a'); B.rect(5, 17, 10, 9, '#e5262d'); B.rect(9, 17, 2, 9, sk); }
    else if (v === 2) { for (let q = 0; q < 8; q++) B.rect((q * 5 + f * 3) % 20, q * 4, 1, 6, '#ffffff'); B.rect(0, 11, 9 + f * 3, 6, sk); B.rect(7 + f * 3, 9, 6, 9, sk); B.rect(12 + f * 3, 11, 1, 5, '#c98a4b'); }
    else { B.rect(0, 0, 20, 5, INK); B.rect(0, 25, 20, 7, INK); B.rect(4, 8, 12, 13, sk); B.rect(3, 6, 14, 4, '#2f9a4a'); B.rect(6, 13, 2, 2, INK); B.rect(12, 13, 2, 2, INK); B.rect(7, 18, 6, 1 + f % 2, '#7a2a2a'); }
    B.rect(2, 28, 16, 1, '#ffffff'); B.rect(4, 30, 12, 1, '#ffd23f');
  } else {
    B.rect(0, 0, 20, 32, '#0e1116'); const cs = ['#e5262d', '#ffd23f', '#2aa198', '#8a5cc2', '#ff8a1f', '#7fd0ff'];
    for (let q = 0; q < 3; q++) { const y = 1 + q * 11, c = cs[(i + q * 2) % 6]; B.rect(1, y, 4, 4, c); B.rect(2, y + 1, 1, 1, INK); B.rect(4, y + 1, 1, 1, INK); B.rect(6, y, 7, 1, '#ffffff'); B.rect(14, y, 2, 1, '#3f9aff'); B.rect(6, y + 2, 12, 1, '#a8b0ba'); B.rect(6, y + 4, 6 + (i * 3 + q * 5) % 7, 1, '#a8b0ba'); if ((i + q) % 3 === 0) { B.rect(6, y + 6, 12, 2, c); B.rect(7, y + 6, 3, 1, '#ffffff'); } B.rect(6, y + 8, 2, 1, '#5a6472'); B.rect(11, y + 8, 2, 1, (i + q + f) % 4 ? '#5a6472' : '#ff3d7a'); B.rect(16, y + 8, 2, 1, '#5a6472'); B.rect(0, y + 10, 20, 1, '#2a2f38'); }
  }
  return _reel[k] = B.canvas();
}
let _phone; const _pc = document.createElement('canvas'); _pc.width = 20; _pc.height = 32;
function drawPhone(r, x, y, kind, t, seed = 0) { // большой телефон над головой
  if (!_phone) { const B = new Buf(FW + 2, FH + 6, 1, 1); B.rect(1, 0, FW - 2, FH, '#3a3448'); B.rect(0, 1, FW, FH - 2, '#3a3448'); B.rect(1, 1, FW - 2, FH - 2, '#1c1118'); B.rect(FW / 2 - 2, FH, 4, 1, '#3a3448'); B.rect(FW / 2 - 1, FH + 1, 2, 1, '#3a3448'); B.outline(); _phone = B.canvas(); }
  x = Math.round(x - FW / 2); y = Math.round(y - FH - 4); r.drawImage(_phone, x - 1, y - 1);
  const D = kind === 'tw' ? 1.1 : kind === 'op' ? 1.3 : 1.9, n = Math.floor(t / D), q = t % D, sc = q < .22 && n ? 1 - ease(q / .22) : 0, c = _pc.getContext('2d'), f = Math.floor(t * 5) % 4; const s = Math.round(sc * 32);
  c.drawImage(reel(kind, n + seed, f), 0, s); if (s) c.drawImage(reel(kind, n - 1 + seed, f), 0, s - 32); r.drawImage(_pc, x + 2, y + 3);
}

// ---------- кровати: где подушка и какое одеяло ----------
const BEDS = {
  bunk: { p: [6, 6, 10], b: [11, 1, 7, 20, 12], c: '#2f7de1' }, sofabed: { p: [6, 8, 9], b: [12, 3, 8, 19, 12], c: '#2aa198' },
  bigbed: { p: [9, 10, 9], b: [14, 1, 8, 20, 18], c: '#e5262d' }, pod: { p: [8, 8, 7], b: [12, 2, 6, 19, 13], c: '#ffd23f' }
};
const _blk = new Map();
function blanket(id, lump) { // одеяло с телом внутри: lump 0 плоское, 1 и 2 дышит
  const k = id + lump; let s = _blk.get(k); if (s) return s; const D = BEDS[id], [x, y, z, w, d] = D.b, B = new Buf(90, 80, 45, 45), tex = c => (u, v) => (Math.floor(u) % 6 === 0 || Math.floor(v) % 6 === 0) ? dark(c, .12) : lite(c, .18), L = { t: tex(D.c), l: D.c, r: dark(D.c, .28) };
  const m = Math.floor(d / 2); B.box(x, y, z, w, d, 2, L); if (lump) { const h = lump === 2 ? 5 : 4; B.box(x, y + m - 4, z + 2, w - 3, 8, h - 1, L); B.box(x + 1, y + m - 3, z + 1 + h, w - 6, 6, 2, L); B.box(x + w - 7, y + m - 3, z + 2 + h - 1, 5, 6, 3, L); B.box(x, y + m - 5, z + 2, 2, 10, h, { t: '#fff6e6', l: '#e8dcc8', r: '#d8c8b0' }); }
  B.outline(); s = B.sprite(); _blk.set(k, s); return s;
}

// ---------- сами действия ----------
// spot: куда подойти (единицы пола относительно предмета). in/out: длительность входа и выхода.
const spr = (r, s, x, y) => r.drawImage(s.c, Math.round(x - s.ax), Math.round(y - s.ay));
const shade = (r, x, y) => { r.fillStyle = 'rgba(28,10,24,.28)'; r.fillRect(x - 5, y - 1, 10, 2); r.fillRect(x - 3, y + 1, 6, 1); };
const shoes = (r, s) => { for (const [x, y] of [[-6, -1], [1, 2]]) { px(r, s[0] + x, s[1] + y - 1, 7, 4, INK); px(r, s[0] + x + 1, s[1] + y, 5, 2, '#e5262d'); px(r, s[0] + x + 1, s[1] + y + 1, 5, 1, '#fff6e6'); } };
const _zs = {}; function zSprite(n, c) { const k = n + c; if (_zs[k]) return _zs[k]; const h = n > 5 ? 2 : 1, B = new Buf(n + 4, n + 4, 1, 1); B.rect(0, 0, n, h, c); B.rect(0, n - h, n, h, c); for (let i = 1; i < n - 1; i++) B.rect(n - 1 - i, i, h, 1, c); B.outline(); return _zs[k] = B.canvas(); }
const ACT = {
  // Сел на край, снял обувь, нырнул под одеяло, храпит, потянулся, встал
  sleep: { item: 'bed', in: 1.9, out: 1.5, spot: i => [i.x + i.w * .6, i.y + i.d + 5],
    draw(r, a, i, ph, t) {
      const D = BEDS[i.id], O = P2(i.x, i.y), at = (x, y, z) => [O[0] + x - y, O[1] + Math.floor((x + y) / 2) - z], edge = at(i.w * .55, i.d - 2, D.b[2] - 2), pil = at(...D.p), bl = (l, d = 0) => { const s = blanket(i.id, l); r.drawImage(s.c, O[0] - s.ox + Math.round(d * 12), O[1] - s.oy + Math.round(d * 6)); };
      if (ph === 'in') {
        if (t < 1.3) bl(0); if (t < .9) { spr(r, charSprite(a.id, 5, { blink: t > .35, talk: t > .3 && t < .8 }), edge[0], edge[1] + (t < .12 ? -2 : 0)); if (t > .4) shoes(r, at(i.w * .55 + 2, i.d + 4, 0)); }
        else { const k = ease((t - .9) / .55), h = headSprite(a.id, { shut: 1 }); const hx = edge[0] + (pil[0] - edge[0]) * k, hy = edge[1] - 8 + (pil[1] - edge[1] + 9) * k - Math.sin(k * 3.14) * 9; if (k < .75) spr(r, charSprite(a.id, 5, { blink: 1 }), hx, hy + 8); else { spr(r, h, pil[0], pil[1]); } if (t >= 1.3) bl(t < 1.75 ? 2 : 1, 1 - ease((t - 1.3) / .45)); }
        a.shoes = at(i.w * .55 + 2, i.d + 4, 0);
      } else if (ph === 'loop') {
        const b = Math.sin(t * 2.1), sn = b > .55; spr(r, headSprite(a.id, { shut: 1, open: sn }), pil[0], pil[1] + (sn ? -1 : 0)); bl(sn ? 2 : 1); shoes(r, at(i.w * .55 + 2, i.d + 4, 0));
        for (let q = 0; q < 3; q++) { const k = (t * .42 + q / 3) % 1, z = zSprite(k < .3 ? 4 : k < .62 ? 6 : 8, q === 1 ? '#ffd23f' : '#fff6e6'); if (k < .92) r.drawImage(z, Math.round(pil[0] + 6 + k * 16 + Math.sin(k * 9) * 2), Math.round(pil[1] - 13 - k * 26)); }
      } else { bl(0); if (t < .8) { spr(r, charSprite(a.id, 5, { up: t < .6, talk: t < .6, blink: t < .4 }), edge[0], edge[1] - (t < .3 ? Math.round(t * 8) : 2)); } else spr(r, charSprite(a.id, 0, {}), edge[0], edge[1] + 9); }
    } },
  // Сел на пуф, взял шланг, затянулся (уголь разгорается, вода булькает), выдохнул облако
  hookah: { item: 'hookah', in: .5, out: .5, seats: [[5, 25], [25, 5]], spot: (i, n) => { const s = ACT.hookah.seats[n % 2]; return n % 2 ? [i.x + 34, i.y + 8] : [i.x + 8, i.y + 34]; },
    draw(r, a, i, ph, t) {
      const n = a.seat % 2, st = ACT.hookah.seats[n], s = P2(i.x + st[0], i.y + st[1], 4), O = P2(i.x + 15, i.y + 15), dir = n ? -1 : 1, C = 4.6, q = ph === 'loop' ? t % C : -1, inh = q >= .3 && q < 1.7, hold = q >= 1.7 && q < 2.1, ex = q >= 2.1 && q < 3.7;
      spr(r, charSprite(a.id, 5, { flip: !!n, blink: inh || hold, talk: ex }), s[0], s[1] - 1 - (inh ? 1 : 0));
      const base = [O[0] - dir * 3, O[1] - 9], hand = ph !== 'loop' ? [s[0] + dir * 8, s[1] - 3] : inh || hold ? [s[0] + dir * 3, s[1] - 8] : [s[0] + dir * 8, s[1] - 4], mx = (base[0] + hand[0]) / 2, my = Math.max(base[1], hand[1]) + 8;
      let L = null; for (let k = 0; k <= 1.001; k += .04) { const u = 1 - k, X = u * u * base[0] + 2 * u * k * mx + k * k * hand[0], Y = u * u * base[1] + 2 * u * k * my + k * k * hand[1]; px(r, X - .5, Y - .5, 2, 2, Math.floor(k * 12) % 2 ? '#1f8a7e' : '#7ff0dc'); L = [X, Y]; } px(r, hand[0] - (dir > 0 ? 3 : 0), hand[1] - 1, 4, 2, '#c8d0da');
      if (inh) { const g = Math.floor(t * 12) % 2; px(r, O[0] - 2, O[1] - 22, 5, 2, g ? '#fff0a0' : '#ff7a1f'); px(r, O[0] - 1, O[1] - 23, 3, 1, '#ff5a1f'); r.globalAlpha = .4; r.drawImage(glow('#ff9a3d', 10), O[0] - 10, O[1] - 27); r.globalAlpha = 1; for (let b = 0; b < 3; b++) { const k = (t * 2.4 + b / 3) % 1; px(r, O[0] - 2 + b * 2, O[1] - 1 - k * 6, 1, 1, '#ffffff'); } }
      if (ex) { const n = Math.floor((q - 2.1) / .11); if (n !== a.pn && n < 12) { a.pn = n; W.parts.push({ x: s[0] + dir * 5, y: s[1] - 9, vx: dir * rnd(6, 13), vy: rnd(-15, -9), g: 0, t: 2.4, d: 2.4, sm: 1 }); } }
    } },
  // Подпрыгнул, повис, подтягивается, на последнем трясётся
  bar: { item: 'bar', in: .45, out: .5, spot: i => [i.x + 10, i.y + 11],
    draw(r, a, i, ph, t) {
      const B = P2(i.x + 10, i.y + 3, 38), C = 1.7, q = ph === 'loop' ? t % C / C : 0, up = ph === 'loop' ? (q < .45 ? ease(q / .45) : q < .6 ? 1 : 1 - ease((q - .6) / .4)) : 0, sh = up > .55 && up < .98 && Math.floor(t / C) % 5 === 4 ? Math.floor(t * 24) % 2 : 0;
      if (ph === 'in') { const k = ease(t / .45); spr(r, charSprite(a.id, 0, { up: 1 }), B[0], B[1] + 44 - k * 10); return; } if (ph === 'out') { const k = Math.min(1, t / .25); spr(r, charSprite(a.id, 0, {}), B[0], B[1] + 34 + k * k * 10); shade(r, B[0], B[1] + 44); return; }
      const s = hangSprite(a.id, up > .3 ? 1 : 0), y = B[1] + 18 - Math.round(up * 14) + sh, x = B[0]; shade(r, x, B[1] + 43); spr(r, s, x, y); for (const d of [-1, 1]) { const ax = x + d * 8 - 1, top = B[1] - 1, h = y + 3 - top; px(r, ax - 1, top, 4, h, INK); px(r, ax, top, 2, h - 1, s.sk); px(r, ax, y - 1, 2, 3, s.H); px(r, ax - 1, top - 1, 4, 3, INK); px(r, ax, top - 1, 2, 2, s.sk); }
      a.reps = Math.floor(t / C) + (q > .45 ? 1 : 0); if (a.reps) r.drawImage(textSprite(String(a.reps), '#ffd23f', INK), x + 13, B[1] + 2 - Math.round(up * 3));
    } },
  // За пультом: качает головой, рука вверх, пластинки крутятся, летят ноты
  dj: { item: 'dj', in: .3, out: .2, behind: 1, spot: i => [i.x + 12, i.y - 5],
    draw(r, a, i, ph, t) { const p = P2(i.x + 9, i.y - 4), b = Math.floor(t * 4.4), up = b % 8 > 3 && ph === 'loop'; for (let q = 0; q < 3; q++) { const an = -1.57 + Math.sin(t * 1.7 + q * 2.1) * .7; r.globalAlpha = .28; r.fillStyle = ['#ff3d9a', '#ffd23f', '#3dd0ff'][q]; for (let k = 6; k < 40; k++) r.fillRect(Math.round(p[0] + Math.cos(an) * k - k / 8), Math.round(p[1] - 12 + Math.sin(an) * k), Math.ceil(k / 4), 1); r.globalAlpha = 1; } spr(r, charSprite(a.id, 0, { up, blink: b % 2 }), p[0] + (b % 4 < 2 ? 0 : 1), p[1] - (b % 2 ? 2 : 0)); if (ph === 'loop') for (let q = 0; q < 3; q++) { const k = (t * .6 + q / 3) % 1; const n = noteSprite(q); r.drawImage(n, Math.round(p[0] - 16 + q * 14 + Math.sin(k * 7 + q) * 3), Math.round(p[1] - 22 - k * 22)); } } },
  // Открыл холодильник, достал банку, открыл, выпил, банка полетела в стену
  fridge: { item: 'fridge', in: .7, out: .3, spot: i => [i.x + i.w + 11, i.y + i.d + 3],
    draw(r, a, i, ph, t) { const p = P2(i.x + i.w + 11, i.y + i.d + 3); if (ph === 'in' || (ph === 'loop' && t < .5)) fridgeOpen(r, i); shade(r, p[0], p[1]); if (ph === 'in') return spr(r, charSprite(a.id, 0, { back: 1 }), p[0], p[1]); const q = t % 3; const dr = ph === 'loop' && q > .9 && q < 2.4; spr(r, charSprite(a.id, 0, dr ? { blink: 1, talk: 1 } : { hold: ph === 'loop' ? 'can' : undefined }), p[0], p[1]); if (dr) { const y = p[1] - 9 - (Math.floor(t * 6) % 2); px(r, p[0] - 2, y - 4, 7, 5, INK); px(r, p[0] - 1, y - 3, 5, 3, AP.b); px(r, p[0] - 1, y - 3, 1, 3, '#c8d0da'); px(r, p[0] + 1, y - 3, 2, 3, AP.y); px(r, p[0] + 1, y - 2, 1, 1, AP.n); px(r, p[0] - 5, p[1] - 8, 2, 2, a.sk || '#ffd9b0'); } else if (ph === 'loop' && q < .9 && q > .6) for (let b = 0; b < 4; b++) px(r, p[0] - 3 + b * 2, p[1] - 9 - (q - .6) * 20 - b % 2 * 2, 1, 1, '#ffffff'); } },
  // Залип в телефоне: сел где стоял, лицо подсвечено, лента крутится
  phone: { in: .35, out: .4, spot: null, draw(r, a, i, ph, t) { const p = P2(a.x, a.y), y = p[1] - 1; r.globalAlpha = .3; r.drawImage(glow(a.feed === 'tw' ? '#7fd0ff' : '#ff9dd0', 14), p[0] - 14, p[1] - 9); r.globalAlpha = 1; spr(r, charSprite(a.id, 5, { hold: 'phone', blink: ph === 'loop' && t % 3.4 < .14 }), p[0], y); if (ph === 'loop') { const k = Math.min(1, t * 5); if (k < 1) puff(r, p[0], y - 24, 5); else drawPhone(r, p[0], y - 19, a.feed || 'tt', t, a.seed || 0); } } },
  // Сходил к кулеру: налил, пьёт, пузырь в бутыли
  cooler: { item: 'cooler', in: .5, out: .3, spot: i => [i.x + 4, i.y + i.d + 5],
    draw(r, a, i, ph, t) { const p = P2(a.x, a.y); shade(r, p[0], p[1]); if (ph === 'in') return spr(r, charSprite(a.id, 0, { back: 1 }), p[0], p[1]); const q = t % 2.6, dr = ph === 'loop' && q > 1.4; spr(r, charSprite(a.id, 0, { hold: ph === 'loop' ? 'mug' : undefined, blink: dr, talk: !dr && ph === 'loop' && Math.floor(t * 6) % 2 === 0 }), p[0], p[1]); if (ph === 'loop' && i) { const c = P2(i.x + 5, i.y + 5), k = t * .7 % 1; px(r, c[0] - 1, c[1] - 21 - k * 9, 2, 2, '#ffffff'); } } },
  // Кофе: ткнул в машину, ждёт, пьёт, трясётся
  coffee: { item: 'coffee', in: .5, out: .3, spot: i => [i.x + 6, i.y + i.d + 5],
    draw(r, a, i, ph, t) { const p = P2(a.x, a.y), q = t % 3, dr = ph === 'loop' && q > 1.6; shade(r, p[0], p[1]); if (ph !== 'loop' || q < 1) { spr(r, charSprite(a.id, 0, { back: 1 }), p[0], p[1]); if (ph === 'loop' && i) { const c = P2(i.x + 5, i.y + 10, 17); px(r, c[0] + 1, c[1], 1, 3, '#8a4a20'); } return; } spr(r, charSprite(a.id, 0, { hold: 'mug', blink: dr, talk: !dr && Math.floor(t * 6) % 2 === 0 }), p[0] + (q > 2.5 ? Math.floor(t * 22) % 2 : 0), p[1]); } },
  // Пинг-понг: вдвоём перекидываются, один чеканит на ракетке
  pong: { item: 'pong', in: .3, out: .3, spot: (i, n) => n ? [i.x + i.w + 6, i.y + 9] : [i.x - 6, i.y + 9],
    draw(r, a, i, ph, t) {
      const L = !a.seat, p = P2(a.x, a.y), dir = L ? 1 : -1, mate = W.actors.find(b => b !== a && b.st === 'act' && b.act.k === 'pong' && b.act.ph === 'loop'), C = 1.3, T = W.t % (C * 2) / C, k = T % 1, to = T < 1, hit = mate && ph === 'loop' && (L ? (to ? k < .2 : k > .86) : (to ? k > .86 : k < .2));
      shade(r, p[0], p[1]); spr(r, charSprite(a.id, 0, { flip: !L, up: !!hit, blink: !mate && ph === 'loop' && Math.floor(t * 1.5) % 4 === 3 }), p[0], p[1] - (hit ? 1 : 0)); const hx = p[0] + dir * (hit ? 8 : 7), hy = p[1] - (hit ? 15 : 9); px(r, hx - 2, hy - 2, 5, 5, INK); px(r, hx - 1, hy - 1, 3, 3, L ? '#e5262d' : '#2f7de1'); if (ph !== 'loop') return;
      if (!mate) { const b = Math.abs(Math.sin(t * 4)) * 9; px(r, hx, hy - 4 - b, 2, 2, '#ffffff'); return; } if (L) return;
      const A = P2(i.x - 1, i.y + 9, 16), B = P2(i.x + i.w + 1, i.y + 9, 16), m = to ? k : 1 - k, x = A[0] + (B[0] - A[0]) * m, y = A[1] + (B[1] - A[1]) * m, h = Math.abs(Math.sin((k < .62 ? k / .62 : 1 + (k - .62) / .38) * Math.PI)) * 7 - 4; px(r, x, y - h, 2, 2, '#ffffff'); px(r, x, y - h + 2, 2, 1, '#ffd23f');
    } },
  // Автомат: стоит спиной, дёргает стик, иногда рекорд
  arcade: { item: 'arcade', in: .3, out: .3, spot: i => [i.x + 7, i.y + i.d + 5],
    draw(r, a, i, ph, t) { const p = P2(a.x, a.y), w = ph === 'loop' ? Math.round(Math.sin(t * 5)) : 0, win = ph === 'loop' && t % 5 > 4; shade(r, p[0], p[1]); spr(r, charSprite(a.id, 0, { back: 1, up: win }), p[0] + w, p[1] - (win ? Math.floor(t * 8) % 2 * 2 : 0)); if (win) { const s = textSprite('1UP', '#7fffa0', INK); r.drawImage(s, Math.round(p[0] - s.width / 2), Math.round(p[1] - 34 - (t % 5 - 4) * 6)); } } },
  // Уснул лицом в стол
  nap: { in: .3, out: .5, spot: null, draw(r, a, i, ph, t) { const p = P2(a.desk.x + a.desk.w * .3, a.desk.y + 5, 10), b = Math.sin(t * 2) > .5; spr(r, headSprite(a.id, { shut: 1, open: b }), p[0], p[1] + (b ? 0 : 1)); for (let q = 0; q < 2; q++) { const k = (t * .4 + q / 2) % 1; r.drawImage(zSprite(k < .4 ? 4 : 6, '#fff6e6'), Math.round(p[0] + 8 + k * 9), Math.round(p[1] - 18 - k * 16)); } } },
  // Орёт на рой: руки вверх, на экране трясёт
  swarm: { in: .2, out: .3, spot: null, draw(r, a, i, ph, t) { const p = P2(a.x, a.y), f = Math.floor(t * 9) % 2; shade(r, p[0], p[1]); spr(r, charSprite(a.id, 0, { up: 1, talk: f }), p[0] + (f ? 1 : 0), p[1] - f); for (let q = 0; q < 4; q++) { const an = -2.6 + q * .7, k = 14 + (t * 30 + q * 5) % 8; px(r, p[0] + Math.cos(an) * k, p[1] - 14 + Math.sin(an) * k, 2, 2, '#ffd23f'); } } }
};
const _nt = []; function noteSprite(i) { if (_nt[i]) return _nt[i]; const B = new Buf(9, 10, 1, 1); B.map(i % 2 ? ['..XXXX', '..X..X', '..X..X', 'XXX.XX', 'XXX.XX'] : ['...XX.', '...X.X', '...X..', '.XXX..', '.XXX..'], { X: ['#ffd23f', '#ff9dd0', '#7fd0ff'][i] }); B.outline(); return _nt[i] = B.canvas(); }
const _fo = {}; function fridgeOpen(r, i) { let s = _fo[i.id]; if (!s) { const [w, d, h, z] = i.id === 'fridge0' ? [11, 11, 24, 0] : [13, 12, 32, 0], cs = [AP.b, AP.y, AP.b, AP.n], B = new Buf(80, 80, 30, 50); B.box(0, 0, z, w, d, h, { t: null, r: (u, v) => u < 1 || u > d - 2 || v < 1 || v > h - 2 ? '#d0cabc' : v % 7 === 6 ? '#8fb8c8' : v % 7 > 2 && u % 2 ? cs[(u + v) % 4] : '#eaffff' }); B.cube(w, -1, 1, 9, 1, h - 2, '#f0ece0'); B.outline(); s = _fo[i.id] = B.sprite(); } const O = P2(i.x, i.y); r.drawImage(s.c, O[0] - s.ox, O[1] - s.oy); r.globalAlpha = .35; r.drawImage(glow('#dffcff', 16), O[0] + 2, O[1] + 2); r.globalAlpha = 1; }

// ---------- рилс во весь телефон, 54×84 ----------
const _rc = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
const _rs = (x, s, a, b, k = 1) => x.drawImage(s.c || s, 0, 0, (s.c || s).width, (s.c || s).height, Math.round(a - (s.ax !== undefined ? s.ax : (s.c || s).width / 2) * k), Math.round(b - (s.ay !== undefined ? s.ay : (s.c || s).height) * k), (s.c || s).width * k, (s.c || s).height * k);
function reelBig(x, i, t) {
  const W0 = 54, H0 = 84, f = Math.floor(t * 6); x.imageSmoothingEnabled = false; const bg = (a, b, y) => { _rc(x, 0, 0, W0, H0, a); if (b) _rc(x, 0, y, W0, H0 - y, b); };
  if (i === 0) { bg('#ffc46a', '#e58a3a', 62); const k = 3 + Math.min(1, t * .25); _rs(x, figCanvas('cat'), 27, 64 + (k - 3) * 6, k); if (t > 1.6) _rs(x, textSprite('Я ВСЁ ПОНЯЛ', '#fff6e6', INK), 27, 18 + f % 2); }
  else if (i === 1) { bg('#cfeeea', '#a8d4ce', 66); const n = Math.floor(t * 1.4) % 6, q = (t * 1.4) % 1; _rc(x, 11, 28, 30, 38, INK); for (let j = 0; j < 6; j++) { const y = 29 + j * 6; if (j < n) { _rc(x, 12 - Math.min(9, (n - j) * 3), y + 1, 28, 4, '#ffd0de'); } else { _rc(x, 12, y, 28, 6, '#ff9db0'); _rc(x, 12, y, 28, 1, '#ffd0de'); } } const y = 28 + n * 6 + q * 6; _rc(x, 4, y, 36, 3, '#dfe6ee'); _rc(x, 4, y + 2, 36, 1, '#8a94a4'); _rc(x, 40, y - 2, 12, 7, INK); _rc(x, 41, y - 1, 10, 5, '#8a5224'); }
  else if (i === 2) { bg('#ff8a5a', '#5a2060', 56); const y = 58 - Math.min(26, t * 9); for (let r = 0; r < 14; r++) _rc(x, 27 - Math.round(Math.sqrt(196 - r * r)), y - r, 2 * Math.round(Math.sqrt(196 - r * r)), 1, '#ffd23f'); _rc(x, 0, 56, W0, 28, '#5a2060'); _rs(x, charSprite('crypto', f % 2 ? 1 : 3, { up: f % 4 < 2 }), 27, 76, 1.6); for (let q = 0; q < 6; q++) _rc(x, (q * 11 + 4) % 54, (q * 17 + t * 40) % 84, 3, 3, '#ffd23f'); }
  else if (i === 3) { bg('#e8dcc8', '#8a5a3a', 60); _rc(x, 6, 12, 18, 14, '#7fd0ff'); _rc(x, 14, 12, 1, 14, '#ffffff'); _rs(x, figCanvas('dove'), 25, 58 - (f % 2), 3); _rc(x, 2, 58, 50, 4, INK); _rc(x, 3, 59, 48, 2, '#c98a4b'); _rc(x, 32, 44, 16, 14, INK); _rc(x, 33, 45, 14, 11, '#2a3a5a'); for (let q = 0; q < 4; q++) _rc(x, 34, 46 + q * 2.5, 3 + (q * 5 + f) % 9, 1, '#7fffa0'); }
  else if (i === 4) { bg('#7fb0d8', '#4a7aa0', 64); const n = Math.floor(t / 1.1), k = Math.max(.35, 1 - n * .17), q = (t % 1.1) / 1.1, b = (cx, cy, s) => { _rc(x, cx - 17 * s, cy - 24 * s, 34 * s + 1, 24 * s + 1, INK); _rc(x, cx - 16 * s, cy - 23 * s, 32 * s, 22 * s, '#d8a060'); _rc(x, cx - 2 * s, cy - 23 * s, 5 * s, 22 * s, '#f0d8a0'); }; b(27, 74, k); b(27, 74 - 24 * k - q * 14, k * .8); }
  else if (i === 5) { bg('#f0e0c8', '#a87848', 58); const X = -10 + (t * 22) % 74; _rc(x, X - 9, 70, 18, 5, INK); _rc(x, X - 8, 71, 16, 3, '#5a6472'); _rc(x, X + 5, 71, 2, 1, '#7fffa0'); _rs(x, charSprite('skuf', 0, { up: f % 6 < 2 }), X, 71, 1.5); _rc(x, 34, 10, 14, 18, '#8a5224'); _rc(x, 36, 12, 10, 14, '#ffd23f'); }
  else if (i === 6) { bg('#101018'); _rs(x, textSprite('ЧАСТЬ 2', '#fff6e6', INK), 27, 22); const X = 62 - (t * 30) % 90; _rs(x, charSprite('hero', 1 + f % 4, { flip: 1, up: 1 }), X, 62, 1.5); _rs(x, charSprite('claude', 1 + f % 2, { flip: 1, up: f % 2 }), X + 26, 62, 1.5); _rc(x, 0, 63, W0, 2, '#5a6472'); }
  else { bg(['#5a1f8a', '#8a1f6a', '#1f4a8a'][f % 3], '#2a0c3a', 62); for (let q = 0; q < 3; q++) _rs(x, charSprite('claude', (f + q) % 2, { up: (f + q) % 2, hat: q === 1 }), 12 + q * 15, 72 - Math.abs(Math.sin(t * 9 + q)) * 9, 1.3); }
  [[36, '#ff3d5a', ['.KK.KK.', 'KOOKOOK', 'KOOOOOK', '.KOOOK.', '..KOK..', '...K...']], [45, '#fff6e6', ['.KKKKK.', 'KOOOOOK', 'KOKOKOK', 'KOOOOOK', '.KOKKK.', '..K....']], [54, '#fff6e6', ['...KK..', 'KKKOOK.', 'KOOOOOK', 'KKKOOK.', '...KK..']]].forEach(([y, c, m]) => m.forEach((r, j) => [...r].forEach((q, n) => { if (q !== '.') _rc(x, 46 + n, y + j, 1, 1, q === 'K' ? INK : c); }))); _rc(x, 0, 82, Math.min(54, t * 9), 2, '#ff3d5a');
}
