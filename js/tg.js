// Telegram Mini App: цвета шапки, вибро, кнопка «Назад», сейв в облаке Телеграма. Вне Телеграма не делает ничего.
'use strict';
const TG_LINK = 'https://t.me/lowskillissue_bot?startapp';   // ссылка на игру в боте. Если пусто, кнопки «Позвать кентов» нет
const Tg = { w: null, on: 0, pull: 0, busy: 0, at: 0, hap: 0, r: '', k: '', tap: 0, alien: 0 };
const tgLs = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; };
const tgRev = r => { Tg.r = r; tgLs('lsi_r', r); };
Tg.r = tgLs(SAVE) ? tgLs('lsi_r') || '' : ''; document.addEventListener('pointerdown', () => { Tg.tap = 1; }, true);
// Пока сейв едет из облака, ник не спрашиваем: вдруг он там уже есть. Дольше шести секунд не ждём
const tgWait = () => (Tg.w || /tgWebAppData/.test(location.hash)) && !Tg.on && performance.now() < 6000;
// Заставку Телеграма убираем сразу, даже если его скрипт не загрузится
function tgBoot() {
  try { if (window.TelegramWebviewProxy) window.TelegramWebviewProxy.postEvent('web_app_ready', '""'); } catch (e) { }
  // Шрифты и скрипт Телеграма грузим после игры: если их сайты молчат, играть всё равно можно
  const add = () => { const D = document, f = $('meta[name=fonts]'); if (f) { const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = f.content; if (D.fonts) D.fonts.onloadingdone = () => dispatchEvent(new Event('resize')); D.head.append(l); }
    if (window.Telegram && window.Telegram.WebApp) return; const c = D.createElement('script'); c.src = 'https://telegram.org/js/telegram-web-app.js?65'; c.onload = tgStart; D.head.append(c); };
  if (document.readyState === 'complete') add(); else addEventListener('load', add); tgStart();
}

function tgStart() {
  const w = window.Telegram && window.Telegram.WebApp; if (Tg.w || document.readyState === 'loading' || !w || !w.platform || w.platform === 'unknown') return;
  Tg.w = w; const html = document.documentElement, ok = v => { try { return w.isVersionAtLeast(v); } catch (e) { return false; } }, safe = f => { try { f(); } catch (e) { } };
  html.classList.add('tg'); safe(() => w.ready()); safe(() => w.expand()); if (ok('7.7')) safe(() => w.disableVerticalSwipes());
  // цвета под жильё
  const paint = () => { const c = getComputedStyle(html).getPropertyValue('--ink').trim(); if (!/^#[0-9a-f]{6}$/i.test(c)) return; if (ok('6.9')) safe(() => w.setHeaderColor(c)); if (ok('6.1')) safe(() => w.setBackgroundColor(c)); if (ok('7.10')) safe(() => w.setBottomBarColor(c)); };
  paint(); new MutationObserver(paint).observe(html, { attributes: true, attributeFilter: ['data-st'] });
  // Место под кнопки Телеграма: во весь экран «назад» и «…» лежат поверх игры. Мак о высоте может не сообщить, тогда берём 50
  const mac = w.platform === 'macos', room = () => { const n = v => (v && v.top) || 0, t = Math.max(n(w.safeAreaInset) + n(w.contentSafeAreaInset), mac && (w.isFullscreen || innerWidth > 700) ? 50 : 0) + 'px', was = html.style.getPropertyValue('--tt'); html.style.setProperty('--tt', t); return t !== was; };
  const re = () => { room(); dispatchEvent(new Event('resize')); }; addEventListener('resize', () => { if (room()) dispatchEvent(new Event('resize')); }); safe(() => w.onEvent('viewportChanged', e => { if (!e || e.isStateStable !== false) re(); })); if (ok('8.0')) for (const e of ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged']) safe(() => w.onEvent(e, re)); re();
  // «Назад» закрывает верхнее окно
  if (ok('6.1') && w.BackButton) {
    const top = () => !$('#ded').hidden ? null : !$('#mini').hidden ? $('#mini header button') : !$('#modal').hidden ? $('#modal [data-a=close]') || $('#modal [data-a=gas]') || $('#modal [data-a=top]') : W.edit ? { click: () => A.edit() } : null;
    const sync = () => safe(() => top() ? w.BackButton.show() : w.BackButton.hide()), edit = A.edit; A.edit = (...a) => { edit(...a); sync(); };
    safe(() => w.BackButton.onClick(() => { const b = top(); if (b) b.click(); })); const m = new MutationObserver(sync); for (const q of ['#modal', '#mini', '#ded']) m.observe($(q), { attributes: true, attributeFilter: ['hidden'], childList: true }); sync();
  }
  // вибро
  if (ok('6.1') && w.HapticFeedback) {
    const H = w.HapticFeedback, K = { tap: () => H.selectionChanged(), coin: () => H.impactOccurred('light'), buy: () => H.impactOccurred('medium'), bad: () => H.impactOccurred('rigid'), cage: () => H.impactOccurred('heavy'), win: () => H.notificationOccurred('success'), ded: () => H.notificationOccurred('error') };
    for (const k in K) { const f = sfx[k]; sfx[k] = (...a) => { const t = performance.now(); if (t - Tg.hap > 70 || k === 'win' || k === 'ded') { Tg.hap = t; safe(K[k]); } return f(...a); }; }
  }
  if (ok('6.9') && w.CloudStorage) {
    let u = ''; safe(() => { u = String(w.initDataUnsafe.user.id); }); const was = tgLs('lsi_u'); if (u) { if (was && was !== u) { Tg.alien = 1; Tg.r = ''; } tgLs('lsi_u', u); }
    const back = () => { if (Tg.on) { Tg.on = 0; tgPull(0); } }; tgPull(0); setInterval(tgPush, 3000);
    document.addEventListener('visibilitychange', () => document.hidden ? tgPush(1) : back()); if (ok('8.0')) safe(() => { w.onEvent('deactivated', () => tgPush(1)); w.onEvent('activated', back); });
  }
  if (TG_LINK) { const add = f => (...a) => { f(...a); const b = $('#modal .box'); if (b) b.insertAdjacentHTML('beforeend', '<button class="btn" data-a="tgsh">Позвать кентов</button>'); }; A.share = add(A.share); A.help = add(A.help); A.tgsh = () => safe(() => w.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(TG_LINK) + '&text=' + encodeURIComponent('Построй контору из общаги. Low Skill Issue Tycoon'))); }
}

// ---------- облачный сейв ----------
// Метка lsi_m: { s набор, n кусков, len длина, r случайная метка записи }. Часы устройств не сравниваем: у каждой записи своя метка,
// местно помним последнюю взятую или записанную. Метка в облаке другая, значит играли на другом устройстве, и берём облако.
// Пишем только после тапа или победы: забытая открытой игра не перебивает ту, в которую играют.
// Значение до 4096 знаков, поэтому сейв режется. Два набора по очереди: недописанный не портит прошлый
const tgKeys = (s, n) => Array.from({ length: n }, (_, i) => `lsi_${s}_${i}`), tgMeta = v => { let m = null; try { m = JSON.parse(v || 'null'); } catch (e) { } return m && m.n > 0 ? m : null; };
function tgPull(n) {
  if (Tg.pull && n === 0) return; Tg.pull = 1; const C = Tg.w.CloudStorage, ready = () => { Tg.pull = 0; Tg.on = 1; }, again = () => setTimeout(() => tgPull(n + 1), Math.min(30000, 2000 * (n + 1)));
  try {
    C.getItem('lsi_m', (e, v) => {
      if (e) return again(); const m = tgMeta(v);
      if (!m) { if (Tg.alien) { Tg.alien = 0; guestOut(1); closeModal(); enter(fresh()); intro(); } return ready(); }
      if (Tg.r && !Tg.alien && (m.r === Tg.r || m.r === tgLs('lsi_p'))) { tgRev(m.r); return ready(); }
      C.getItems(tgKeys(m.s, m.n), (e2, r) => {
        if (e2 || !r) return again(); const t = tgKeys(m.s, m.n).map(k => r[k] || '').join(''); let d = null; if (t.length === m.len) try { d = JSON.parse(t); } catch (x) { }
        if (d && d.v === VER && Array.isArray(d.team) && d.k) tgTake(d, m.r, ready); else { tgRev(m.r); ready(); }
      });
    });
  } catch (e) { again(); }
}
// Личность в таблице лидеров одна на аккаунт: берём ту, что уже есть, чтобы человек не двоился
const tgWho = (to, d) => { if (/^[0-9a-f]{32}$/.test(d.key || '') && d.nick) for (const k of ['key', 'nick', 'face', 'pub', 'out']) if (d[k] !== undefined) to[k] = d[k]; return to; };
function tgTake(d, r, ready) {
  if (!Tg.r && !Tg.alien && (S.run > d.run || (S.run === d.run && S.t > d.t))) { const old = S.pub ? S.key : ''; tgWho(S, d); if (old && old !== S.key) topDrop(old); save(); Tg.tap = 1; tgRev(r); return ready(); }   // первая встреча с облаком: больше пройдено здесь
  if (!$('#mini').hidden || !$('#ded').hidden) return setTimeout(() => tgTake(d, r, ready), 500);
  const out = !Tg.alien && S.del && S.key === d.key, mine = Tg.alien || d.key ? {} : { key: S.key, nick: S.nick, face: S.face, pub: S.pub, out: S.out }, old = !Tg.alien && S.pub ? S.key : ''; guestOut(1); closeModal(); Tg.alien = 0; enter(tgWho(load(d), mine)); if (old && old !== S.key) topDrop(old); if (out) { S.pub = 0; S.del = S.out = 1; } save(); tgRev(r); Tg.k = S.run + '.' + S.stage + '.' + S.wins + '.' + S.fsiN; Tg.tap = 0; ready();
  away((Date.now() - d.last) / 1000); if ($('#modal').hidden) { if (S.int) yesModal(); else toast('<b>Сейв приехал из облака</b>', 3); }
}
function tgPush(now) {
  if (S.cheat) return;   // в облаке остаётся честный сейв
  const k = S.run + '.' + S.stage + '.' + S.wins + '.' + S.fsiN; if (!Tg.on || (Tg.busy && Date.now() - Tg.busy < 20000) || !S.seen.intro || !(Tg.tap || k !== Tg.k) || Date.now() - Tg.at < (now === 1 || k !== Tg.k ? 3000 : 30000)) return;
  const C = Tg.w.CloudStorage, mine = Tg.busy = Tg.at = Date.now(), free = () => { if (Tg.busy === mine) Tg.busy = 0; };
  try {
    C.getItem('lsi_m', (e, v) => {
      if (e || Tg.busy !== mine) return free(); const m = tgMeta(v); if (m && m.r !== Tg.r) { free(); Tg.on = 0; return tgPull(0); }
      const t = JSON.stringify({ ...S, last: Date.now() }), n = Math.ceil(t.length / 2000), s = m && m.s ? 0 : 1, r = Math.random().toString(36).slice(2, 12); Tg.tap = 0; Tg.k = k; tgLs('lsi_p', r); let left = n, bad = 0;
      const end = () => { if (bad || Tg.busy !== mine) { Tg.tap = 1; return free(); } C.setItem('lsi_m', JSON.stringify({ s, n, len: t.length, r }), e2 => { if (!e2) tgRev(r); else Tg.tap = 1; free(); }); };
      tgKeys(s, n).forEach((k, i) => C.setItem(k, t.slice(i * 2000, i * 2000 + 2000), e2 => { if (e2) bad = 1; if (!--left) end(); }));
    });
  } catch (e) { free(); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tgBoot); else tgBoot();
