// Сцена: комната, люди, крабики, клики, реплики, частицы, свет.
// Правило: никто не ходит просто так. Встал → над головой видно, зачем → дошёл → делает → вернулся за стол.
'use strict';
const W = { items: [], actors: [], bugs: [], parts: [], floats: [], says: [], shake: 0, t: 0, phase: 'day', fade: 0, party: 0, cam: { k: 0, x: 0, y: 0, a: .7 }, focus: null, dim: 0 };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

W.init = (cv, S, on) => {
  W.cv = cv; W.cx = cv.getContext('2d'); W.layer = document.getElementById('layer'); W.S = S; W.on = on;
  W.low = document.createElement('canvas'); W.lx = W.low.getContext('2d'); W.room = document.createElement('canvas'); W.rx = W.room.getContext('2d');
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W.vw, (e.clientY - r.top) / r.height * W.vh]; };
  cv.addEventListener('pointerdown', e => { const p = at(e); if (W.edit) { if (W.take(...p)) try { cv.setPointerCapture(e.pointerId); } catch (x) { } return; } W.tap(...p); });
  cv.addEventListener('pointermove', e => { const p = at(e); if (W.grab) return W.drag(...p); if (e.pointerType === 'mouse') cv.style.cursor = W.hit(...p) || (!W.edit && W.padAt(...p)) ? (W.edit ? 'grab' : 'pointer') : 'default'; });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => W.grab && W.drop());
  new ResizeObserver(() => W.resize()).observe(cv.parentElement); W.build(); W.resize();
};
W.resize = () => {
  const p = W.cv.parentElement, d = Math.min(3, window.devicePixelRatio || 1), cw = Math.round(p.clientWidth * d), ch = Math.round(p.clientHeight * d); if (!cw || !ch) return;
  const R = ROOMS[W.S.stage], rw = R.W + R.D + 2, rh = (R.W + R.D) / 2 + R.H + 10, hud = (W.hud === undefined ? 0 : W.hud) * d;
  const q = Math.min(cw / rw, (ch - hud) / rh), s = Math.max(1, d > 1 && q >= 1.5 ? Math.floor(q * 2) / 2 : Math.floor(q)); W.s = s; W.d = d; W.vw = Math.ceil(cw / s); W.vh = Math.ceil(ch / s);
  W.cv.width = Math.round(W.vw * s); W.cv.height = Math.round(W.vh * s); W.cv.style.width = W.vw * s / d + 'px'; W.cv.style.height = W.vh * s / d + 'px'; for (const c of [W.low, W.room]) { c.width = W.vw; c.height = W.vh; }
  W.X = Math.floor(W.vw / 2 - (R.W - R.D) / 2); const h0 = hud / s, free = W.vh - h0 - rh; W.Y = Math.floor(h0 + Math.max(0, free * .5) + rh - (R.W + R.D) / 2 - 9);
  W.skies = {}; W.shells = {}; W.snow = Array.from({ length: Math.round(W.vw * W.vh / 1500) }, () => ({ x: Math.random() * W.vw, y: Math.random() * W.vh, v: rnd(4, 11), k: rnd(0, 6) }));
};
const P2 = (x, y, z = 0) => [W.X + x - y, W.Y + Math.floor((x + y) / 2) - z];

// ---------- наполнение комнаты ----------
// Место вещи: куда поставил игрок, иначе по умолчанию
W.pos0 = (key, d) => { const q = W.S.pos[W.S.stage]; return (q && q[key]) || d; };
W.over2 = (a, b, m = 1) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.d - m && a.y + a.d > b.y + m;
// Что ещё можно поставить в комнату: ключ, место, размер
W.slot = key => { const R = ROOMS[W.S.stage]; if (key === 'seat') { const n = W.S.team.length, p = R.desks[n]; return p ? { key, x: p[0], y: p[1], w: 25, d: 12 } : null; } const p = key === 'fridge' ? [R.fridge[1], R.fridge[2]] : R.put[key]; if (!p) return null; const t = T[key === 'fridge' ? R.fridge[0] : key]; return t.wall ? { key, side: p[0], at: p[1], z: p[2], fw: t.fw, fh: t.fh } : { key, x: p[0], y: p[1], w: t.w, d: t.d }; };
W.build = () => {
  const S = W.S, R = ROOMS[S.stage], I = [], old = new Map(W.items.map(i => [i.key, i])), mine = S.pos[S.stage];
  const add = (id, x, y, key, kind) => { const t = T[id], k = key || id; [x, y] = W.pos0(k, [x, y]); x = clamp(x, 0, R.W - t.w); y = clamp(y, 0, R.D - t.d); const o = { id, key: k, kind: kind || 'decor', x, y, w: t.w, d: t.d, wob: 0 };
    if (mine && !mine[k]) { const bad = () => I.some(b => b.dep >= 0 && W.over2(o, b)); if (bad()) { let best = null, bd = 1e9; for (let v = 0; v <= R.D - t.d; v += 4) for (let u = 0; u <= R.W - t.w; u += 4) { o.x = u; o.y = v; const q = Math.hypot(u - x, v - y); if (q < bd && !bad()) { bd = q; best = [u, v]; } } [o.x, o.y] = best || [x, y]; } }
    o.dep = t.flat3 ? o.x + o.y + 26 : o.x + t.w / 2 + o.y + t.d / 2; I.push(o); };
  const wall = (id, side, at, z, key, kind) => { [side, at, z] = W.pos0(key || id, [side, at, z]); I.push({ id, key: key || id, kind: kind || 'decor', side, at, z, dep: -1, wob: 0 }); };
  // сначала то, что игрок двигал сам, чтобы новое не вставало поверх
  const jobs = []; jobs.push(['bed', () => add(R.bed[0], R.bed[1], R.bed[2], 'bed', 'obj')]); if (S.items.fridge) jobs.push(['fridge', () => add(R.fridge[0], R.fridge[1], R.fridge[2], 'fridge', 'obj')]); (R.extra || []).forEach(e => jobs.push([e[0], () => add(e[0], e[1], e[2], e[0], 'obj')]));
  W.desks = []; S.team.forEach((id, i) => { const p = R.desks[i]; if (!p) return; jobs.push(['desk_' + id, () => add('desk' + S.k[id].desk, p[0], p[1], 'desk_' + id, 'desk')]); W.desks.push(id); });
  wall(R.door[1], 'L', R.door[0], T[R.door[1]].fh, 'door', 'obj');
  for (const k in R.put) { const own = k === 'letters' ? S.yc.n > 0 : k === 'sneak' ? S.kicks > 0 : S.items[k]; if (!own) continue; const p = R.put[k]; if (T[k].wall) wall(k, p[0], p[1], p[2]); else jobs.push([k, () => add(k, p[0], p[1])]); }
  if (mine) jobs.sort((a, b) => !!mine[b[0]] - !!mine[a[0]]); jobs.forEach(j => j[1]());
  I.forEach(i => { const o = old.get(i.key); if (o) { i.wob = o.wob; i.use = o.use; if (o.id !== i.id) i.pop = 1; } else if (old.size) i.pop = 1; }); W.items = I;
  const gw = W.gw = Math.floor(R.W / 8), gd = W.gd = Math.floor(R.D / 8); W.grid = new Uint8Array(gw * gd);
  for (const i of I) if (i.dep >= 0) for (let y = Math.floor(i.y / 8); y < Math.min(gd, Math.ceil((i.y + i.d - 2) / 8)); y++) for (let x = Math.floor(i.x / 8); x < Math.min(gw, Math.ceil((i.x + i.w - 2) / 8)); x++) W.grid[y * gw + x] = 1;
  const oa = new Map(W.actors.map(a => [a.id, a])), A = [], home = [], moved = W.lastStage !== S.stage;
  S.team.forEach((id, i) => { const it = I.find(k => k.key === 'desk_' + id); if (!it) return; const a = oa.get(id) || { id, bob: rnd(0, 6), wob: 0, fresh: 1 }; a.role = i ? 'kent' : 'hero'; a.desk = it; a.home = [it.x + it.w / 2, it.y - 5]; if (a.fresh || moved) { if (a.fresh && !moved && W.live) W.enter(a); else { a.x = a.home[0]; a.y = a.home[1]; a.st = 'sit'; a.act = null; a.path = null; } a.fresh = 0; } else if (a.st === 'sit') { a.x = a.home[0]; a.y = a.home[1]; } else if (a.st === 'walk' && !a.act) home.push(a); A.push(a); });
  const nc = S.crabs + (W.extra || 0); for (let i = 0; i < nc; i++) { const id = 'crab' + i, a = oa.get(id) || { id, crab: 1, role: 'crab', bob: rnd(0, 6), wob: 0, st: 'idle', t: rnd(.5, 2), fresh: 1 }; a.tmp = i >= S.crabs; if (a.fresh || moved) { const c = W.live && !moved ? W.doorCell() : W.freeCell(); a.x = c[0]; a.y = c[1]; a.path = null; a.st = 'idle'; a.job = null; a.fresh = 0; a.off = S.ban > 0 ? 1 : 0; } A.push(a); }
  for (const a of W.actors) if (a.guest) A.push(a);
  W.items.forEach(i => { if (i.use && !A.find(a => a.act && a.act.item === i.key)) i.use = 0; }); W.actors.forEach(a => { if (!A.includes(a)) W.untag(a); }); W.actors = A; W.lastStage = S.stage; W.live = 1; home.forEach(W.goHome);
};
// ---------- перестановка мебели ----------
W.take = (mx, my) => { let h = W.hit(mx, my); const a = h && h.actor; if (a && !(a.st === 'sit' && a.desk)) h = a.st === 'act' && a.act && a.act.item ? { item: W.item(a.act.item) } : W.hit(mx, my, 1); let i = h && (h.item || (h.actor && h.actor.desk)); if (!i || i.key === 'door') return false; const f = W.floor(mx, my); W.grab = { i, x: i.x, y: i.y, side: i.side, at: i.at, z: i.z, dx: i.side ? mx - (i.side === 'R' ? W.X + i.at : W.X - i.at) : f[0] - i.x, dy: i.side ? my - (W.Y + i.at / 2 - i.z) : f[1] - i.y, ok: true }; i.wob = 1; sfx.pop(); return true; };
W.floor = (mx, my) => { const a = mx - W.X, b = (my - W.Y) * 2; return [(b + a) / 2, (b - a) / 2]; };
W.fits = i => { const R = ROOMS[W.S.stage]; if (i.side) { const t = T[i.id]; return !W.items.some(b => b !== i && b.side === i.side && i.at < b.at + T[b.id].fw && i.at + t.fw > b.at && i.z > b.z - T[b.id].fh && i.z - t.fh < b.z); } if (i.x < 11 && i.y < R.door[0] + 17 && i.y + i.d > R.door[0] - 1) return false; const pad = o => o.kind === 'desk' ? { x: o.x, y: o.y - 8, w: o.w, d: o.d + 8 } : o; return !W.items.some(b => b !== i && b.dep >= 0 && W.over2(pad(i), pad(b))); };
W.drag = (mx, my) => { const g = W.grab, i = g.i, R = ROOMS[W.S.stage]; if (i.side) { const t = T[i.id]; i.at = Math.round(clamp(i.side === 'R' ? mx - g.dx - W.X : W.X - (mx - g.dx), 1, (i.side === 'R' ? R.W : R.D) - t.fw - 1)); i.z = Math.round(clamp(W.Y + i.at / 2 - (my - g.dy), t.fh + 3, R.H - 1)); } else { const f = W.floor(mx, my), q = v => Math.round(v / 2) * 2; i.x = clamp(q(f[0] - g.dx), 0, R.W - i.w); i.y = clamp(q(f[1] - g.dy), i.kind === 'desk' ? 8 : 0, R.D - i.d); i.dep = T[i.id].flat3 ? i.x + i.y + 26 : i.x + i.w / 2 + i.y + i.d / 2; } g.ok = W.fits(i); };
W.drop = () => { const g = W.grab, i = g.i, S = W.S; W.grab = null; if (g.ok) { const P = S.pos[S.stage] || (S.pos[S.stage] = {}); P[i.key] = i.side ? [i.side, i.at, i.z] : [i.x, i.y]; i.wob = 1; sfx.step(); W.on.moved && W.on.moved(i); } else { Object.assign(i, { x: g.x, y: g.y, at: g.at, z: g.z }); if (!i.side) i.dep = T[i.id].flat3 ? i.x + i.y + 26 : i.x + i.w / 2 + i.y + i.d / 2; sfx.bad(); } W.build(); };
// ---------- места под покупку прямо в комнате ----------
W.pads = [];
W.setPads = L => { const old = new Map(W.pads.map(p => [p.key, p])); for (const p of W.pads) if (!L.some(l => l.key === p.key)) p.e.remove(); W.pads = L.map(l => { const o = old.get(l.key), s = W.slot(l.key); if (!s) { o && o.e.remove(); return null; } const p = { ...s, ...l }; if (o) p.e = o.e; else { p.e = _el('pad', 'button'); p.e.dataset.a = l.a; } if (p.e._h1 !== l.html) { p.e.innerHTML = p.e._h1 = l.html; p.e._w = p.e._h = 0; } return p; }).filter(Boolean); };
W.padAt = (mx, my) => { const f = W.floor(mx, my); return W.pads.find(p => !p.side && f[0] > p.x && f[0] < p.x + p.w && f[1] > p.y && f[1] < p.y + p.d); };
const isoRect = (r, x, y, w, d, c, a = 1, dash = 0) => { r.fillStyle = c; r.globalAlpha = a; const t = dash ? Math.floor(W.t * 5) : 0; const put = (u, v, n) => { if (!dash || (n + t) % 6 < 4) { const p = P2(u, v); r.fillRect(p[0], p[1], 2, 1); } }; for (let i = 0; i <= w; i += 2) { put(x + i, y, i / 2); put(x + i, y + d, i / 2); } for (let i = 0; i <= d; i += 2) { put(x, y + i, i / 2); put(x + w, y + i, i / 2); } r.globalAlpha = 1; };
const isoFill = (r, x, y, w, d, c, a) => { r.fillStyle = c; r.globalAlpha = a; r.beginPath(); [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].forEach((q, i) => r[i ? 'lineTo' : 'moveTo'](...P2(...q))); r.fill(); r.globalAlpha = 1; };
W.item = key => W.items.find(i => i.key === key); W.actor = id => W.actors.find(a => a.id === id);
W.doorCell = () => { const R = ROOMS[W.S.stage]; return [5, clamp(R.door[0] + 8, 4, R.D - 5)]; };
W.enter = a => { const c = W.doorCell(); a.x = c[0]; a.y = c[1]; W.goHome(a); };
W.freeCell = () => { for (let i = 0; i < 80; i++) { const x = 1 + Math.floor(Math.random() * (W.gw - 2)), y = 1 + Math.floor(Math.random() * (W.gd - 2)); if (!W.grid[y * W.gw + x]) return [x * 8 + 4, y * 8 + 4]; } return [W.gw * 4, W.gd * 4]; };
W.route = (a, tx, ty, after) => {
  const { gw, gd } = W, c = (x, y) => clamp(Math.floor(y / 8), 0, gd - 1) * gw + clamp(Math.floor(x / 8), 0, gw - 1), s = c(a.x, a.y), g = c(tx, ty), prev = new Int32Array(gw * gd).fill(-1), q = [s]; prev[s] = s;
  while (q.length) { const n = q.shift(); if (n === g) break; const x = n % gw, y = Math.floor(n / gw); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, m = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gd || prev[m] >= 0 || (W.grid[m] && m !== g && !(W.grid[n] && n === s))) continue; prev[m] = n; q.push(m); } }
  const p = [[tx, ty]]; if (prev[g] >= 0) for (let n = prev[g]; n !== s && n !== prev[n]; n = prev[n]) p.unshift([(n % gw) * 8 + 4, Math.floor(n / gw) * 8 + 4]);
  let len = 0, q0 = [a.x, a.y]; for (const q of p) { len += Math.hypot(q[0] - q0[0], q[1] - q0[1]); q0 = q; } a.spd = Math.max(27, len / 3.2); a.path = p; a.st = 'walk'; a.after = after || null;
};
// Отправить человека делать дело: k из ACT, o = { item, feed, seed, dur, onStart, onEnd }
W.send = (id, k, o = {}) => {
  const a = typeof id === 'object' ? id : W.actor(id), D = ACT[k]; if (!a) return false; const key = o.item || D.item, it = key ? W.item(key) : null; if (key && !it) return false;
  if (it) { it.use = (it.use || 0) + 1; } a.act = { k, item: key, ph: 'go', t: 0, ...o }; a.seat = 0; if (k === 'hookah') { const taken = W.actors.filter(b => b !== a && b.act && b.act.k === 'hookah').map(b => b.seat); a.seat = taken.includes(0) ? 1 : 0; } a.feed = o.feed; a.seed = o.seed || 0;
  const start = () => { a.st = 'act'; a.act.ph = 'in'; a.act.t = 0; o.onStart && o.onStart(a); }; const sp = D.spot && it ? D.spot(it, a.seat) : o.spot || null;
  if (!sp) { start(); return true; } W.route(a, sp[0], sp[1], () => { if (!D.item && o.spot) { a.x = sp[0]; a.y = sp[1]; } start(); }); return true;
};
// Отпустить: заканчивает дело и идёт за стол. fast = подорвался бегом
W.release = (id, fast) => { const a = typeof id === 'object' ? id : W.actor(id); if (!a || !a.act) return; a.run = fast ? 1 : 0; if (a.act.ph === 'go') { W.free(a); W.goHome(a); } else if (a.act.ph !== 'out') { a.act.ph = 'out'; a.act.t = 0; } };
W.free = a => { const i = a.act && a.act.item && W.item(a.act.item); if (i) i.use = Math.max(0, (i.use || 1) - 1); const f = a.act && a.act.onEnd; a.act = null; f && f(a); };
W.goHome = a => W.route(a, a.home[0], a.home[1], () => { a.st = 'sit'; a.x = a.home[0]; a.y = a.home[1]; a.run = 0; a.flip = false; W.on.seated && W.on.seated(a); });
W.toDoor = (id, cb) => { const a = W.actor(id), c = W.doorCell(); a.run = 0; W.route(a, c[0] + 5, c[1], () => { a.st = 'door'; a.flip = true; a.back = true; cb && cb(a); }); };
W.away = id => { const a = W.actor(id), i = W.item('door'); a.st = 'away'; i.wob = 1; sfx.door(); };
W.back = (id, run = 1) => { const a = W.actor(id), c = W.doorCell(); if (a.st === 'away') { a.x = c[0] + 3; a.y = c[1]; W.item('door').wob = 1; sfx.door(); for (const s of W.says) if (s.ref.key === 'door') s.t = 0; } a.back = false; a.run = run; W.goHome(a); };
W.crabJob = (c, x, y, job, dur, done) => { c.job = job; W.route(c, x, y, () => { c.st = 'job'; c.t = dur; c.done = done; }); };

// ---------- реплики, частицы ----------
W.layer = null;
const _el = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; W.layer.append(e); return e; };
W.say = (key, text, dur = 2.6, name = '') => { const a = W.actor(key), i = a || W.item(key); if (!i || !W.layer) return; while (W.says.length) W.says.shift().e.remove(); const e = _el('say'); e.textContent = text; if (name) { const n = document.createElement('b'); n.textContent = name; e.prepend(n); } const rg = document.createRange(); rg.selectNodeContents(e); e.style.width = Math.ceil(rg.getBoundingClientRect().width) + 19 + 'px'; W.says.push({ ref: i, act: !!a, e, t: dur, d: dur }); };
// Ярлык над головой: понятно, что человек делает и что можно нажать. o = { html, cls, tap }
W.tag = (key, o) => { const a = typeof key === 'object' ? key : W.actor(key); if (!a || !W.layer) return; W.untag(a); const e = _el('tag ' + (o.cls || ''), o.tap ? 'button' : 'div'); e.innerHTML = o.html; if (o.label) e.setAttribute('aria-label', o.label); if (o.tap) e.addEventListener('click', ev => { ev.stopPropagation(); o.tap(a); }); a.tag = e; return e; };
W.untag = key => { const a = typeof key === 'object' ? key : W.actor(key); if (a && a.tag) { a.tag.remove(); a.tag = null; } };
W.head = a => { const p = a.crab ? P2(a.x, a.y, 15) : W.actPos(a); if (a.crab) return p; const k = a.st === 'act' ? a.act.k : '', up = k === 'phone' && a.act.ph === 'loop' ? 62 : k === 'bar' ? 33 : k === 'sleep' ? 20 : a.st === 'sit' ? 22 : k === 'hookah' || k === 'phone' ? 22 : 30; return [p[0], p[1] - up]; };
W.toCss = (x, y) => { const k = W.s / W.d, F = W.cam; if (F.k > .01) { const z = 1 + F.k * .7, w = W.vw / z, h = W.vh / z; return [(x - clamp(F.x - w / 2, 0, W.vw - w)) * z * k, (y - clamp(F.y - h * F.a, 0, W.vh - h)) * z * k]; } return [x * k, y * k]; };
W.place = () => { const k = W.s / W.d, vw = W.cv.clientWidth, B_ = W.block ? [W.block] : []; const put = (e, x, y, up = 0, box = null) => { [x, y] = W.toCss(x, y); x /= k; y = y / k - up; const w = e._w || (e._w = e.offsetWidth), h = e._h || (e._h = e.offsetHeight), X = clamp(x * k - w / 2, 4, vw - w - 4); let Y = Math.max(W.top || 0, y * k - h); if (box) for (let n = 0; n < 4; n++) for (const b of box) if (X < b[2] && X + w > b[0] && Y < b[3] && Y + h > b[1]) Y = b[1] - h - 2 >= (W.top || 0) ? b[1] - h - 2 : b[3] + 2; B_.push([X, Y, X + w, Y + h]); e.style.transform = `translate(${Math.round(X)}px,${Math.round(Y)}px)`; return h; };
  const PB = W.block ? [W.block] : []; if (W.pads.length) for (const a of W.actors) if (a.home) { const q = P2(a.home[0], a.home[1]), c = W.toCss(q[0], q[1] - 21); PB.push([c[0] - 8 * k, c[1], c[0] + 8 * k, c[1] + 13 * k]); }
  for (const p of W.pads) { let x, y; p.e.hidden = !!W.edit || W.t < (W.hush || 0); if (p.e.hidden) continue; if (p.side) { x = p.side === 'R' ? W.X + p.at + p.fw / 2 : W.X - p.at - p.fw / 2; y = W.Y + (p.at + p.fw / 2) / 2 - p.z + p.fh / 2; } else { const q = P2(p.x + p.w / 2, p.y + p.d / 2); x = q[0]; y = q[1]; } put(p.e, x, y + (p.e._h || 30) / k / 2, 0, PB); PB.push(B_[B_.length - 1]); }
  for (const a of W.actors) if (a.tag && a.crab) { const p = P2(a.x, a.y); put(a.tag, p[0], p[1] + 5 + (a.tag._h || (a.tag._h = a.tag.offsetHeight)) / k); } else if (a.tag) { const p = W.head(a); a.tagH = put(a.tag, p[0], p[1] - 2 + Math.sin(W.t * 4 + a.bob * .1) * .8); }
  const hb = (a, n, m) => { const q = W.head(a), c = W.toCss(q[0], q[1]), z = k * (1 + W.cam.k * .7); B_.push([c[0] - n * z, c[1], c[0] + n * z, c[1] + m * z]); }, fa = W.focus && W.actor(W.focus), hr = W.actor('hero'); if (fa && fa.st !== 'away') hb(fa, 15, fa.act && fa.act.k === 'phone' ? 48 : 20); if (hr && hr !== fa && hr.st !== 'away') hb(hr, 8, 16);
  for (const s of W.says) { let p; if (s.act) { p = W.head(s.ref); } else { const b = W.bounds(s.ref); p = [b.x + b.w / 2, b.y]; } put(s.e, p[0], p[1] - 3, s.act && s.ref.tag && !s.ref.crab ? (s.ref.tagH || 0) / k + 2 : 0, B_); } };
W.float = (text, x, y, c = '#ffd23f') => { if (W.floats.length > 20) W.floats.shift(); W.floats.push({ c: plate(text, c), x, y, t: 1.5, d: 1.5 }); };
W.floatAt = (key, text, c) => { const p = W.pos(key); if (p) W.float(text, p[0], p[1] - 13, c); };
// Цифра на тёмной плашке: читается на любом фоне
const _pl = new Map(), plate = (s, c) => { let r = _pl.get(s + c); if (!r) { const t = textSprite(s, c), w = textW(s) + 3; r = document.createElement('canvas'); r.width = w + 2; r.height = 11; const x = r.getContext('2d'); x.fillStyle = INK; x.fillRect(1, 0, w, 11); x.fillRect(0, 1, w + 2, 9); x.drawImage(t, 0, -2); if (_pl.size > 300) _pl.clear(); _pl.set(s + c, r); } return r; };
W.pos = key => { const a = W.actor(key); if (a) return P2(a.x, a.y, a.crab ? 14 : 26); const i = W.item(key); if (!i) return null; const b = W.bounds(i); return [b.x + b.w / 2, b.y]; };
W.burst = (x, y, cs, n = 10, v = 34) => { if (RM) n = 3; for (let i = 0; i < n; i++) W.parts.push({ x, y, vx: rnd(-v, v), vy: rnd(-v * 1.4, -v * .2), g: 90, c: pick(cs), t: rnd(.4, .9), s: Math.random() > .6 ? 2 : 1 }); };
W.confetti = () => { for (let i = 0; i < (RM ? 20 : 130); i++) W.parts.push({ x: rnd(0, W.vw), y: rnd(-40, 0), vx: rnd(-6, 6), vy: rnd(10, 40), g: 18, c: pick(['#ffd23f', '#fff6e6', '#2aa198', '#7fd0ff', '#ff9db0']), t: rnd(2, 4), s: 2 }); };
const CODE = ['{ }', ';', '</>', '()', '=>', '01', '++']; W.code = (a, c) => { const p = P2(a.x, a.y, 14); if (W.parts.length < 90) W.parts.push({ x: p[0] + rnd(-7, 7), y: p[1], vx: rnd(-5, 5), vy: rnd(-22, -14), g: 0, t: 1.1, sp: textSprite(pick(CODE), c || pick(['#ffd23f', '#7fffa0', '#fff6e6', '#7fd0ff']), INK) }); };
W.addBug = (n = 1) => { for (let i = 0; i < n; i++) { const c = W.freeCell(); W.bugs.push({ x: c[0], y: c[1], a: rnd(0, 6.28), v: rnd(5, 9), k: Math.floor(rnd(0, 3)), age: 0 }); } };
const BUGS = ['#2fbf6a', '#8a5cc2', '#ff8a1f'].map(c => [0, 1].map(f => { const B = new Buf(15, 13, 2, 2); B.map([f ? 'K...K..K..' : '.K.K.K.K..', '.AAAAAAK..', 'AAWAAAWKKK', 'AAEAAAEAKK', '.AAAAAAK..', f ? '.K.K.K.K..' : 'K...K..K..'], { A: c, W: '#ffffff', E: INK, K: '#3a2030' }); B.outline(); return B.canvas(); }));

// ---------- попадания: люди важнее мебели, цель крупнее спрайта ----------
W.bounds = i => { if (i.side) { const s = thing(i.id, 0, W.S)[i.side]; return { s, x: i.side === 'L' ? W.X - i.at - s.w : W.X + i.at, y: W.Y + Math.floor(i.at / 2) - i.z, w: s.w, h: s.h }; } const s = thing(i.id, Math.floor(W.t * 3), W.S), p = P2(i.x, i.y); return { s, x: p[0] - s.ox, y: p[1] - s.oy, w: s.w, h: s.h }; };
W.actPos = a => { if (a.act && a.act.ph !== 'go' && a.act.item) { const i = W.item(a.act.item), k = a.act.k; if (i) { if (k === 'sleep') { const p = P2(i.x, i.y), q = BEDS[i.id].p; return [p[0] + q[0] - q[1], p[1] + (q[0] + q[1]) / 2 - q[2] + 6]; } if (k === 'hookah') { const s = ACT.hookah.seats[a.seat % 2]; return P2(i.x + s[0], i.y + s[1]); } if (k === 'bar') return P2(i.x + 10, i.y + 3, 14); if (k === 'dj') return P2(i.x + 9, i.y - 4); if (k === 'fridge') return P2(i.x + i.w + 11, i.y + i.d + 3); } } return P2(a.x, a.y); };
W.hit = (mx, my, solo) => {
  let best = null, bd = 1e9; const tr = Math.max(9, 24 * W.d / W.s / 2);
  for (const a of W.actors) { if (solo || a.crab || a.st === 'away') continue; const p = W.actPos(a), ph = a.act && a.act.k === 'phone' && a.act.ph === 'loop', dx = Math.abs(mx - p[0]), top = p[1] - (ph ? 62 : 28), dy = my < top ? top - my : my > p[1] + 3 ? my - p[1] - 3 : 0; if (dx < tr + (ph ? 5 : 1) && dy < 4) { const q = dx + dy * 2 - (a.tag ? 6 : 0); if (q < bd) { bd = q; best = { actor: a }; } } }
  if (best) return best; for (const a of W.actors) if (a.crab && !solo) { const p = P2(a.x, a.y); if (Math.abs(mx - p[0]) < 12 && my < p[1] + 4 && my > p[1] - 15) return { actor: a }; }
  for (const b of W.bugs) { const p = P2(b.x, b.y); if (Math.abs(p[0] - mx) < 9 && Math.abs(p[1] - 3 - my) < 8) return { bug: b }; }
  const L = W.sorted ? W.sorted.slice().reverse() : []; for (const o of L) if (o.i) { const b = W.bounds(o.i), x = Math.floor(mx - b.x), y = Math.floor(my - b.y); if (x >= 0 && y >= 0 && x < b.w && y < b.h && b.s.d && b.s.d[y * b.w + x]) return { item: o.i }; } return null;
};
W.tap = (mx, my) => { const h = W.hit(mx, my), pd = !h && W.padAt(mx, my); if (pd) return pd.e.click(); if (!h) return W.on.empty && W.on.empty(mx, my); if (h.bug) { h.bug.v = 30; return W.on.bug && W.on.bug(h.bug, mx, my); } if (h.actor) { h.actor.wob = 1; return h.actor.crab ? W.on.crab && W.on.crab(h.actor, mx, my) : W.on.actor && W.on.actor(h.actor, mx, my); } h.item.wob = 1; W.on.item && W.on.item(h.item, mx, my); };

// ---------- жизнь ----------
W.update = dt => {
  { const F = W.cam, a = W.focus && W.actor(W.focus); if (a) { const p = a.st === 'away' ? P2(...W.doorCell()) : W.actPos(a), q = [p[0], p[1]], an = a.act && a.act.k === 'phone' ? .88 : .74; if (F.k < .02) { F.x = q[0]; F.y = q[1]; F.a = an; } F.a += (an - F.a) * Math.min(1, dt * 5); F.x += (q[0] - F.x) * Math.min(1, dt * 5); F.y += (q[1] - F.y) * Math.min(1, dt * 5); } F.k = RM ? 0 : clamp(F.k + (a ? dt * 1.6 : -dt * 2.4), 0, 1); }
  W.t += dt; W.party = Math.max(0, W.party - dt); W.shake = Math.max(0, W.shake - dt * 2.5); for (const i of W.items) { i.wob = Math.max(0, i.wob - dt * 3.2); if (i.pop) i.pop = Math.max(0, i.pop - dt * 2.2); }
  for (const a of W.actors) {
    a.wob = Math.max(0, a.wob - dt * 4); a.bob += dt * (a.st === 'sit' ? 6 : 3);
    if (a.st === 'walk' && a.path) {
      const [tx, ty] = a.path[0], dx = tx - a.x, dy = ty - a.y, l = Math.hypot(dx, dy), v = (a.crab ? (a.rush ? 64 : 34) : a.run ? 58 : a.spd || 27) * dt; a.walked = (a.walked || 0) + v;
      if (l <= v) { a.x = tx; a.y = ty; a.path.shift(); if (!a.path.length) { a.path = null; a.st = a.crab ? 'idle' : 'stand'; a.back = false; if (a.crab) a.t = .1; const f = a.after; a.after = null; f && f(); } }
      else { a.x += dx / l * v; a.y += dy / l * v; const sx = dx - dy; if (Math.abs(sx) > .5) a.flip = sx < 0; a.back = dx + dy < -.5; if (a.run && Math.random() < dt * 9) { const p = P2(a.x, a.y); W.parts.push({ x: p[0], y: p[1], pf: 1, vx: 0, vy: -4, g: 0, t: .4, d: .4 }); } }
    } else if (a.act && a.st === 'act') {
      const D = ACT[a.act.k]; a.act.t += dt; if (a.act.item && !W.item(a.act.item)) { a.act = null; W.goHome(a); continue; } if (a.act.ph === 'in' && a.act.t >= D.in) { a.act.ph = 'loop'; a.act.t = 0; } else if (a.act.ph === 'loop' && a.act.dur && a.act.t >= a.act.dur) W.release(a); else if (a.act.ph === 'out' && a.act.t >= D.out) { const sp = D.spot && a.act.item && W.item(a.act.item); if (sp) { const q = D.spot(sp, a.seat); a.x = q[0]; a.y = q[1]; } W.free(a); W.goHome(a); }
    } else if (a.crab) { a.back = false; a.t -= dt; if (a.st === 'job') { if (a.t <= 0) { a.st = 'idle'; a.t = .4; a.job = null; const f = a.done; a.done = null; f && f(a); } } else if (a.t <= 0 && !a.off) { a.t = rnd(1.2, 3); W.on.crabIdle && W.on.crabIdle(a); } }
    else if (a.st !== 'door') a.back = false;
  }
  for (const b of W.bugs) { b.age += dt; b.v = Math.max(b.v - dt * 14, 6); b.a += rnd(-3, 3) * dt; const x = b.x + Math.cos(b.a) * b.v * dt, y = b.y + Math.sin(b.a) * b.v * dt, g = W.grid[Math.floor(y / 8) * W.gw + Math.floor(x / 8)]; if (x < 3 || y < 3 || x > W.gw * 8 - 3 || y > W.gd * 8 - 3 || g) b.a += 2.2; else if (!b.held) { b.x = x; b.y = y; } }
  for (const l of [W.parts, W.floats, W.says]) for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t -= dt; if (p.t <= 0 && p.e) p.e.remove(); if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } if (p.t <= 0) l.splice(i, 1); }
  for (const s of W.snow || []) { s.y += s.v * dt; s.x += Math.sin(W.t + s.k) * 3 * dt; if (s.y > W.vh) { s.y = -2; s.x = Math.random() * W.vw; } }
};

// ---------- рисование ----------
const _gl = new Map();
function glow(c, r) { const k = c + r; let g = _gl.get(k); if (g) return g; const B = new Buf(r * 2, r); for (let y = 0; y < r; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot((x - r) / r, (y - r / 2) / (r / 2)); if (d < 1 && (1 - d) > (BAYER[(y % 4) * 4 + x % 4] + .5) / 16) B.set(x, y, c); } g = B.canvas(); _gl.set(k, g); return g; }
const sky = ph => W.skies[ph] || (W.skies[ph] = skyCanvas(W.vw, W.vh, W.S.stage, ph)), shell = ph => W.shells[ph] || (W.shells[ph] = roomShell(W.S.stage, ph));
function wobDraw(x, img, px, py, w, h, wob) { if (!wob) return x.drawImage(img, px, py); const k = Math.sin(wob * 12) * wob * .14, hh = Math.round(h * (1 + k)), ww = Math.round(w * (1 - k * .7)); x.drawImage(img, px + Math.round((w - ww) / 2), py + h - hh, ww, hh); }
W.draw = () => {
  if (!W.vw) return; const x = W.lx, r = W.rx, S = W.S, ph = W.phase; x.imageSmoothingEnabled = r.imageSmoothingEnabled = false; x.globalAlpha = 1; x.drawImage(sky(ph), 0, 0); if (W.fade > 0 && W.prev) { x.globalAlpha = W.fade; x.drawImage(sky(W.prev), 0, 0); x.globalAlpha = 1; }
  x.fillStyle = ph === 'day' ? '#fffaf0' : '#ffd9c0'; W.snow.forEach((s, i) => { if (i % 3) x.fillRect(s.x | 0, s.y | 0, 1, 1); }); r.clearRect(0, 0, W.vw, W.vh); const sh = shell(ph); r.drawImage(sh.c, W.X - sh.ox, W.Y - sh.oy); if (!W.edit) for (const p of W.pads) if (!p.side) { isoFill(r, p.x, p.y, p.w, p.d, p.ok ? '#ffd23f' : '#1c1118', p.ok ? .3 + Math.sin(W.t * 4) * .12 : .16); isoRect(r, p.x, p.y, p.w, p.d, p.ok ? '#ffd23f' : '#1c1118', p.ok ? 1 : .5, 1); } if (W.edit) { const R = ROOMS[S.stage]; for (let i = 8; i < R.W; i += 8) isoRect(r, i, 0, 0, R.D, '#1c1118', .12); for (let i = 8; i < R.D; i += 8) isoRect(r, 0, i, R.W, 0, '#1c1118', .12); if (W.grab && !W.grab.i.side) { const i = W.grab.i, c = W.grab.ok ? '#2fe07a' : '#ff3d2a'; isoFill(r, i.x, i.y, i.w, i.d, c, .5); isoRect(r, i.x - 1, i.y - 1, i.w + 2, i.d + 2, c); } }
  const f = Math.floor(W.t * 3), L = []; const put = i => { const b = W.bounds(i); if (i.pop) { const y = Math.round(ease(i.pop) * -40); r.globalAlpha = 1 - i.pop * .6; r.drawImage(b.s.c, b.x, b.y + y); r.globalAlpha = 1; } else wobDraw(r, b.s.c, b.x, b.y, b.w, b.h, i.wob); if (BEDS[i.id] && !(i.use && W.actors.some(a => a.st === 'act' && a.act.k === 'sleep'))) { const s = blanket(i.id, 0), p = P2(i.x, i.y); r.drawImage(s.c, p[0] - s.ox, p[1] - s.oy); } };
  for (const i of W.items) if (i.side) { const b = W.bounds(i), s = thing(i.id, f, S)[i.side]; wobDraw(r, s.c, b.x, b.y, b.w, b.h, i.wob); L.push({ i, dep: -1 }); } else L.push({ i, dep: i.dep });
  for (const a of W.actors) { if (a.st === 'away') continue; let dep = a.x + a.y; if (a.st === 'act') { const i = a.act.item && W.item(a.act.item), D = ACT[a.act.k]; if (a.act.k === 'nap') { L.push({ u: a, dep: a.desk.dep - 1 }); dep = a.desk.dep + .5; } else if (i) dep = i.dep + (D.behind ? -.5 : a.act.k === 'fridge' ? 14 : .5 + a.seat * .1); } L.push({ a, dep }); } for (const b of W.bugs) L.push({ b, dep: b.x + b.y - 4 });
  L.sort((p, q) => p.dep - q.dep); W.sorted = L.filter(o => o.i);
  for (const o of L) { if (o.i) { if (!o.i.side) put(o.i); } else if (o.b) { const p = P2(o.b.x, o.b.y); r.drawImage(BUGS[o.b.k][Math.floor(W.t * 6) % 2], p[0] - 7, p[1] - 9); } else if (o.a) drawActor(r, o.a); }
  const tint = phaseOf(S.stage, ph).tint; if (tint) { r.globalCompositeOperation = 'source-atop'; r.globalAlpha = ph === 'night' ? .26 : .1; r.fillStyle = ph === 'night' ? '#1a0838' : '#c81f34'; r.fillRect(0, 0, W.vw, W.vh); r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; } x.drawImage(r.canvas, 0, 0);
  if (ph !== 'day') { x.globalCompositeOperation = 'lighter'; x.globalAlpha = ph === 'night' ? .18 : .09; for (const i of W.items) { const g = T[i.id].glow || (i.kind === 'desk' ? '#7fb8ff' : null); if (!g) continue; const b = W.bounds(i), R = 24; x.drawImage(glow(g, R), Math.round(b.x + b.w / 2 - R), Math.round(b.y + b.h / 2 - R / 2)); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  for (const p of W.parts) { if (p.sp) { x.globalAlpha = Math.min(1, p.t * 2.5); x.drawImage(p.sp, p.x | 0, p.y | 0); x.globalAlpha = 1; } else if (p.pf) puff(x, p.x, p.y, 1 + (1 - p.t / p.d) * 3, .7); else if (p.sm) { const k = p.t / p.d; puff(x, p.x, p.y, 2 + (1 - k) * 7, k < .35 ? k / .35 : .92); } else { x.fillStyle = p.c; x.fillRect(p.x | 0, p.y | 0, p.s, p.s); } } x.fillStyle = '#fffaf0'; W.snow.forEach((s, i) => { if (!(i % 9)) x.fillRect(s.x | 0, s.y | 0, 2, 2); });
  for (const p of W.floats) x.drawImage(p.c, Math.round(clamp(p.x - p.c.width / 2, 1, W.vw - p.c.width - 1)), Math.round(p.y - ease((p.d - p.t) / p.d) * 20)); W.over && W.over(x);
  const C = W.cx; C.imageSmoothingEnabled = false; const k = W.shake > 0 && !RM ? Math.round(rnd(-1, 1) * W.shake * 2) * W.s : 0; const F = W.cam; if (F.k > .01) { const z = 1 + F.k * .7, w = W.vw / z, h = W.vh / z, sx = clamp(F.x - w / 2, 0, W.vw - w), sy = clamp(F.y - h * F.a, 0, W.vh - h); C.drawImage(W.low, sx, sy, w, h, k, 0, W.vw * W.s, W.vh * W.s); } else C.drawImage(W.low, k, 0, W.vw * W.s, W.vh * W.s);
  if (W.dim > 0) { C.globalAlpha = W.dim; C.fillStyle = '#0a0308'; const fa = W.focus && W.actor(W.focus); if (fa && F.k > .5) { const q = fa.st === 'away' ? P2(...W.doorCell()) : W.actPos(fa), c = W.toCss(q[0], q[1] - (fa.act && fa.act.k === 'phone' ? 34 : 12)).map(v => v * W.d), g = C.createRadialGradient(c[0], c[1], 55 * W.d, c[0], c[1], 190 * W.d); g.addColorStop(0, `rgba(10,3,8,${clamp((W.dim - .3) * 1.5, 0, .93)})`); g.addColorStop(1, '#0a0308'); C.globalAlpha = Math.min(1, W.dim * 1.9); C.fillStyle = g; } C.fillRect(0, 0, W.vw * W.s, W.vh * W.s); C.globalAlpha = 1; } if (W.layer) W.place();
};
function drawActor(r, a) {
  if (a.st === 'act') { const i = a.act.item && W.item(a.act.item); ACT[a.act.k].draw(r, a, i, a.act.ph, a.act.t); return; }
  const p = P2(a.x, a.y), blink = (a.bob * .37 % 5) < .16, dance = W.party > 0 && a.st !== 'walk';
  if (a.crab) { const wk = a.st === 'walk', job = a.st === 'job', b = Math.floor(W.t * (wk ? 10 : job ? 8 : 2)) % 2, s = charSprite('claude', wk ? 1 + b : 0, { blink, off: a.off, cage: a.off, up: (job && b) || dance, hold: a.hold, hat: a.hat, flip: a.flip }); r.fillStyle = 'rgba(28,10,24,.28)'; r.fillRect(p[0] - 7, p[1] - 1, 14, 2); return wobDraw(r, s.c, p[0] - s.ax, p[1] - s.ay - (dance ? Math.abs(Math.sin(W.t * 9 + a.bob)) * 5 | 0 : job || wk ? b : 0), s.w, s.h, a.wob); }
  const st = Math.floor((a.walked || 0) / 3.6) % 4, sit = a.st === 'sit', pose = dance ? (Math.floor(W.t * 5 + a.bob) % 2 ? 1 : 3) : a.st === 'walk' ? 1 + st : sit ? 5 : 0, o = { flip: a.flip && !sit, back: a.back && (a.st === 'walk' || a.st === 'door'), blink, up: (dance && Math.floor(W.t * 2.5 + a.bob) % 2 === 1) || (a.st === 'door' && Math.floor(W.t * 3) % 2 === 1) || a.arm, hold: a.hold, talk: a.talk && Math.floor(W.t * 9) % 2 === 0 }, s = charSprite(a.id, pose, o);
  const by = dance ? Math.abs(Math.sin(W.t * 9 + a.bob)) * 5 | 0 : sit ? 4 + (Math.sin(a.bob) > .3 ? 1 : 0) : a.st === 'walk' ? st % 2 : 0; if (!sit) { r.fillStyle = 'rgba(28,10,24,.28)'; r.fillRect(p[0] - 5, p[1] - 1, 10, 2); r.fillRect(p[0] - 3, p[1] + 1, 6, 1); } wobDraw(r, s.c, p[0] - s.ax, p[1] - s.ay - by, s.w, s.h, a.wob);
}

// ---------- звук ----------
const SND = { on: true, c: null };
const actx = () => { const c = SND.c || (SND.c = new (window.AudioContext || window.webkitAudioContext)()); if (c.state === 'suspended') c.resume(); return c; };
function beep(f, d = .07, type = 'square', v = .05, to = 0, at = 0) { if (!SND.on || !SND.live) return; try { const c = actx(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); } catch (e) { } }
let _nz; function noise(d = .15, v = .1, f = 900, at = 0) { if (!SND.on || !SND.live) return; try { const c = actx(); if (!_nz) { _nz = c.createBuffer(1, c.sampleRate, c.sampleRate); const q = _nz.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; s.buffer = _nz; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(c.destination); s.start(t, Math.random() * .5); s.stop(t + d + .02); } catch (e) { } }
const sfx = {
  key: () => beep(rnd(420, 760), .03, 'square', .012), tap: () => beep(520, .05, 'triangle', .07, 700), pop: () => beep(660, .06, 'triangle', .07, 880), step: () => noise(.04, .04, 500), door: () => { noise(.12, .2, 260); beep(90, .12, 'sine', .16, 50); },
  coin: () => { beep(988, .07); beep(1319, .16, 'square', .05, 0, .07); }, bad: () => { beep(220, .16, 'sawtooth', .05, 120); beep(160, .24, 'sawtooth', .05, 80, .14); }, bell: () => { beep(1175, .5, 'sine', .08); beep(1760, .35, 'sine', .04, 0, .02); }, heart: () => { beep(58, .14, 'sine', .3, 40); beep(52, .18, 'sine', .24, 36, .2); },
  slap: () => { noise(.09, .5, 1600); noise(.16, .3, 420, .01); beep(300, .12, 'square', .05, 120, .02); }, feat: () => [659, 880, 1175].forEach((f, i) => beep(f, .1, 'square', .045, 0, i * .07)), swoosh: () => noise(.3, .12, 1400), scratch: () => { beep(900, .28, 'sawtooth', .06, 70); noise(.25, .15, 2200); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .14, 'square', .05, 0, i * .09)), ded: () => [392, 370, 349, 262, 196].forEach((f, i) => beep(f, .32, 'triangle', .09, 0, i * .26)), buy: () => { beep(440, .06); beep(660, .06, 'square', .05, 0, .06); beep(880, .12, 'square', .05, 0, .12); }, alarm: () => { beep(880, .09, 'square', .04); beep(700, .09, 'square', .04, 0, .11); }, cage: () => { noise(.2, .4, 700); beep(130, .5, 'square', .07, 70); }, bug: () => beep(240, .06, 'sawtooth', .05, 90)
};
// Тихий лоу-фай на фоне. Глохнет, когда кент стоит на грани.
const Music = { on: true, i: 0, next: 0, vol: 1, tick() { if (!SND.on || !SND.live || !Music.on || document.hidden) { Music.next = 0; return; } let c; try { c = actx(); } catch (e) { return; } if (Music.next < c.currentTime) Music.next = c.currentTime + .05; while (Music.next < c.currentTime + .25) { const i = Music.i++, at = Music.next - c.currentTime, bar = Math.floor(i / 16) % 4, s = i % 16, R = [110, 87.3, 130.8, 98][bar], C = [[0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 11], [0, 4, 7, 9]][bar], n = k => R * 2 * Math.pow(2, k / 12), v = Music.vol;
  if (s % 8 === 0 || s === 11) beep(R / (s === 11 ? 1 : 2) * 1, .32, 'triangle', .075 * v, 0, at); if (s === 0 || s === 6) C.forEach((k, q) => beep(n(k), .5, 'sine', .016 * v, 0, at + q * .012)); if (s % 2 === 0 && hash(i % 64, 9) > .42) beep(n(C[Math.floor(hash(i % 64, 3) * 4)]) * 2, .16, 'square', .0085 * v, 0, at); if (s % 4 === 2) noise(.035, .022 * v, 6000, at); if (s === 4 || s === 12) noise(.1, .045 * v, 1500, at); if (s === 0 || s === 10) beep(120, .12, 'sine', .13 * v, 42, at); Music.next += 60 / 82 / 4; } } };
