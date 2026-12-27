// Читы: десять раз быстро нажать на звук. Честный сейв ждёт в стороне, в таблицу и облако читы не попадают.
'use strict';
const REAL = 'lsi_real'; let sndN = 0, sndT = 0;
$('#snd').addEventListener('click', () => { const t = performance.now(); sndN = t - sndT < 900 ? sndN + 1 : 1; sndT = t; if (sndN >= 10) { sndN = 0; cheatOn(); } });
function cheatOn() {
  if (!S.cheat) { GM.real = JSON.stringify({ ...S, last: Date.now() }); try { localStorage.setItem(REAL, GM.real); } catch (e) { } S.cheat = 1; S.seen.intro = 1; }
  gain(1e9); save(); sfx.win(); W.confetti(); after(); A.cheat();
}
A.cheat = () => {
  if (!S.cheat) return; const c = S.ch, b = (a, t, y) => `<button class="btn${y ? ' y' : ''}" data-a="${a}">${t}</button>`;
  modal(`<h2>Читы</h2><div class="cht">${b('chm:1e9', '+1 млрд ₽', 1)}${b('chm:1e11', '+100 млрд ₽', 1)}${b('challin', 'Скупить всё')}${b('chfast', GM.speed > 1 ? 'Скорость ×5: вкл' : 'Скорость ×5')}${S.stage < 4 ? b('chmove', 'Следующая хата') : S.stage === 4 ? b('chyc', 'Взяли в YC') : ''}${S.hack ? b('chhack', hk('Сдать хакатон', 'Сдать тендер')) : ''}${cupOn() ? b('chcup:1', 'Выиграть тур') + b('chcup:0', 'Слить тур') : ''}</div><p>Честный сейв лежит отдельно. В таблицу лидеров читы не идут.</p>${b('close', 'Играть')}${b('choff', 'Вернуть честный сейв')}`);
};
A.chm = n => { gain(+n); sfx.coin(); after(); A.cheat(); };
A.chfast = () => { GM.speed = GM.speed > 1 ? 1 : 5; sfx.tap(); A.cheat(); };
A.challin = () => {
  const T = ST[S.stage]; for (const id in KENT) if (S.team.length < T.desks && !S.team.includes(id)) { S.team.push(id); S.k[id] = kent0(); }
  for (const id of S.team) { S.k[id].lv = Math.max(S.k[id].lv, T.lv); S.k[id].desk = Math.max(S.k[id].desk, T.dl); } for (const id in ITEM) if (ITEM[id].st <= S.stage) S.items[id] = 1; S.dept = Math.max(S.dept, depMax()); S.crabs = CRABC.length + 1; if (S.stage >= KICK_ST) S.kicks = 6;
  S.cand = []; closeModal(); W.build(); W.resize(); W.confetti(); sfx.win(); after();
};
A.chmove = () => { const m = ST[S.stage].move; if (S.money < m) gain(m); A.move(); };
A.chyc = () => { closeModal(); S.int = 1; yesModal(); };
A.chhack = () => { closeModal(); if (S.hack) S.hack.done = S.hack.need; };
A.chcup = w => { closeModal(); if (!cupOn()) return; S.ch.v = +w ? Math.max(...cupAll().map(r => r.v)) * 1.3 + 50 : 0; S.ch.t = .3; };
A.choff = () => { let d = GM.real; try { d = localStorage.getItem(REAL) || d; localStorage.removeItem(REAL); } catch (e) { } GM.real = null; GM.speed = 1; closeModal(); guestOut(1); try { d = JSON.parse(d); } catch (e) { d = null; } const n = d ? load(d) : fresh(); n.cheat = 0; enter(n); save(); sfx.pop(); if (S.seen.intro) toast('<b>Честный сейв на месте</b>', 4); else intro(); };
setInterval(() => { const b = $('#cheat'), h = !S || !S.cheat || W.edit; if (b.hidden !== h) b.hidden = h; }, 300);
