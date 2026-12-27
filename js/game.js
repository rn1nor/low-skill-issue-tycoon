// Интерфейс тайкуна. Правила и числа в core.js, комната в world.js, тексты в text.js.
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nb = s => s.replace(/\s/g, '\u00a0'), f2 = n => (Math.floor(n * 100) / 100).toLocaleString('ru-RU');
const num = n => { if (n >= 1e9) return f2(n / 1e9) + '\u00a0млрд'; if (n >= 1e6) return f2(n / 1e6) + '\u00a0млн'; if (n < 10 && n % 1 > .05) return (Math.round(n * 10) / 10).toLocaleString('ru-RU'); return nb(Math.floor(n).toLocaleString('ru-RU')); }, rub = n => num(n) + '\u00a0₽', sh = n => n >= 1e4 && n < 1e6 ? (n < 1e5 ? Math.floor(n / 100) / 10 : Math.floor(n / 1e3)).toLocaleString('ru-RU') + 'к' : num(n), feats = n => `${num(n)} ${plur(n, 'фича', 'фичи', 'фич')}`;
const pct = n => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('ru-RU') + '%', mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plur = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const GM = { t: 0, tab: 'build', drawn: '', pause: 0, waits: [], toasts: [], money: 0, sayT: 6, last: null };
const later = (s, f) => GM.waits.push({ t: GM.t + s, f });
const save = () => { S.last = Math.max(S.last || 0, Date.now()); try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { } };
function load(d = null) {
  const h = window.claude && window.claude.hot; if (!d && h && h.data && h.data.v === VER) d = h.data; if (!d) try { d = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { }
  const f = fresh(); if (!d || d.v !== VER || !Array.isArray(d.team) || !d.k || !(d.stage >= 0 && d.stage < 6) || !isFinite(d.money) || d.money === null) return f;
  d = { ...f, ...d }; for (const k in f) if (k !== 'hack' && (d[k] == null || typeof d[k] !== typeof f[k] || Array.isArray(d[k]) !== Array.isArray(f[k]))) d[k] = f[k];
  const N = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)); d.stage = N(d.stage, 0, 5); d.dept = N(d.dept, 0, 4); d.pub = d.pub ? 1 : 0; d.out = d.out ? 1 : 0; d.past = Math.max(0, d.past) || 0; if (!/^[0-9a-f]{32}$/.test(d.key)) d.key = ''; d.kicks = N(d.kicks, 0, 6); d.crabs = N(d.crabs, 1, 6); d.intro = N(d.intro, 0, 12); d.q = N(d.q, 0, 99); d.prod = d.prod.filter(p => p && p.n && isFinite(p.inc)); d.offers = d.offers.filter(o => o && DIFF[o.d]); d.cand = d.cand.filter(k => KENT[k]); if (d.hack && !(d.hack.need > 0 && d.hack.t > 0 && isFinite(d.hack.done) && isFinite(d.hack.inc))) d.hack = null; if (!d.yc || !isFinite(d.yc.n)) d.yc = f.yc; { const c = d.ch, I = Object.keys(CUP_R); if (c && !(d.stage === 5 && CUP_ME[c.my] && isFinite(c.v) && c.v !== null && c.sp > 0 && CUP_W[c.w] && c.r && I.every(r => isFinite(c.r[r]) && c.r[r] !== null) && [c.pk, c.off, c.out, c.ads, c.ev].every(Array.isArray) && c.pk.every(p => CUP_P[p]) && c.off.every(p => CUP_P[p]) && c.out.every(r => I.includes(r)) && [0, 1, 2].includes(c.on) && Number.isInteger(c.tr) && Number.isInteger(c.pi) && c.pi >= 0 && (c.on !== 1 || c.t > 0) && (!c.on || (c.back && isFinite(c.back.v) && c.back.r)))) d.ch = null; else if (c) c.nm = String(c.nm || '').slice(0, 18); } if (d.fsi && !(FSI[d.fsi.st] && isFinite(d.fsi.t) && d.fsi.T > 0 && (!d.fsi.who || d.team.includes(d.fsi.who)))) d.fsi = null;
  const old = p => p && / для /.test(p.n) && !IDEA.some(i => i[0] === p.n), re = p => { const i = IDEA[Math.floor(Math.random() * IDEA.length)]; p.n = i[0]; p.ic = i[1]; }; d.prod.forEach(p => old(p) && re(p)); if (old(d.hack)) re(d.hack); if (d.offers.some(old)) d.offers = [];
  d.team = d.team.filter(id => KENT[id] && d.k[id]); if (d.team[0] !== 'hero') return f; for (const id of d.team) { const k = d.k[id] = { ...kent0(), ...d.k[id], rest: '', rt: 0 }; k.lv = N(k.lv, 0, 5); k.desk = N(k.desk, 0, 4); } for (const id in d.items) if (!ITEM[id]) delete d.items[id]; return d;
}
// ---------- картинки ----------
const sized = (c, k) => { c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; return c; };
const fit = (c, w, h) => { const d = Math.min(3, devicePixelRatio || 1), k = Math.min(w / c.width, h / c.height); return sized(c, k >= 1 ? Math.min(3, Math.floor(k * d) / d) : k); };
const pic = (k, w = 52, h = 46) => `<i class="pic" data-pic="${k}" data-w="${w}" data-h="${h}" style="width:${w}px;height:${h}px"></i>`;
const crown = () => { const B = new Buf(13, 12, 1, 1); B.map(['Y....Y....Y', 'YY..YYY..YY', 'YYYYYYYYYYY', 'YYRYYBYYRYY', 'YYYYYYYYYYY', 'yyyyyyyyyyy', '...........', 'YYYYYYYYYYY'], { Y: '#ffd23f', y: '#c98a00', R: '#e5262d', B: '#7fd0ff' }, 0, 1); const c = B.canvas(); c.className = 'px'; return c; };
const DRAW = { crown, kent: id => portrait(id, { bust: 1 }), item: id => thingIcon(id === 'fridge' ? ROOMS[S.stage].fridge[0] : id, S), desk: l => thingIcon('desk' + l, S), crab: () => portrait('claude', { up: 1 }), jail: () => portrait('claude', { cage: 1, off: 1 }), kick: i => kickIcon(+i), fig: id => icon(FIG[id] || FIG.crab), home: i => icon(HOMES[i]), nav: id => navIcon(id, 1), club: () => miniPic(1), run: () => miniPic(0) };
// Сценка для карточки мини-игры
function miniPic(club) { const w = 170, h = 54, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; c.className = 'px'; const P = (id, X, Y) => { const s = portrait(id); x.drawImage(s, X, Y - s.height); };
  if (club) { x.fillStyle = '#23101f'; x.fillRect(0, 0, w, h); ['#b5305a', '#c98a2a', '#2a9a8c', '#7a3ab0', '#b5305a'].forEach((q, i) => { x.globalAlpha = .55; x.fillStyle = q; x.beginPath(); x.moveTo(17 + i * 34, 0); x.lineTo(i * 34 + (i % 2 ? -8 : 14), h); x.lineTo(i * 34 + (i % 2 ? 14 : 38), h); x.fill(); }); x.globalAlpha = 1; x.fillStyle = '#7a2a6a'; x.fillRect(0, h - 9, w, 9); ['alt', 'vibe', 'gryaz', 'smoke', 'lady'].forEach((id, i) => P(id, 7 + i * 33, h - 3 - (i % 2) * 3)); }
  else { const k = skyCanvas(w, h - 7, 0, 'dusk'); x.drawImage(k, 0, 0); x.fillStyle = '#3a1a2a'; x.fillRect(0, h - 8, w, 8); x.fillStyle = '#fff0d8'; for (let i = 0; i < w; i += 18) x.fillRect(i, h - 4, 9, 1); P('hero', 22, h - 3); P('prof', 62, h - 3); const cs = thingIcon('cans', S); x.drawImage(cs, 104, h - 5 - cs.height); } return c; }
const pics = e => $$('[data-pic]', e).forEach(n => { const [k, id] = n.dataset.pic.split(':'); n.replaceChildren(fit(DRAW[k](id), +n.dataset.w, +n.dataset.h)); });

// ---------- клики ----------
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; SND.live = 1; const now = performance.now(), act = b.dataset.a; if (b.closest('#modal') && now - GM.mt < 350) return; if (GM.lb && now - GM.lb.t < 400 && GM.lb.a !== act) return; const [a, x, y] = act.split(':'), m = S.money; if (A[a]) A[a](x, y, b); if (S.money < m) GM.lb = { a: act, t: performance.now() }; });
document.addEventListener('pointerdown', () => { SND.live = 1; GM.down = 1; }, true);
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => { setTimeout(() => { GM.down = 0; if (GM.dirty) draw(); }, 30); const f = document.activeElement; if (f && f.matches('button')) f.blur(); }, true);
addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !$('#mini').hidden) return; const k = e.key.toLowerCase(), m = !$('#ded').hidden ? $('#ded') : !$('#modal').hidden ? $('#modal') : null; let b = null;
  if (m) { if ((k === ' ' || k === 'enter') && !(document.activeElement && document.activeElement.matches('button'))) b = $('.btn.y', m); else if ('123'.includes(k)) b = $$('.pickme', m)[+k - 1]; else if (k === 'escape') b = $('[data-a=close]', m) || $('[data-a=top]', m); }
  else if ('12345'.includes(k)) return A.tab(TABS[+k - 1][0]); else if (k === 's' || k === 'ы') return $('#swarm').hidden ? 0 : A.swarm(); else if (k === 'm' || k === 'ь') b = $('#snd'); else if (k === 'escape' && W.edit) return A.edit();
  if (b) { e.preventDefault(); b.click(); }
});
function modal(html, cls = '') { GM.pause = 1; GM.mt = performance.now(); const m = $('#modal'); m.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; m.hidden = false; pics(m); $('.box', m).focus({ preventScroll: true }); return m; }
const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; GM.pause = 0; };
A.close = () => { closeModal(); sfx.tap(); draw(); };

// ---------- верх, цель, вкладки ----------
const TABS = [['build', 'Стройка'], ['team', 'Кенты'], ['hack', 'Хаки'], ['yc', 'YC'], ['fun', 'Движ']];
const anyCan = { build: () => canB('seat') || canB('crab') || Object.keys(ITEM).some(id => canB('item', id)), team: () => canB('dept') || S.team.some(id => canB('rank', id) || canB('desk', id)), hack: () => !S.hack || fsiOpen() || !!fsiNeed(), yc: () => S.stage > 4 ? !['run', 'end', 'dorm'].includes(cupKey()) || (cupOn() && [0, 1, 2].some(i => !S.ch.ads[i] && S.money >= cupAdC(i))) || canB('dorm') : ((S.stage >= YC_OPEN && S.yc.cd <= 0 && S.prod.length > 0) || canB('kick') || canB('intro')), fun: () => ['club', 'run'].some(k => funReady(k)) && S.stage > 0 };
function nav() { const e = $('#nav'); if (!e.children.length) { e.innerHTML = TABS.map(([k, n]) => `<button data-a="tab:${k}" id="nav_${k}">${pic('nav:' + k, 26, 24)}<span>${n}</span></button>`).join(''); pics(e); } TABS.forEach(([k]) => { const b = $('#nav_' + k); b.classList.toggle('on', GM.tab === k); if (k === 'yc') { const s = $('span', b), T = S.stage > 4 ? 'Турнир' : 'YC'; if (s.textContent !== T) s.textContent = T; } b.classList.toggle('dot', !!anyCan[k]()); }); }
A.tab = k => { if (W.edit) A.edit(); if (GM.tab !== k) sfx.tap(); GM.tab = k; draw(); };
const HOMEN = ['Съехать в однушку', 'Снять хакерхаус', 'Снять офис', 'Въехать в Москва-Сити'];
function live() {
  GM.money += (S.money - GM.money) * .5; if (Math.abs(GM.money - S.money) < 1 || GM.money > S.money) GM.money = S.money; $('#money').textContent = rub(GM.money); $('#rate').textContent = `+${rub(rate())}/сек${S.boost > 0 ? ' ×2' : ''}`; $('#cash').classList.toggle('hot', S.boost > 0 || S.sw > 0);
  const g = $('#goal'), q = quote('move'), yc = S.stage === 4; if (S.stage > 4) cupLive(); else { g.hidden = false; g.classList.remove('cut'); }
  if (S.stage < 5) { const p = q ? Math.min(1, S.money / q.c) : ycChance() / 100, ok = q && p >= 1, h = `<b>${q ? ok ? 'ПЕРЕЕХАТЬ' : HOMEN[S.stage] : 'Попасть в Y Combinator'}</b><em>${ok ? '-' + rub(q.c) : q ? rub(q.c) : pct(ycChance())}</em><i><u></u></i>`; if (g._h !== h) g.innerHTML = g._h = h; $('u', g).style.width = p * 100 + '%'; g.classList.toggle('ok', !!ok); g.classList.toggle('yc', yc); }
  const h = S.hack, e = $('#hack'); e.hidden = !h && (GM.tc || (S.team.length < 2 && !S.hacks)); if (h) { const hot = h.t < 12 || h.done / h.need < (h.T - h.t) / h.T - .22, H = `<b>${esc(h.n)}</b><em></em><i><u></u></i><small></small>`; if (e._h !== H) e.innerHTML = e._h = H; $('em', e).textContent = mmss(h.t); $('small', e).textContent = `${Math.min(h.done, h.need)} из ${h.need} фич`; $('u', e).style.width = Math.min(100, h.done / h.need * 100) + '%'; e.className = hot ? 'hot' : ''; } else { const H = '<b>Дедлайна нет. Взять хакатон</b>'; if (e._h !== H) e.innerHTML = e._h = H; e.className = 'free'; }
  if (W.top0 === undefined) W.top0 = W.top; W.top = innerWidth < 960 && !$('#hack').hidden ? Math.max(W.top0, $('#hack').offsetTop + $('#hack').offsetHeight + 4) : W.top0;
  const s = $('#swarm'); if (!s.hidden) { const c = $('#scene').getBoundingClientRect(), r = s.getBoundingClientRect(); W.block = [r.left - c.left - 4, r.top - c.top - 4, r.right - c.left, r.bottom - c.top + 9]; } else W.block = null; const on_ = S.swn > 0 || S.sw > 0 || S.wins > 0; s.hidden = !on_ || !!W.edit; if (on_) { const st = S.ban > 0 ? 'ban' : S.sw > 0 ? 'on' : S.swcd > 0 ? 'cd' : 'ok', H = { ban: S.told ? '<b>Клод<br>в бане</b><i>кодим руками</i><small></small>' : '<b>I\'m not<br>fucking owner</b><i>жми: срок вдвое</i><small></small>', on: '<b>SWARM<br>×2,5</b><small></small>', cd: '<b>SWARM<br>устал</b><small></small>', ok: `<b>SWARM<br>IT</b><small>${S.swn ? cupSafe() ? '×2,5, без бана' : `×2,5, бан ${has('ban') ? 15 : 30}%` : 'кодят ×2,5'}</small>` }[st]; if (s._h !== H) s.innerHTML = s._h = H; if (st !== 'ok') $('small', s).textContent = mmss(st === 'ban' ? S.ban : st === 'on' ? S.sw : S.swcd); const c = st + (st === 'ban' && !S.told ? ' hit' : ''); if (s._c !== c) s.className = s._c = c; }
  $$('[data-c]').forEach(b => { const c = +b.dataset.c, ok = S.money >= c; b.classList.toggle('ok', ok); b.style.setProperty('--p', Math.min(100, S.money / c * 100) + '%'); const pd = b.classList.contains('pad') && W.pads.find(p => p.e === b); if (pd) pd.ok = ok; });
  $$('[data-r]').forEach(b => { b.textContent = paper(b.dataset.r) ? 'пишет бумаги' : '+' + rub(calm(() => kRate(b.dataset.r))) + '/сек'; }); $$('[data-sw]').forEach(b => { b.textContent = S.sw > 0 ? 'Swarm идёт' : S.ban > 0 ? 'Клод в бане' : S.swcd > 0 ? 'Swarm через ' + mmss(S.swcd) : 'Swarm готов'; }); $$('[data-pr]').forEach(b => { b.textContent = '+' + rub(calm(prodRate)) + '/сек'; });
  $$('[data-fp]').forEach(b => { const g = S.fsi; if (g) b.style.width = Math.min(100, g.t / g.T * 100) + '%'; }); $$('[data-ft]').forEach(b => { const g = S.fsi; b.textContent = g && !fsiNeed() ? mmss(g.T - g.t) : ''; });
  $$('[data-hp]').forEach(b => { const h = S.hack; if (h) b.style.width = Math.min(100, h.done / h.need * 100) + '%'; }); $$('[data-ht]').forEach(b => { if (S.hack) b.textContent = mmss(S.hack.t); }); $$('[data-cd]').forEach(b => { const v = b.dataset.cd === 'yc' ? S.yc.cd : cdOf(b.dataset.cd); b.textContent = v > 0 ? mmss(v) : ''; if (v > 0) b._z = 1; else if (b._z) { b._z = 0; GM.dirty = 1; } }); nav();
  $$('[data-gap]').forEach(b => { const v = gap(); b.textContent = v ? 'копим, ещё ' + rub(Math.ceil(v)) : ''; });
  if (GM.dirty && !GM.down) draw(); point();
}
// Кнопка с ценой: сама желтеет, когда денег хватает, и наполняется, пока копишь
const pr = (act, c, label = '', g = '') => `<button class="pr" data-a="${act}" data-c="${c}">${label ? `<span>${label}</span>` : ''}<b${label && c >= 1e6 ? ' class="ml"' : ''}>${label ? sh(c) + '\u00a0₽' : rub(c)}</b>${g ? `<small>${g}</small>` : ''}</button>`, inc = (k, id) => { const v = plus(k, id); return v >= .1 ? '+' + (v >= 1e3 && v < 1e4 ? (Math.floor(v / 100) / 10).toLocaleString('ru-RU') + 'к' : sh(v)) + '\u00a0₽/сек' : ''; };
const lockd = (t, s = '') => `<div class="pr lock">${s ? `<span>${s}</span>` : ''}<b>${t}</b></div>`;

// ---------- вкладки ----------
const VIEW = {
  build() {
    const L = [], q = quote('seat'); if (q) { cands(); L.push({ c: q.c, h: card('desk:0', 'Стол и кент', 'Это минимум. Кого взять, выберешь', pr('seat', q.c), '+' + sh(Math.min(...S.cand.map(k => plus('seat', k)))) + '\u00a0₽/сек') }); }
    const c = quote('crab'); if (c && S.wins) L.push({ c: c.c, h: card('crab', ['Второй Клод', 'Третий Клод', 'Четвёртый Клод', 'Пятый Клод', 'Шестой. Он главный'][S.crabs - 1], 'Помогает всем +10%', pr('crab', c.c), inc('crab')) });
    const it = Object.keys(ITEM).filter(id => !has(id)); it.filter(id => !quote('item', id).lock).forEach(id => L.push({ c: ITEM[id].c, h: card('item:' + id, ITEM[id].n, ITEM[id].e, pr('item:' + id, ITEM[id].c), inc('item', id)) })); L.sort((a, b) => a.c - b.c);
    const soon = it.filter(id => quote('item', id).lock).slice(0, 2), own = Object.keys(S.items);
    return `<h2>Стройка<button class="lnk" data-a="edit">${W.edit ? 'Готово' : 'Двигать мебель'}</button></h2>${W.edit ? '<p class="note">Тащи что угодно прямо в комнате. Время стоит</p>' : ''}<div class="grid">${L.map(l => l.h).join('')}${soon.map(id => card('item:' + id, ITEM[id].n, ITEM[id].e, lockd(ST[ITEM[id].st].n), '', 'lk')).join('')}</div>${!L.length && !soon.length ? '<p class="note">Скупил всё. Лавка закрыта, хозяин на Бали</p>' : ''}${own.length ? `<h3>Уже стоит</h3><div class="own">${own.map(id => pic('item:' + id, 46, 42)).join('')}</div>` : ''}`;
  },
  team() {
    const q = quote('seat'), cap = ST[S.stage].desks;
    return `<h2>Кенты<small>${S.team.length} из ${cap}${S.team.length >= cap && S.stage < 4 ? ', дальше только переезд' : ''}</small></h2><div class="rows">${S.team.map(id => {
      const k = K(id), r = quote('rank', id), d = quote('desk', id), wh = ST.findIndex(s => s.lv > k.lv), wd = ST.findIndex(s => s.dl > k.desk);
      return `<div class="kr${GM.hl === id ? ' hl' : ''}" id="kr_${id}">${pic('kent:' + id, 46, 50)}<div><b>${KENT[id].n}<span class="rk r${k.lv}">${RANK[k.lv]}</span></b><em data-r="${id}"></em><small>${KENT[id].t}</small></div><div class="two">${r ? r.lock ? lockd(ST[wh].n, RANK[k.lv + 1]) : pr('rank:' + id, r.c, RANK[k.lv + 1], '+' + sh(plus('rank', id)) + '/сек') : '<div class="pr max"><b>Легенда</b></div>'}${d ? d.lock ? lockd(ST[wd].n, 'Стол') : pr('desk:' + id, d.c, 'Стол', '+' + sh(plus('desk', id)) + '/сек') : '<div class="pr max"><b>ЦУП</b></div>'}</div></div>`;
    }).join('')}${q ? `<div class="kr add"><i class="pic" style="width:46px">+</i><div><b>Свободный стол</b><small>Посади ещё одного</small></div><div class="two">${pr('seat', q.c, 'Нанять')}</div></div>` : ''}</div>${depts()}`;
  },
  hack() {
    const h = S.hack; let a = ''; if (!h) { offers(); a = `<h2>Хакатоны<small>каждая фича кента идёт в зачёт</small></h2><div class="ofs">${S.offers.map((o, i) => { const D = DIFF[o.d], t = terms(o); return `<button class="of d${o.d}" data-a="take:${i}">${pic('fig:' + o.ic, 40, 36)}<div><b>${esc(o.n)}</b><small>${esc(o.h)}</small><span>${feats(t.need)} за ${mmss(t.T)}. <u>${!S.hacks ? 'успеете' : S.ban > 0 && o.d === 1 ? 'в бане не успеть' : D.n}</u>${o.d === 2 ? '. <u data-sw></u>' : ''}</span></div><em>+${rub(t.prize)}<small>${cupOn() ? `и +${sh(cupHkU(o.d))} ${usr(cupHkU(o.d))}` : prodGain(t.inc) > .05 ? `и +${rub(prodGain(t.inc))}/сек` : 'в прод не влезет'}</small></em></button>`; }).join('')}</div>`; }
    else a = `<h2>Пилим<small data-ht></small></h2><div class="now">${pic('fig:' + h.ic, 56, 50)}<div><b>${esc(h.n)}</b><small>${esc(h.h)}</small><span>Приз ${rub(h.prize)}${cupOn() ? `, +${sh(cupHkU(h.d))} ${usr(cupHkU(h.d))}` : prodGain(h.inc) > .05 ? ` и +${rub(prodGain(h.inc))}/сек` : ''}</span></div><i><u data-hp></u></i></div><p class="note">Кенты сдадут сами.${$('#swarm').hidden || S.sw > 0 || S.swcd > 0 || S.ban > 0 ? '' : ' Мало времени? Жми SWARM IT'}</p>`;
    const n = ST[S.stage].prod; return a + VIEW.fsi() + `<h3>Прод<small data-pr></small></h3><div class="prod">${S.prod.map(p => `<div>${pic('fig:' + p.ic, 30, 28)}<b>${esc(p.n)}</b><em>+${rub(p.inc * prodMul())}/сек</em></div>`).join('')}${Array.from({ length: Math.max(0, n - S.prod.length) }, () => '<div class="no"><b>Пусто. Сдай хакатон</b></div>').slice(0, 2).join('')}</div>${S.prod.length >= n ? '<p class="note">Мест нет. Новый проект вытеснит самый слабый</p>' : ''}`;
  },
  // Грант: строка в хаках, без отдельной вкладки
  fsi() {
    if (S.stage < FSI_ST - 1 || (S.stage > 4 && !S.fsi)) return ''; const g = S.fsi, n = S.team.length, H = t => `<h3>Грант ФСИ<small>${t}</small></h3>`; if (S.fsiN) return H('получен') + `<p class="note">Дали ${rub(FSI_PAY * S.fsiN)}. Второй раз не дают, просят чеки за первый</p>`;
    if (S.stage < FSI_ST) return H('1 000 000 ₽ на человека') + `<div class="fsi off"><div class="top">${pic('fig:fsi', 46, 42)}<div><b>Студенческий стартап</b><small>Фонд содействия инновациям</small></div></div>${lockd(ST[FSI_ST].n)}</div>`;
    const need = fsiNeed(), way = `<div class="stp">${FSI.map((f, i) => `<span class="${!g || i > g.st ? '' : i < g.st ? 'ok' : 'on'}">${f.n}</span>`).join('')}</div>`; let b = '', t = 'Долго и по ГОСТу. Зато платят';
    if (!g) b = `<button class="btn y" data-a="fsi">Подать заявку</button>`; else if (need === 'who') { t = g.st ? 'Договор есть. Нужен отчёт' : 'Нужен тот, кто умеет писать «инновационный»'; b = `<button class="btn y" data-a="fsi">${g.st ? 'Кто пишет отчёт?' : 'Кто пишет заявку?'}</button>`; }
    else if (need === 'ask') { const q = FSIQ[g.ask % FSIQ.length], sw = g.ask % 2; t = `Эксперт: «${q[0]}»`; b = `<div class="two">${(sw ? [2, 1] : [1, 2]).map(i => `<button class="btn" data-a="fsia:${i}">${q[i]}</button>`).join('')}</div>`; } else { t = g.back ? 'На доработке. Формулировки не те' : g.who ? `${KENT[g.who].n}: ${FSIT[g.st].toLowerCase()}` : FSIT[g.st]; b = '<i class="ln"><u data-fp></u></i>'; }
    return H(n > 1 ? `вас ${n}, это ${rub(FSI_PAY * n)}` : '1 000 000 ₽ на человека') + `<div class="fsi${need ? ' hit' : ''}"><div class="top">${pic('fig:fsi', 46, 42)}<div><b>Миллион на человека</b><small>${t}</small></div><em data-ft></em></div>${way}${b}</div>`;
  },
  yc() {
    if (S.stage > 4) return cupPanel(); const open = S.stage >= YC_OPEN, ok = open && S.prod.length, q = quote('kick');
    return `<div class="yc"><div><h2>Y Combinator</h2><p>${open ? 'Возьмут, и вы сваливаете. Подавайся хоть сто раз' : 'Из ' + ['общаги', 'однушки', 'хакерхауса'][S.stage] + ' письма не доходят. Сними офис'}</p></div><b>${pct(ycChance())}</b>${open ? `<button class="btn big${ok && S.yc.cd <= 0 ? ' y mid' : ''}" data-a="apply" ${ok && S.yc.cd <= 0 ? '' : 'disabled'}><span>${ok ? S.yc.cd > 0 ? 'Почта закрыта' : 'ПОДАТЬСЯ' : 'Сначала сдай хакатон'}</span><b data-cd="yc"></b></button>` : ''}${S.yc.last ? `<small>Отказ №${S.yc.n}: «${esc(S.yc.last)}»</small>` : ''}</div>${canIntro()}<h3>Кроссы<small>${S.kicks} из 6. Партнёры смотрят на обувь</small></h3><div class="grid">${q ? card('kick:' + S.kicks, KICKS[S.kicks].b + ' ' + KICKS[S.kicks].n, 'Фичи дороже +5%. В Сити +' + (YC_ST[4] * YC_KICK).toLocaleString('ru-RU') + '% к шансу', q.lock ? lockd(ST[KICK_ST].n) : pr('kick', q.c), q.lock ? '' : inc('kick')) : ''}${S.kicks < 5 ? KICKS.slice(S.kicks + 1, S.kicks + 2).map((k, i) => card('kick:' + (S.kicks + 1 + i), k.b + ' ' + k.n, 'Следующая пара', lockd(rub(KICKC[S.kicks + 1])), '', 'lk')).join('') : ''}</div>${S.kicks ? `<div class="own">${KICKS.slice(0, S.kicks).map((k, i) => pic('kick:' + i, 40, 34)).join('')}</div>` : ''}`;
  },
  fun() { return `<h2>Движ<small>сыграл хорошо, весь доход ×2</small></h2><div class="mgs">${[['club', 'Клуб', 'Китай-город. Жми в бит'], ['run', 'Забег', 'Беги на сдачу, лови банки']].map(([k, n, t]) => `<div class="mg">${pic(k, 340, 84)}<div><b>${n}</b><small>${t}</small></div><em>${S.rec[k] || 0}<small>рекорд</small></em>${funReady(k) ? `<button class="pr ok go" data-a="play:${k}"><b>Погнали</b></button>` : `<div class="pr lock"><span>отдых</span><b data-cd="${k}"></b></div>`}</div>`).join('')}</div>${S.boost > 0 ? '<p class="note">Доход ×2 уже идёт</p>' : ''}${GM.last ? '<button class="btn" data-a="share">Картинка для чата</button>' : ''}`; }
};
// Отделы: сидят своим рядом, у каждого один понятный плюс
const depts = () => { if (!depMax()) return ''; const q = quote('dept'), n = S.dept, f = i => `<i class="trio">${[0, 1, 2].map(j => pic('kent:st' + (i * 3 + j), 30, 34)).join('')}</i>`, row = (i, b) => `<div class="kr dp">${f(i)}<div><b>${DEPT[i].n}</b><small>${DEPT[i].e}</small></div>${b}</div>`;
  return `<h3>Отделы<small>в конторе ${S.team.length + n * 3} ${plur(S.team.length + n * 3, 'человек', 'человека', 'человек')}</small></h3><div class="rows">${q ? row(n, `<div class="two">${pr('dept', q.c, 'Нанять', inc('dept'))}</div>`) : ''}${DEPT.slice(0, n).map((d, i) => row(i, '')).join('')}${!q && n < DEPT.length ? row(n, `<div class="two">${lockd('Сити')}</div>`) : ''}</div>`; };
const card = (p, n, t, b, g = '', cls = '') => `<div class="it ${cls}">${pic(p, 58, 54)}<div><b>${n}</b>${g ? `<em>${g}</em>` : ''}<small>${t}</small></div>${b}</div>`;
// Интро к партнёрам: деньги превращаются в шанс
const canIntro = () => { const q = quote('intro'); return S.stage === 4 ? `<div class="grid one">${card('kent:vc', 'Тёплое интро', ['Влад знает партнёра', 'Партнёр знает Влада', 'Влад и есть партнёр', 'Мама Влада замолвит'][S.intro % 4], q ? pr('intro', q.c) : lockd('Тебя уже все знают'), '+5% к шансу')}</div>` : ''; };
const mood = () => { const d = document.documentElement; if (d.dataset.st === String(S.stage)) return; d.dataset.st = S.stage; const m = $('meta[name=theme-color]'); if (m) m.content = getComputedStyle(d).getPropertyValue('--ink').trim(); };
const wipe = () => { const o = $('#wipe'); if (o) o.remove(); const e = document.createElement('div'); e.id = 'wipe'; e.innerHTML = `<i></i><b>${ROOMS[S.stage].name}</b><small>${['', 'Своя кухня. Общая с тараканами', 'Все кенты в одной хате', 'Кулер, пропуска, взрослая жизнь', 'Лифт едет дольше, чем грузится прод', 'Свалили'][S.stage]}</small>`; $('i', e).append(homeIcon(S.stage, 9)); document.body.append(e); setTimeout(() => e.remove(), 2000); };
function draw() {
  mood();
  if (GM.down) { GM.dirty = 1; return; } GM.dirty = 0; const m = $('#main'), y = m.scrollTop, same = GM.drawn === GM.tab; m.innerHTML = VIEW[GM.tab](); pics(m); m.scrollTop = same ? y : 0; GM.drawn = GM.tab; if (!same) GM.aimK = ''; tip(); pads(); live();
  if (GM.hl) { const e = $('#kr_' + GM.hl); if (e && GM.tab === 'team') { e.scrollIntoView({ block: 'center' }); GM.aimK = S.q + GM.tab; } GM.hl = ''; }
  if (GM.sh) { GM.sh = 0; const s = (QUEST[S.q] || {}).s, b = s ? $(s + '.ok') || $(s) : $('#main .pr.ok') || $('#main .of'); if (b) { b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); b.scrollIntoView({ block: 'nearest' }); } }
}
// Прямо в комнате: место под следующего кента и две ближайшие вещи
function pads() {
  const L = [], q = quote('seat'), P = (key, a, n, c) => L.push({ key, a, ok: S.money >= c, html: `<span>${n}</span><b>${sh(c)}\u00a0₽</b>`, c }); if (q) P('seat', 'seat', 'Кент', q.c);
  if (S.team.length > 1) { const M = Object.keys(ITEM).filter(id => !has(id) && !quote('item', id).lock).sort((a, b) => ITEM[a].c - ITEM[b].c), ok = M.filter(id => S.money >= ITEM[id].c).slice(0, 2); (ok.length ? ok : M.slice(0, 1)).forEach(id => P(id, 'item:' + id, ITEM[id].s, ITEM[id].c)); } W.setPads(L); W.pads.forEach(p => { p.e.dataset.c = p.c; p.e.dataset.a = p.a; });
}

// ---------- подсказки: что делать дальше ----------
const QUEST = [
  { k: 'seat', t: 'Посади кента: жми на жёлтое место в комнате', s: '#main [data-a=seat]', go: 'build', ok: () => S.team.length > 1, r: 40 },
  { k: 'rank', t: 'Прокачай кого-нибудь до джуна: фичи вдвое дороже', s: '#main [data-a^="rank:"]', go: 'team', ok: () => S.team.some(id => K(id).lv > 0), r: 80 },
  { t: 'Возьми хакатон: приз сразу, проект потом капает', s: '#main .of', go: 'hack', ok: () => S.hacks > 0, r: 0 },
  { t: 'Кенты пилят. Успей до дедлайна сверху', go: 'hack', s: '#main .of', ok: () => S.wins > 0, r: 100 },
  { k: 'item:fridge', t: 'Купи холодильник: все закодят быстрее', s: '#main [data-a="item:fridge"]', go: 'build', ok: () => has('fridge'), r: 150 },
  { k: 'desk', t: 'Дай кому-нибудь стол получше', s: '#main [data-a^="desk:"]', go: 'team', ok: () => S.team.some(id => K(id).desk > 0), r: 250 },
  { t: 'Жми SWARM IT: крабы ускорят всё', s: '#swarm', go: 'hack', ok: () => S.swn > 0 || S.sw > 0, r: 300 },
  { k: 'seat', t: 'Третий стол пустует. Посади ещё кента', s: '#main [data-a=seat]', go: 'build', ok: () => S.team.length > 2 || S.stage > 0, r: 500 },
  { k: 'move', t: 'Копи на однушку: там фичи дороже и столов больше', s: '#goal', go: 'build', ok: () => S.stage > 0, r: 0 },
  { t: 'Сдай ещё хакатон: проект капает, пока ты спишь', s: '#main .of', go: 'hack', ok: () => S.wins > S.qb, r: 2000 },
  { k: 'crab', t: 'Купи второго Клода', s: '#main [data-a=crab]', go: 'build', ok: () => S.crabs > 1, r: 2000 },
  { k: 'rank', t: 'Доведи кого-нибудь до синьора', s: '#main [data-a^="rank:"]', go: 'team', ok: () => S.team.some(id => K(id).lv > 2), r: 8000 },
  { k: 'move', t: 'Дальше хакерхаус. Там пять столов', s: '#goal', go: 'team', ok: () => S.stage > 1, r: 0 },
  { t: 'Подай на грант ФСИ: миллион на человека, но долго', s: '#main .fsi .btn', go: 'hack', ok: () => !!S.fsi || S.fsiN > 0 || S.stage > 3, r: 15000 },
  { k: 'kick', t: 'Купи кроссы. Без них в YC не смотрят', s: '#main [data-a=kick]', go: 'yc', ok: () => S.kicks > 0, r: 20000 },
  { k: 'move', t: 'Сними офис, и откроется Y Combinator', s: '#goal', go: 'team', ok: () => S.stage > 2, r: 0 },
  { t: 'Подайся в YC. Откажут красиво', s: '#main [data-a=apply]', go: 'yc', ok: () => S.yc.n > 0, r: 100000 },
  { k: 'move', t: 'Копи на Москва-Сити: оттуда берут чаще', s: '#goal', go: 'team', ok: () => S.stage > 3, r: 0 },
  { t: 'Подавайся, пока не возьмут', s: '#main [data-a=apply]', go: 'yc', ok: () => S.stage > 4, r: 0 }
];
function tip() { const q = QUEST[S.q], e = $('#tip'); if (GM.won) { e.hidden = false; e.innerHTML = e._h = `<button class="done"><b>Готово!</b><em>+${rub(GM.won)}</em></button>`; return; } if (S.stage > 4) return; e.hidden = !q; e.classList.remove('cut'); if (q) { const h = `<button data-a="quest"><b>${q.t}<small data-gap></small></b>${q.r ? `<em>+${rub(q.r)}</em>` : ''}</button>`; if (e._h !== h) e.innerHTML = e._h = h; } }
// Сколько стоит то, о чём просит задание. null: цены нет или ещё закрыто
function qCost(q) { const [k, id] = (q.k || '').split(':'); if (!k) return null; const L = (k === 'rank' || k === 'desk' ? S.team.map(t => quote(k, t)) : [quote(k, id)]).filter(x => x && !x.lock).map(x => x.c); return L.length ? Math.min(...L) : null; }
const gap = () => { const q = QUEST[S.q], c = q && q.k && q.k !== 'move' ? qCost(q) : null; return c > S.money ? c - S.money : 0; };
// ---------- палец: показывает, куда жать ----------
const HAND = ['...KKK.......', '..KWWWK......', '..KWWWK......', '..KWWWK......', '..KWWWKKK....', '..KWWWKWWKKK.', '..KWWWKWWKWWK', 'KKKWWWWWWWWWK', 'KWWKWWWWWWWWK', 'KWWWWWWWWWWWK', '.KWWWWWWWWWWK', '..KWWWWWWWWK.', '...KWWWWWWWK.', '...KRRRRRRRK.', '...KRRRRRRRK.', '...KKKKKKKKK.'];
const hand = document.createElement('div'); hand.id = 'hand'; hand.hidden = true; { const B = new Buf(13, 16); B.map(HAND, { K: INK, W: '#fff6e6', R: '#e5262d' }); const c = B.canvas(); c.className = 'px'; c.style.width = '39px'; hand.append(c); document.body.append(hand); }
document.addEventListener('pointerdown', () => { GM.tapT = GM.t; hand.hidden = true; GM.hx = .6; }, true);
const inMain = e => { const P = $('#main').getBoundingClientRect(), r = e.getBoundingClientRect(), y = r.top + r.height / 2; return y > P.top && y < P.bottom; };
// Листает сам: палец не мешает и список не дёргает
for (const k of ['wheel', 'touchmove']) $('#main').addEventListener(k, () => { GM.tapT = GM.t; GM.aimK = S.q + GM.tab; }, { passive: true });
function aim() {
  if (GM.pause || W.edit || GM.won || !$('#mini').hidden || !$('#ded').hidden) return null; if (S.stage > 4) return cupAim(); const q = QUEST[S.q], idle = GM.t - (GM.tapT || 0), at = (tab, s) => GM.tab === tab ? $$(s + '.ok').find(inMain) || $(s + '.ok') || $(s) : $('#nav_' + tab), pad = k => { const p = W.pads.find(p => p.key === k && p.ok && !p.e.hidden); return p && p.e; };
  if (q && idle > (S.q < 9 ? .9 : 6)) { const c = qCost(q); let e = null; if (q.k === 'move') e = canB('move') && $('#goal'); else if (q.k) e = c !== null && S.money >= c && (pad(q.k.split(':')[1] || q.k) || at(q.go, q.s)); else if (q.s === '#swarm') e = !$('#swarm').hidden && $('#swarm').classList.contains('ok') && $('#swarm'); else if (q.s === '#main .of') e = !S.hack && at('hack', q.s); else if (/apply/.test(q.s)) e = S.yc.cd <= 0 && S.prod.length && S.stage >= YC_OPEN && at('yc', q.s); else if (/fsi/.test(q.s)) e = fsiOpen() && at('hack', q.s); if (e) return e; }
  // Завис и есть на что потратить: подсказываем
  if (idle < 12 + S.stage * 4) return null; if (canB('move')) return $('#goal'); const p = W.pads.find(p => p.ok && !p.e.hidden); if (p) return p.e; const b = $$('#main .pr.ok').find(inMain) || $('#main .pr.ok'); if (b && GM.tab !== 'fun') return b; const t = ['team', 'build', 'yc', 'hack'].find(k => k !== GM.tab && anyCan[k]()); return t ? $('#nav_' + t) : null;
}
function point() {
  let e = aim(); const o = GM.aimed, K = S.q + GM.tab;
  // Цель за краем списка: докручиваем один раз на вкладку и задание, потом зовём на жёлтую подсказку, она докрутит сама
  if (e && e.closest('#main')) { const P = $('#main').getBoundingClientRect(), r = e.getBoundingClientRect(); if ((r.top < P.top || r.bottom > P.bottom) && GM.aimK !== K) e.scrollIntoView({ block: 'center' }); GM.aimK = K; if (!inMain(e)) { const t = $('#tip'); e = (QUEST[S.q] || S.stage > 4) && t.offsetHeight ? t : null; } }
  if (o && o !== e) o.classList.remove('aim'); if (!e || !e.isConnected) { GM.aimed = null; hand.hidden = true; return; }
  const r = e.getBoundingClientRect(), x = Math.min(innerWidth - 42, r.left + r.width * (r.width > 200 ? .8 : .56)), y = Math.min(innerHeight - 40, r.top + r.height * .52); GM.aimed = e; e.classList.add('aim'); hand.style.left = Math.round(x) + 'px'; hand.style.top = Math.round(y) + 'px'; hand.hidden = false;
}
A.quest = () => { const q = QUEST[S.q]; if (q) { GM.sh = 1; A.tab(q.go); } };
function quests() { let q = QUEST[S.q], n = 0; while (q && q.ok()) { if (q.r) { gain(q.r); n += q.r; } S.q++; S.qb = S.wins; q = QUEST[S.q]; } if (n) { GM.won = n; sfx.coin(); clearTimeout(GM.wt); GM.wt = setTimeout(() => { GM.won = 0; tip(); }, 1500); } if (GM.lq !== S.q) { GM.lq = S.q; tip(); } }

// ---------- покупки ----------
const nope = b => { sfx.bad(); if (b) { b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); } };
const boom = (key, text, c) => { const p = W.pos(key); if (!p) return; W.burst(p[0], p[1] + 8, ['#ffd23f', '#fff6e6', '#ff7a1f'], 14, 40); if (text) W.float(text, p[0], p[1] - 8, c); };
function cands() { const pool = Object.keys(KENT).filter(k => !S.team.includes(k)); S.cand = S.cand.filter(k => pool.includes(k)); while (S.cand.length < Math.min(3, pool.length)) S.cand.push(pick(pool.filter(k => !S.cand.includes(k)))); }
A.seat = (x, y, b) => { const q = quote('seat'); if (!q) return; if (!canB('seat')) return nope(b); cands(); sfx.pop(); const r = RANK[kentNew().lv];
  modal(`<h2>Кого сажаем?<small>стол ${rub(q.c)}</small></h2><div class="cands">${S.cand.map(k => `<button class="pickme" data-a="hire:${k}">${pic('kent:' + k, 66, 72)}<b>${KENT[k].n}</b><span class="rk r${kentNew().lv}">${r}</span><em>${inc('seat', k)}</em><small>${KENT[k].t}</small></button>`).join('')}</div><button class="btn" data-a="close">Потом</button>`); };
A.hire = id => { closeModal(); if (!KENT[id] || S.team.includes(id) || !buy('seat', id)) return; S.cand = S.cand.filter(k => k !== id); sfx.buy(); W.build(); boom('desk_' + id); later(3.2, () => W.say(id, pick(['Где мой стул', 'Я на минуту', 'Чё кодим?', 'Тут пахнет победой']), 2.4, KENT[id].n)); after(); };
A.rank = (id, y, b) => { if (!buy('rank', id)) return nope(b); sfx.feat(); boom(id, RANK[K(id).lv] + '!', '#7fffa0'); after(); };
A.desk = (id, y, b) => { if (!buy('desk', id)) return nope(b); sfx.buy(); W.build(); boom('desk_' + id, DESKN[K(id).desk]); after(); };
A.item = (id, y, b) => { if (!buy('item', id)) return nope(b); sfx.buy(); W.build(); boom(id, ITEM[id].e); W.shake = .5; after(); };
A.dept = (x, y, b) => { if (!buy('dept')) return nope(b); sfx.buy(); W.build(); const i = S.dept - 1; toast(`<div><b>${DEPT[i].n} вышел на работу</b><small>${DEPT[i].e}. Ещё трое в дверях</small></div>`, 3.5); later(4.5, () => talk(W.actor('st' + i * 3), freshLine(STAFFT[i]))); after(); };
A.crab = (x, y, b) => { if (!buy('crab')) return nope(b); sfx.buy(); W.build(); boom('crab' + (S.crabs - 1), 'КЛОД'); later(1, () => W.say('crab' + (S.crabs - 1), pick(CRABT), 2.4)); after(); };
A.kick = (x, y, b) => { if (!buy('kick')) return nope(b); sfx.buy(); W.build(); boom('sneak', KICKS[S.kicks - 1].n); after(); };
A.intro = (x, y, b) => { if (!buy('intro')) return nope(b); sfx.buy(); W.say('hero', pick(['Влад, привет ещё раз', 'Алло, Влад?', 'Влад, ты где']), 2.4); after(); };
A.goal = () => { if (S.stage > 4) { const k = cupKey(); return k === 'new' ? A.cupin() : k === 'go' ? (GM.tab !== 'yc' ? A.tab('yc') : A.cupgo()) : k === 'pitch' ? A.cuppitch() : k === 'dorm' && canB('dorm') ? A.dorm() : A.tab('yc'); } if (S.stage > 3) return A.tab('yc'); if (!canB('move')) { nope($('#goal')); return A.tab('build'); } const n = S.stage + 1;
  modal(`<h2>${ST[S.stage].to}</h2><div class="mv">${pic('home:' + S.stage, 72, 60)}<b>→</b>${pic('home:' + n, 72, 60)}</div><ul class="plus"><li>Каждая фича дороже в ${(ST[n].mul / ST[S.stage].mul).toFixed(1).replace('.', ',')} раза</li><li>Столов ${ST[n].desks} вместо ${ST[S.stage].desks}</li><li>В проде ${ST[n].prod} ${plur(ST[n].prod, 'проект', 'проекта', 'проектов')} вместо ${ST[S.stage].prod}</li>${ST[n].dep ? `<li>${n === 3 ? 'Сразу приходят джуны и продажники, 6 человек' : 'Приходит ещё один отдел'}</li>` : ''}</ul><p>Кентов и хлам берём с собой.</p><button class="btn y big mid" data-a="move">Переехать, ${rub(ST[S.stage].move)}</button><button class="btn" data-a="close">Пока тут</button>`); };
A.move = () => { closeModal(); if (!buy('move')) return; guestOut(1); W.build(); W.resize(); mood(); wipe(); W.confetti(); sfx.win(); W.party = 3; GM.tab = 'build'; GM.tMove = GM.t; later(6, () => topPush(1)); if (S.dept) toast(`<div><b>Теперь вас ${S.team.length + S.dept * 3}</b><small>${S.stage === 3 ? 'Джуны и продажники уже сидят. Не всех знаешь' : 'Пришёл ' + DEPT[S.dept - 1].n.toLowerCase()}</small></div>`, 5); after(); };
// Прибавка дохода всплывает рядом со счётчиком
$('#bump').addEventListener('animationend', e => { e.target.classList.remove('go', 'ov'); e.target.textContent = ''; });
function bump() { const r = calm(rate), d = r - (GM.rr === undefined ? r : GM.rr); GM.rr = r; if (d < .1) return; const e = $('#bump'); e.textContent = '+' + sh(d) + '\u00a0₽/с'; e.classList.remove('go', 'ov'); const c = $('#cash'); if (e.scrollWidth > $('#topb').offsetLeft - c.offsetLeft - c.offsetWidth - 8) e.classList.add('ov'); void e.offsetWidth; e.classList.add('go'); W.hush = W.t + 1.1; }
const after = () => { quests(); draw(); bump(); save(); };
A.edit = () => { if (W.grab) W.drop(); W.edit = !W.edit; W.says.forEach(s => { s.t = 0; }); $('#app').classList.toggle('edit', W.edit); sfx.tap(); GM.tab = 'build'; draw(); };

// ---------- хакатоны ----------
const fr = (L, k) => { const u = S.used[k] || (S.used[k] = []); let F = L.filter(x => !u.includes(x)); if (!F.length) { u.length = 0; F = L; } const x = pick(F); u.push(x); return x; };
const icOf = n => (IDEA.find(i => i[0] === n) || [0, 'ai'])[1];
function offers() { if (S.offers.length) return; const n = S.hacks ? 3 : 1; S.offers = Array.from({ length: n }, (_, d) => { const n = fr(IDEA.map(i => i[0]), 'i'); return { d, n, ic: icOf(n), h: DIFF[d].mnm ? 'Make no mistakes' : fr(HACK[Math.min(4, S.stage)], 'h' + S.stage) }; }); }
A.take = i => { if (!takeHack(+i)) return; sfx.bell(); GM.tw = 0; toast('<b>Дедлайн пошёл</b>', 1.8); after(); W.say('hero', pick(['Краб, работаем', 'Make no mistakes', 'Кто читал условие?']), 2.4); };
on.win = (h, p, out) => { GM.tWin = GM.t; const t = fr(TWEET, 't'); GM.last = { t: h.n, pot: h.prize, tw: t }; const k = Math.floor(rnd(0, TWWHO.length)), a = TWA[k]; toast(`${pic(a === 'fig' ? 'fig:dove' : 'kent:' + a, 40, 40)}<div><b>Сдали! +${rub(h.prize)}</b><u>${h.u ? `+${users(h.u)}` : out === p ? 'В прод не влез' : `Прод: +${rub((p.inc - (out ? out.inc : 0)) * prodMul())}/сек`}</u><small>${TWWHO[k][1]}: ${esc(t)}</small></div>`, 6, 'win'); W.confetti(); W.party = 1.6; sfx.win(); offers(); after(); };
on.ded = h => { draw(); GM.pause = 1; sfx.ded(); const n = h.need - h.done; Ded.show(`${esc(h.n)}: дедлайн прошёл.`, `Не хватило ${n} ${plur(n, 'фичи', 'фич', 'фич')}. Деньги целы.`, () => { GM.pause = 0; GM.tab = 'hack'; offers(); draw(); }, 'К хакатонам'); };
// ---------- грант ФСИ ----------
A.fsi = () => { if (!S.fsi && !fsiStart()) return; if (fsiNeed() !== 'who') return draw(); sfx.pop(); const g = S.fsi; modal(`<h2>${g.st ? 'Кто пишет отчёт?' : 'Кто пишет заявку?'}</h2><p>Пока пишет, не кодит.</p><div class="who">${S.team.map(id => `<button class="btn" data-a="fsiw:${id}">${pic('kent:' + id, 40, 42)}<span><b>${KENT[id].n}</b><small>${mmss(FSI[g.st].T / (KENT[id].pen || 1))}${KENT[id].pen ? ', пишет вдвое быстрее' : ''}</small></span><em>−${rub(calm(() => kRate(id)))}/сек</em></button>`).join('')}</div><button class="btn" data-a="close">Потом</button>`); draw(); };
A.fsiw = id => { closeModal(); if (!fsiWho(id)) return; sfx.buy(); W.say(id, pick(['Пишу «инновационный»', 'Актуальность. Новизна', 'Где взять ОКВЭД?']), 2.6, id === 'hero' ? '' : KENT[id].n); after(); };
A.fsia = i => { if (fsiNeed() !== 'ask') return; const ok = +i === 1; fsiAnswer(ok); ok ? sfx.coin() : sfx.bad(); toast(ok ? '<b>Эксперт кивнул</b>' : '<div><b>На доработку</b><small>Слишком честно</small></div>', 3, ok ? '' : 'bad'); after(); };
on.fsi = (k, m, n) => {
  if (k === 'pay') { sfx.win(); W.confetti(); W.party = 2; GM.last = { t: 'Грант ФСИ', pot: m, tw: 'Миллион на человека. Отчитываемся до пенсии' }; toast(`${pic('fig:fsi', 40, 40)}<div><b>ФСИ: +${rub(m)}</b><small>По миллиону на человека. Чеки не теряй</small></div>`, 7, 'win'); }
  else if (k === 'ask') { sfx.bell(); toast('<div><b>ФСИ: вопрос от эксперта</b><small>Ответ ждут во вкладке «Хаки»</small></div>', 4.5); }
  else if (FSI[k].w) { sfx.bell(); toast('<div><b>ФСИ: договор подписан</b><small>Теперь отчёт. Нужен писатель</small></div>', 4.5); } else sfx.pop();
  after();
};
// ---------- Swarm ----------
A.swarm = () => { if (S.ban > 0) { if (S.told) return nope($('#swarm')); S.told = 1; S.ban *= .5; W.say('hero', OWNER[0], 3); sfx.pop(); toast('<b>Поддержка поверила.</b> Бан вдвое короче', 2.6); return; } if (!swarm()) return nope($('#swarm')); W.extra = 9; W.build(); W.say('hero', 'SWARM IT!', 2.2); sfx.alarm(); shout(); W.shake = .8; quests(); live(); };
on.swEnd = () => { W.extra = 0; W.build(); sfx.swoosh(); draw(); };
on.banned = () => { W.extra = 0; S.told = 0; W.build(); W.actors.forEach(a => { if (a.crab) { a.off = 1; a.path = null; a.st = 'idle'; W.untag(a); } }); sfx.cage(); W.shake = 1; GM.toasts = []; GM.tc = null; toast(`<div><b>Клода забанили. ${pick(BANWHY)}</b><small>Пока кодите руками, медленнее</small></div>`, 4.5, 'bad'); draw(); };
on.unban = () => { W.actors.forEach(a => { a.off = 0; }); W.say('crab0', 'Я всё понял. Нет', 2.4); sfx.bell(); draw(); };
// ---------- кенты живут ----------
const AN = { bed: 'sleep', fridge: 'fridge', hookah: 'hookah', bar: 'bar', dj: 'dj', pong: 'pong', arcade: 'arcade' };
on.rest = (id, f) => { const a = W.actor(id); if (!a || a.act) return; W.send(id, AN[f], { dur: 6.5 }); };
on.back = id => { const a = W.actor(id); if (a && a.act) W.release(id); };
on.feat = (id, m, n, lucky) => { const a = W.actor(id); if (!a) return; a.sum = (a.sum || 0) + m; if (lucky && GM.t - (GM.l12 || 0) > 1.5) { GM.l12 = GM.t; W.floatAt(id, '×12!', '#7fffa0'); sfx.coin(); } if (GM.t - (GM.lf || 0) > .55 && GM.t - (a.lf || 0) > 1.6) { a.lf = GM.lf = GM.t; W.floatAt(id, '+' + sh(a.sum), '#ffd23f'); a.sum = 0; if (Math.random() < .25) sfx.key(); } };
const RC = ['#fff0d8', '#7fffa0', '#7fd0ff', '#c89aff', '#ffd23f', '#ff7a5a'];
W.over = x => { if (W.edit) return; for (const a of W.actors) if (!a.crab && !a.guest && a.st === 'sit') { const k = K(a.id); if (!k || k.rest) continue; const p = P2(a.x, a.y), X = p[0] - 8, Y = p[1] - 32; if (paper(a.id)) { const g = S.fsi; x.fillStyle = INK; x.fillRect(X, Y, 17, 5); x.fillStyle = '#4a2a38'; x.fillRect(X + 1, Y + 1, 15, 3); x.fillStyle = '#fff'; x.fillRect(X + 1, Y + 1, Math.round(Math.min(1, g.t / g.T) * 15), 3); const y = Y - 13 - (Math.floor(W.t * 3) % 2); x.fillStyle = INK; x.fillRect(X + 3, y, 11, 12); x.fillStyle = '#fff'; x.fillRect(X + 4, y + 1, 9, 10); x.fillStyle = '#8a8fa0'; for (let i = 0; i < 4; i++) x.fillRect(X + 6, y + 3 + i * 2, i === 3 ? 3 : 5, 1); continue; } const fast = kSpeed(a.id) * speed() > 2.5; x.fillStyle = INK; x.fillRect(X, Y, 17, 5); x.fillStyle = k.buf > 0 ? '#ff7a1f' : '#4a2a38'; x.fillRect(X + 1, Y + 1, 15, 3); x.fillStyle = RC[k.lv]; x.fillRect(X + 1, Y + 1, fast ? 15 - Math.floor(W.t * 20) % 3 : Math.round(k.p * 15), 3); } };

// ---------- гости ----------
function guestIn(who) { const L = GUEST.filter(g => g.st <= S.stage && !(g.max < S.stage) && g.id !== S.lastG), g = who || pick(L); if (!g || W.actors.some(a => a.guest)) return; S.lastG = g.id; const c = W.doorCell(), a = { id: g.id, guest: g, bob: 0, wob: 0, x: c[0], y: c[1], st: 'stand', role: 'guest' }; W.actors.push(a); const d = W.item('door'); if (d) d.wob = 1; sfx.door(); GM.g = { a, t: 28 }; W.route(a, c[0] + 14, c[1] + 2, () => { a.st = 'stand'; W.tag(a, { html: `${g.n} !`, cls: 'gst', tap: guestAsk, label: g.n }); sfx.bell(); }); }
function guestOut(now) { const g = GM.g; if (!g) return; GM.g = null; W.untag(g.a); const bye = () => { W.actors = W.actors.filter(a => a !== g.a); sfx.door(); }; if (now) { W.actors = W.actors.filter(a => a !== g.a); return; } const c = W.doorCell(); W.route(g.a, c[0], c[1], bye); }
const amt = m => { if (!m) return 0; const v = nice(Math.max(20, calm(rate) * Math.abs(m))); return m < 0 ? -Math.min(v, S.money) : v; };
function guestAsk() { const g = GM.g; if (!g) return; const G_ = g.a.guest; sfx.pop(); GM.ga = G_.a.map(o => [o[1], o[2]].map(r => r ? amt(r.m) : 0)); const f = (r, v) => [v ? (v > 0 ? '+' : '−') + rub(Math.abs(v)) : '', r.u && !(r.u < 0 && cupHas('law')) ? sgn(cupU(r.u)) + ' ' + usr(cupU(r.u)) : '', r.b ? `доход ×2 на ${r.b} сек` : ''].filter(Boolean).join(', ') || 'бесплатно', odds = (o, i) => o[2] ? `${Math.round(o[1].p * 100)}%: ${f(o[1], GM.ga[i][0])}, иначе ${f(o[2], GM.ga[i][1]).replace('бесплатно', 'ничего')}` : f(o[1], GM.ga[i][0]); modal(`<div class="gs">${pic('kent:' + G_.id, 84, 92)}<div><h2>${G_.n}</h2><p>${G_.q.replace('{n}', ['одного', 'одного', 'двоих', 'троих', 'четверых'][S.team.length] || 'толпу')}</p></div></div><div class="ans">${G_.a.map((o, i) => `<button class="btn pickme${i ? '' : ' y'}" data-a="guest:${i}">${o[0]}<small>${odds(o, i)}</small></button>`).join('')}</div>`); }
A.guest = i => { const g = GM.g; if (!g) return closeModal(); const o = g.a.guest.a[+i], r = o[2] && Math.random() > o[1].p ? o[2] : o[1], v = r.m ? GM.ga[+i][r === o[1] ? 0 : 1] : 0; if (v > 0) gain(v); else S.money = Math.max(0, S.money + v); if (r.b) S.boost = Math.max(S.boost, r.b); closeModal(); const law = r.u < 0 && cupHas('law'), u = r.u && cupOn() && !law ? cupU(r.u) : 0; if (u) cupAdd(u); const bad = u ? u < 0 : v < 0 && !r.b; bad ? sfx.bad() : sfx.coin(); toast(`<div><b>${u ? sgn(u) + ' ' + usr(u) : law && !(v > 0) ? 'Юрист отбил' : r.b ? 'Доход ×2 на ' + r.b + ' сек' : v ? (v > 0 ? '+' : '−') + rub(Math.abs(v)) : g.a.guest.n}</b><small>${r.t}</small></div>`, 5, bad ? 'bad' : ''); guestOut(); after(); };

// ---------- движ ----------
const cdOf = k => Math.max(0, (S.fun[k] || 0) - S.play), funReady = k => cdOf(k) <= 0;
A.play = k => { if (!funReady(k)) return; GM.pause = 1; Mini.play(k, (sc, txt) => { GM.pause = 0; const r = Math.round(sc * 100), n = r > (S.rec[k] || 0), b = sc >= .35 ? Math.round(30 + sc * 60) : 0; if (n) S.rec[k] = r; S.fun[k] = S.play + 150; if (b) S.boost = Math.max(S.boost, b); toast(`<div><b>${b ? `Доход ×2 на ${b} сек` : 'Без буста. Ноги ватные'}</b><small>${txt}${n ? ' Рекорд' : ''}</small></div>`, 5); after(); }); };

// ---------- Y Combinator ----------
A.apply = () => { if (S.stage < YC_OPEN || S.stage > 4 || S.yc.cd > 0 || !S.prod.length) return; const yes = Math.random() * 100 < ycChance(); S.yc.cd = YC_CD; if (yes) { S.int = 1; save(); return yesModal(); } S.yc.n++; const L = fr(REJ, 'r'); S.yc.last = L; GM.last = { t: `Отказ №${S.yc.n}`, pot: S.total, tw: 'Y Combinator: ' + L, win: 1 }; W.build(); sfx.scratch(); modal(`<div class="ltr"><small>Y Combinator, набор «${YC_BATCH}»</small><h3>ОТКАЗ №${S.yc.n}</h3><p>${L}</p></div><button class="btn y big mid" data-a="close">ЛАДНО</button><button class="btn" data-a="share">Скинуть в чат</button>`); quests(); };
const yesModal = () => { sfx.win(); W.confetti(); GM.ask = shuf(ASK).slice(0, 3); GM.ai = 0; modal(`<div class="ltr yes"><small>Y Combinator</small><h3>ДА.</h3><p>Собес через минуту. Краба можно взять с собой.</p></div><button class="btn y big mid" data-a="ask">НА СОБЕС</button>`); };
A.ask = () => { const q = GM.ask[GM.ai]; modal(`<small>Собес, вопрос ${GM.ai + 1} из 3</small><div class="gs">${pic('kent:' + q.id, 84, 92)}<div><h2>${q.q}</h2></div></div><div class="ans">${q.a.map((a, i) => `<button class="btn pickme${i ? '' : ' y'}" data-a="reply:${i}">${a[0]}</button>`).join('')}</div>`); };
A.reply = i => { const q = GM.ask[GM.ai++]; sfx.pop(); modal(`<div class="gs">${pic('kent:' + q.id, 84, 92)}<div><h2>${q.a[+i][1]}</h2></div></div><button class="btn y big mid" data-a="${GM.ai < 3 ? 'ask' : 'win'}">${GM.ai < 3 ? 'ДАЛЬШЕ' : 'НУ ЧТО ТАМ?'}</button>`); };
A.win = () => { closeModal(); S.int = 0; S.stage = 5; crew(); S.won++; later(6, () => topPush(1)); S.hack = null; guestOut(1); GM.tab = 'yc'; W.build(); W.resize(); mood(); wipe(); W.confetti(); W.party = 6; sfx.win(); later(3.2, () => { if (!S.ch && $('#modal').hidden && !W.edit) A.cupin(); }); after(); };
const winCard = () => { const o = S.yc.n; return { t: 'Свалили из рашки', pot: S.total, tw: `${o} ${plur(o, 'отказ', 'отказа', 'отказов')}, ${S.crabs} ${plur(S.crabs, 'краб', 'краба', 'крабов')} и одна общага`, win: 1 }; };
const runUp = () => S.stage > 4 ? S.ch && S.ch.dorm ? 2 : 1 : 0;   // за выкупленную общагу шаг дохода двойной
A.again = () => modal(`<h2>Назад в общагу?</h2><p>Вещи забрала вахтёрша. ${S.run + runUp() ? `Зато доход +${(S.run + runUp()) * 50}%.` : 'Всё с нуля.'}</p><button class="btn y big mid" data-a="reset">ПОГНАЛИ</button><button class="btn" data-a="close">Не, стой</button>`);
A.reset = () => { closeModal(); const up = runUp(), { rec, run, nick, face, key, pub, del, out, past, total, cheat } = S; guestOut(1); const n = fresh(); Object.assign(n, { nick, face, key, pub, del, out, cheat, past: past + total }); n.rec = rec; n.run = run + up; enter(n); intro(); };
// Подменить весь забег: новый или пришедший из облака
function enter(n) { W.says.forEach(s => s.e.remove()); W.says = []; GM.tWin = GM.tMove = undefined; W.actors.forEach(a => W.untag(a)); S = n; W.S = S; crew(); Object.assign(W, { actors: [], items: [], lastStage: -1, live: 0, extra: n.sw > 0 ? 9 : 0, edit: false }); $('#app').classList.remove('edit'); GM.tab = 'build'; GM.money = 0; GM.lq = S.q; GM.rr = undefined; GM.waits = []; GM.toasts = []; GM.tc = null; $('#toast').innerHTML = ''; GM.last = null; offers(); W.build(); W.resize(); if (S.ban > 0) W.actors.forEach(a => { if (a.crab) a.off = 1; }); after(); }

// ---------- картинка для чата ----------
A.share = (as) => {
  const L = as === 'win' ? winCard() : as === 'cup' && S.ch ? cupCard() : GM.last; if (!L) return; const w = 720, h = 990, c = document.createElement('canvas'), x = c.getContext('2d'), ed = W.pads; c.width = w; c.height = h; x.imageSmoothingEnabled = false; x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#b5121b'; x.fillRect(0, 0, w, h); W.pads = []; W.draw(); W.pads = ed; const s = W.low, R = ROOMS[S.stage], rw = Math.min(s.width, R.W + R.D + 20), rh = Math.min(s.height, Math.round(rw * 560 / w)), k = w / rw, sy = Math.max(0, Math.min(s.height - rh, Math.round(W.Y + (R.W + R.D) / 4 - rh * .62))); x.drawImage(s, Math.round((s.width - rw) / 2), sy, rw, rh, 0, 0, w, Math.round(rh * k));
  const txt = (t, X, Y, f, col, mw) => { x.font = f; x.fillStyle = col; const ls = []; let l = ''; for (const q of t.split(' ')) { const n = l ? l + ' ' + q : q; if (x.measureText(n).width > mw && l) { ls.push(l); l = q; } else l = n; } ls.push(l); const lh = parseInt(f.match(/(\d+)px/)[1]) * 1.05; ls.slice(0, 4).forEach((q, i) => x.fillText(q, X, Y + i * lh)); return Y + Math.min(4, ls.length) * lh; }; x.textBaseline = 'top'; x.fillStyle = '#1c1118'; x.fillRect(0, 560, w, 10);
  let y = txt(L.t, 32, 596, `400 ${L.t.length > 26 ? 50 : 62}px Tiny5`, '#fff0d8', w - 64); y = txt((L.win ? 'всего ' : '+') + rub(L.pot), 32, y + 6, "400 74px 'Jersey 15', Tiny5", '#ffd23f', w - 64); { const ps = S.team.map(id => portrait(id, { bust: 1 })).concat([portrait('claude', { up: 1 })]), sw = ps.reduce((a, p) => a + p.width + 3, -3), k = Math.max(1, Math.min(4, Math.floor((w - 64) / sw))); let X = 32; for (const p of ps) { x.drawImage(p, X, h - 62 - p.height * k, p.width * k, p.height * k); X += (p.width + 3) * k; } } txt('«' + L.tw + '»', 32, y + 6, `700 ${L.tw.length > 50 ? 30 : 38}px Onest`, '#ffd9c8', w - 64); x.fillStyle = '#1c1118'; x.fillRect(0, h - 62, w, 62); x.font = '400 34px Tiny5'; x.fillStyle = '#ffd23f'; x.fillText('LOW SKILL ISSUE TYCOON', 32, h - 48); x.fillStyle = '#ff7a1f'; const o = S.ch && S.ch.cup ? 'ЧЕМПИОН' : S.stage > 4 ? 'ВЗЯЛИ' : S.yc.n ? 'отказов: ' + S.yc.n : ''; x.fillText(o, w - 32 - x.measureText(o).width, h - 48);
  modal(`<img alt="${esc(L.t)}" src="${c.toDataURL('image/png')}"><p style="font-weight:700">Зажми картинку и кидай в чат</p><button class="btn y" data-a="close">Кинул</button>`);
};

// ---------- вступление, справка ----------
const WAY = ['Общага', 'Однушка', 'Хакерхаус', 'Офис', 'Сити', 'США'];
function intro() { modal(`<h2>Построй контору из общаги</h2><div class="way">${WAY.map((n, i) => `<div>${pic('home:' + i, 40, 34)}${n}</div>`).join('')}</div><ul class="how"><li>${pic('kent:vibe', 40, 42)}Кенты кодят сами, каждая фича это деньги</li><li>${pic('desk:2', 40, 42)}Трать на столы, кентов, прокачку и вещи: доход растёт</li><li>${pic('home:4', 40, 42)}Копи на переезд. Из Сити берут в Y Combinator, и вы свалили</li></ul><button class="btn y big mid" data-a="gas">ПОГНАЛИ</button><small>Фанатская игра. Не связана с Anthropic, ФСИ и Y Combinator</small>`, 'red'); }
A.gas = () => { S.seen.intro = 1; closeModal(); sfx.coin(); after(); gate(); };
A.help = () => modal(`<h2>Как играть</h2><ul class="how">${[['desk:1', 'Жёлтое в комнате можно купить. Нажал, и оно стоит'], ['kent:vibe', 'У кентов качай ранг и стол. Зелёным написано, сколько прибавит'], ['nav:hack', 'Хаки: приз сразу, а проект капает в проде всегда'], ['crab', 'Swarm ускоряет всё, но Клода могут забанить'], ['nav:yc', 'Цель: Y Combinator. Кроссы и отказы растят шанс. А потом чемпионат стартапов'], ['crown', 'Корона наверху: топ вайбкодеров. Там пишут, кого ты обогнал']].map(([p, t]) => `<li>${pic(p, 40, 40)}${t}</li>`).join('')}</ul><button class="btn y big mid" data-a="close">ПОНЯЛ</button><button class="btn" data-a="again">Начать заново</button>`);

// ---------- сообщения ----------
function toast(html, d = 3, cls = '') { GM.toasts = GM.toasts.filter(t => t.big); GM.toasts.push({ html, d, cls }); if (!GM.tc || GM.tc.cls !== 'win') nextToast(); }
function nextToast() { const e = $('#toast'), t = GM.tc = GM.toasts.shift(); if (!t) { e.innerHTML = ''; return; } e.innerHTML = `<div class="ts ${t.cls}">${t.html}</div>`; pics(e); }

// ---------- звук ----------
const drawSnd = () => { const B = new Buf(14, 13, 1, 1); B.map(['....Y..', '..YYY..', 'YYYYY..', 'YYYYY..', 'YYYYY..', '..YYY..', '....Y..'], { Y: '#ffd23f' }, 1, 2); if (SND.on) { B.rect(8, 4, 1, 3, '#ffd23f'); B.rect(10, 2, 1, 7, '#ffd23f'); } else { for (let i = 0; i < 4; i++) { B.set(8 + i, 4 + i, '#e5262d'); B.set(11 - i, 4 + i, '#e5262d'); } } const c = B.canvas(); c.className = 'px'; c.style.width = c.width * 2 + 'px'; $('#snd').replaceChildren(c); };
$('#snd').onclick = () => { SND.live = 1; SND.on = !SND.on; try { localStorage.setItem('lsi_snd', SND.on ? '1' : '0'); } catch (e) { } drawSnd(); if (SND.on) sfx.coin(); };

// ---------- болтовня: сами говорят раз в несколько секунд ----------
const nameOf = a => a.crab || a.id === 'hero' ? '' : a.staff ? a.nm : KENT[a.id].n, talk = (a, t, d = 3) => { if (a && !W.edit) W.say(a.id, t, d, nameOf(a)); };
// Без повторов, пока не скажут всё
const heard = new Set(), freshLine = L => { let F = L.filter(x => !heard.has(x)); if (!F.length) { L.forEach(x => heard.delete(x)); F = L; } const x = pick(F); heard.add(x); return x; };
const OFFT = ['Выпусти', 'Апелляция подана', 'Файл: как_сбежать.md'], own = a => freshLine(a.crab ? a.off ? OFFT : CRABT : a.staff ? STAFFT[a.d] : TALK[a.id]);
const mood_ = () => { const L = [], r = calm(rate); if (S.ban > 0) L.push('ban', 'ban'); if (S.sw > 0) L.push('swarm', 'swarm', 'swarm'); if (S.hack) L.push(S.hack.t < 14 ? 'hot' : 'hack'); if (GM.tWin !== undefined && GM.t - GM.tWin < 20) L.push('win', 'win'); if (GM.tMove !== undefined && GM.t - GM.tMove < 45) L.push('moved', 'moved'); if (S.fsi && S.fsi.who) L.push('fsi'); if (S.yc.n > 0 && S.stage < 5) L.push('yc'); if (S.stage > 4) { L.push('usa'); if (cupOn()) { const n = cupPlace(); L.push('cup', n > cupCut() ? 'cut' : n === 1 ? 'first' : 'cup'); } } if (W.phase === 'night') L.push('night'); if (S.money < r * 4) L.push('poor'); else if (S.stage < 4 && S.money > ST[S.stage].move * .7) L.push('rich'); return L; };
function chatter() {
  if (W.edit || W.says.length > 1) return; const H = W.actors.filter(a => !a.guest && !a.crab && a.st !== 'away'), C = W.actors.filter(a => a.crab && !a.tmp), M = mood_(), r = Math.random(); if (!H.length) return;
  if (r < .24 && H.length > 1) { const a = pick(H), b = H.filter(b => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0], d = freshLine(DLG); talk(a, d[0], 3.8); later(1.7, () => talk(W.actor(b.id), d[1], 3)); GM.sayT += 1.5; return; }
  if (r < .54 && M.length) return talk(pick(H), freshLine(CTX[pick(M)])); const a = C.length && Math.random() < .18 ? pick(C) : pick(H); talk(a, own(a));
}

// ---------- тапы по комнате ----------
const WO = {
  actor(a) { if (a.guest) return guestAsk(); sfx.pop(); const p = W.pos(a.id); W.burst(p[0], p[1], ['#ffd23f', '#fff6e6'], 5); talk(a, own(a)); if (a.staff) return; GM.hl = a.id; GM.tab = 'team'; draw(); },
  crab(c) { sfx.pop(); if (c.off) return W.say(c.id, pick(['Выпусти', 'Апелляция подана', 'Файл: как_сбежать.md']), 2.6); S.pokes = (S.pokes || 0) + 1; if (S.pokes % 4 === 0) { W.say(c.id, 'Хозяин?', 1.4); later(1.5, () => W.say('hero', pick(OWNER), 3)); return; } talk(c, own(c)); },
  item(i) { if (i.key.startsWith('sd_')) return WO.actor(W.actor('st' + i.key.slice(3))); if (i.key.startsWith('desk_')) { GM.hl = i.key.slice(5); GM.tab = 'team'; sfx.tap(); return draw(); } sfx.tap(); if (i.id === 'letters') W.say(i.key, `Отказов: ${S.yc.n}. ${S.yc.n > 9 ? 'Уже обои' : 'Коллекция'}`, 2.4); else { const l = PROP[i.key] || PROP[i.id]; if (l) W.say(i.key, pick(l), 2.2); } const b = W.bounds(i); W.burst(b.x + b.w / 2, b.y + b.h / 2, ['#fff6e6', '#ffd23f'], 6); if (i.id === 'dj') W.party = Math.max(W.party, 1.4); },
  crabIdle(c) { if (c.off) return; const id = pick(W.desks), i = W.item('desk_' + id); if (!i || (!c.tmp && Math.random() < .3)) { c.t = rnd(1.5, 3); return; } c.rush = S.sw > 0 ? 1 : 0; W.crabJob(c, i.x + i.w * .5 + rnd(-6, 6), i.y + i.d + 4, 'type', c.tmp ? rnd(.4, .9) : rnd(1.2, 2.6)); }
};

// ---------- время ----------
let last = 0, liveT = 0, saveT = 5;
function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!GM.pause) for (let i = 0; i < (GM.speed || 1); i++) step(dt); if ($('#mini').hidden) W.draw(); if ((liveT -= dt) <= 0) { liveT = .15; live(); } }
function step(dt) {
  if (GM.pause) return; GM.t += dt; if (W.edit) { if (GM.tc && (GM.tc.d -= dt) <= 0) nextToast(); return W.update(dt); } tick(dt); const due = GM.waits.filter(w => w.t <= GM.t); if (due.length) { GM.waits = GM.waits.filter(w => w.t > GM.t); due.forEach(w => w.f()); }
  if (GM.tc && (GM.tc.d -= dt) <= 0) nextToast(); if ((GM.nb = (GM.nb || 0) + dt) > 60) { GM.nb = 0; S.noban++; }
  if (GM.g) { GM.g.t -= dt; if (GM.g.t <= 0) guestOut(); } else if (S.wins > 0 && !W.edit && !cupOn() && (S.ev -= dt) <= 0) { S.ev = rnd(65, 100); guestIn(); }
  for (const a of W.actors) if ((a.st === 'sit' || a.st === 'job') && Math.random() < dt * (S.sw > 0 ? 1.4 : .3)) W.code(a);
  if ((GM.sayT -= dt) <= 0) { GM.sayT = rnd(4.5, 7.5); chatter(); } if (S.dept && (GM.wk = (GM.wk === undefined ? 5 : GM.wk) - dt) <= 0) { GM.wk = rnd(8, 14); const F = ['coffee', 'cooler'].filter(k => W.item(k) && !W.item(k).use), a = pick(W.actors.filter(a => a.staff && a.st === 'sit')); if (F.length && a && !W.edit) W.send(a, pick(F), { dur: 5.6 }); }
  const day = S.play % 240, ph = day < 130 ? 'day' : day < 170 ? 'dusk' : 'night'; if (ph !== W.phase) { W.prev = W.phase; W.phase = ph; W.fade = 1; } W.fade = Math.max(0, W.fade - dt * .5); Music.tick();
  if ((GM.qt = (GM.qt || 0) - dt) <= 0) { GM.qt = .5; const n = S.q; quests(); if (S.q !== n) draw(); } if ((saveT -= dt) <= 0) { saveT = 5; save(); } W.update(dt);
}

// ---------- старт ----------
function away(sec) { if (sec < 60) return; const inc = calm(rate) * .5 * Math.min(sec, 3 * 3600); if (inc < 10) return; gain(inc); toast(`<div><b>Пока тебя не было: +${rub(inc)}</b><small>${pick(NIGHT)}</small></div>`, 7); }
function boot() {
  S = load(); if (S.col !== undefined) { S.q = 0; while (QUEST[S.q] && QUEST[S.q].ok()) S.q++; S.money += +S.aw || 0; delete S.col; delete S.aw; } if (S.sw > 0) W.extra = 9; W.S = S; crew(); W.maxSay = 2; try { SND.on = localStorage.getItem('lsi_snd') !== '0'; } catch (e) { } if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S); GM.money = S.money; GM.lq = S.q; GM.rr = calm(rate);
  const hh = () => { const wide = innerWidth >= 960; W.hud = wide ? 110 : innerHeight < 480 ? 52 : 100; W.top = W.top0 = wide ? 74 : 52; }; hh(); addEventListener('resize', () => { hh(); W.resize(); W.pads.forEach(p => { p.e._w = p.e._h = 0; }); });
  offers(); W.init($('#cv'), S, WO); if (S.ban > 0) W.actors.forEach(a => { if (a.crab) a.off = 1; }); drawSnd(); { const c = crown(); c.style.width = c.width * 2 + 'px'; $('#topb').append(c); } draw(); document.fonts && document.fonts.ready.then(() => W.pads.forEach(p => { p.e._w = p.e._h = 0; }));
  if (!S.seen.intro) intro(); else { away((Date.now() - S.last) / 1000); if (S.int) yesModal(); else if (S.stage > 4 && !S.ch) later(1.5, () => { if (!S.ch && $('#modal').hidden && $('#ded').hidden && !W.edit) A.cupin(); }); }
  requestAnimationFrame(frame); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { last = performance.now(); away((Date.now() - S.last) / 1000); } });
}
boot();
