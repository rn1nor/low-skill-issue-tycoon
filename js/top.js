// Таблица лидеров. Очки: сколько всего заработал за все забеги.
// Игроки живут на сервере TOP_URL. Пока адреса нет, в таблице ты и местные (нпс).
'use strict';
const TOP_URL = 'https://lsi-top.tsepochka.workers.dev/';
// Местные: чтобы было кого обгонять с первой минуты. В таблице подписаны «нпс»
const NPC = [['Сосед по общаге', 'dota', 0, 900], ['Вахтёрша', 'warden', 0, 6e3], ['Скуф из 214-й', 'skuf', 1, 30e3], ['Препод по матану', 'prof', 1, 150e3], ['Сигма из инсты', 'sigma', 2, 700e3], ['Тётя из деканата', 'lady', 2, 3e6], ['Курьер', 'courier', 3, 15e6], ['Крипто-Влад', 'vc', 4, 80e6], ['Партнёр YC', 'vc3', 5, 1e9], ['Клод', 'claude', 5, 25e9]];
const Top = { rows: null, me: null, key: '', at: 0, sent: 0, sum: 0, err: 0, busy: 0, again: 0, join: 0 };
const topSum = () => Math.floor((S.past || 0) + S.total), topNick = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
// Ключ случайный, рождается вместе с ником и сразу ложится в сейв
const topKey = () => S.key || (S.key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));
async function topCall(send) {
  if (!TOP_URL) return; if (Top.busy) { if (send) Top.again = send; return; } Top.busy = 1; const join = send === 1 ? Top.join : 0, ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
  try {
    const sum = topSum(), key = send ? topKey() : '', r = await fetch(TOP_URL, send ? { method: 'POST', signal: ac.signal, body: JSON.stringify(send === 2 ? { key, del: 1 } : { key, nick: S.nick, sum, stage: S.stage, yc: S.won, face: S.face || 'hero', join }) } : { signal: ac.signal });
    if (!r.ok) throw new Error(r.status); const d = await r.json(); if (!Array.isArray(d.top)) throw new Error('top'); if (join) Top.join = 0; if (send === 2) { S.del = 0; save(); } if (d.out && send === 1 && !Top.join) { S.pub = 0; S.out = 1; save(); }   // убрал себя на другом устройстве
    Top.rows = d.top.filter(p => p && p.nick && isFinite(p.sum)).slice(0, 100); Top.me = d.me || null; Top.key = key; Top.err = 0; Top.at = Date.now(); if (send) { Top.sent = Date.now(); Top.sum = sum; }
    // На другом устройстве наиграл больше: счёт догоняет то, что видят остальные
    if (Top.me && key === S.key && Top.me.sum > topSum()) S.past = (S.past || 0) + Top.me.sum - topSum();
  } catch (e) { Top.err = 1; } finally { clearTimeout(t); Top.busy = 0; } topDraw(); if (Top.again) { const a = Top.again; Top.again = 0; await topCall(a); }
}
// Счёт уходит только после того, как человек прочитал, что увидят все, и сам нажал «Записать» (S.pub)
const topPush = force => { if (S.cheat) return; if (TOP_URL && S.del) return topCall(2); if (TOP_URL && S.pub && S.nick && (force || (Date.now() - Top.sent > 180e3 && topSum() > Top.sum))) return topCall(1); };
setInterval(() => { if (!document.hidden && !GM.pause) topPush(); }, 30e3);
// Стереть строку, заведённую здесь до того, как из облака приехал твой прежний ник: иначе в таблице будет два тебя
const topDrop = key => { if (TOP_URL && key) fetch(TOP_URL, { method: 'POST', keepalive: true, body: JSON.stringify({ key, del: 1 }) }).catch(() => { }); };

function topRows() {
  const me = { nick: S.nick || 'Ты', sum: topSum(), stage: S.stage, yc: S.won, face: S.face || 'hero', me: 1 }, live = (Top.rows || []).filter(p => !p.me), L = [me, ...live, ...NPC.map(([nick, face, stage, sum]) => ({ nick, face, stage, sum, npc: 1 }))].sort((a, b) => b.sum - a.sum); const i = L.indexOf(me);
  // Сервер отдаёт первых пятьдесят. Если ты ниже всех, место считаем с его слов
  const far = Top.me && Top.key === S.key && live.length && live.every(p => p.sum >= me.sum) ? Math.max(0, Top.me.n - 1 - live.length) : 0; L.forEach((p, j) => { p.n = j + 1 + (j >= i ? far : 0); }); return { L, i, next: far ? null : L[i - 1], far };
}
function topView() {
  const { L, i, next, far } = topRows(), show = L.length > 40 ? L.filter((p, j) => j < 30 || Math.abs(j - i) < 4) : L, face = p => CH[p.face] || p.face === 'claude' ? p.face : 'hero';
  const row = (p, j) => `${j && p.n - show[j - 1].n > 1 ? '<li class="gap">...</li>' : ''}<li class="${p.me ? 'me' : p.npc ? 'npc' : ''}"><b class="n${p.n < 4 ? ' g' + p.n : ''}">${p.n}</b>${pic('kent:' + face(p), 34, 36)}<div><b>${esc(p.nick)}</b><small>${p.npc ? 'нпс, ' : ''}${ST[p.stage] && p.stage < 5 ? ST[p.stage].n : p.stage > 4 ? 'Свалил в YC' : ''}</small></div><em>${rub(p.sum)}</em></li>`;
  return `<h2>Топ вайбкодеров<small>${TOP_URL ? Top.rows ? 'всего заработано' : Top.err ? 'нет связи' : 'грузим...' : 'всего заработано'}</small></h2>${next ? `<p class="nx">До «${esc(next.nick)}» ещё <b>${rub(next.sum - topSum() + 1)}</b></p>` : `<p class="nx">${far ? 'Ты на месте ' + L[i].n + '. Всё впереди' : 'Выше только потолок'}</p>`}<ol class="lead">${show.map(row).join('')}</ol>${S.del ? '<p class="nx">Нет связи. Уберём из топа, как появится</p>' : ''}${S.cheat ? '<p class="nx">Ты с читами. В таблицу это не идёт</p>' : S.nick && (S.pub || !TOP_URL) ? `<button class="btn" data-a="nick">${esc(S.nick)}: сменить ник</button>` : `<button class="btn y big mid" data-a="nick">${TOP_URL ? 'ВСТАТЬ В ТОП' : 'НАЗВАТЬСЯ'}</button>`}<button class="btn" data-a="close">К станку</button>`;
}
const topDraw = () => { const b = $('#modal .box.tp'); if (!b) return; const o = $('.lead', b), y = o ? o.scrollTop : 0; b.innerHTML = topView(); pics(b); const n = $('.lead', b); if (n) n.scrollTop = y; };
A.top = async () => { sfx.pop(); const m = modal(topView(), 'tp'), e = $('.lead .me', m); if (e) e.scrollIntoView({ block: 'center' }); if (TOP_URL) { const o = $('.lead', m), y = o.scrollTop; await topCall(S.cheat ? 0 : S.del ? 2 : S.pub ? 1 : 0); while (Top.busy) await new Promise(r => setTimeout(r, 200)); if (!$('#modal .box.tp')) return; const n = $('#modal .lead'), still = n && Math.abs(n.scrollTop - y) < 3; topDraw(); const q = $('#modal .lead .me'); if (still && q) q.scrollIntoView({ block: 'center' }); } };
// Без ника за станок не пускаем: форма встаёт сама, пока человек не записался. Кто записался и потом сам убрал себя (S.out), того больше не трогаем
const gateNeed = () => !!TOP_URL && !!S && !S.cheat && !!S.seen.intro && !S.pub && !S.out && !S.del;
function gate() {
  if ($('#modal .box.gate')) { if (!gateNeed()) closeModal(); return; }
  if (gateNeed() && $('#modal').hidden && $('#mini').hidden && $('#ded').hidden && !W.edit && !(typeof tgWait === 'function' && tgWait())) nickForm(1);
}
setInterval(gate, 300);
A.nick = () => nickForm(0);
function nickForm(g) {
  let s = S.nick; if (!s) try { s = window.Telegram.WebApp.initDataUnsafe.user.first_name; } catch (e) { } const F = [...new Set([...S.team, S.face, 'claude'])].filter(id => id === 'claude' || KENT[id]), cur = F.includes(S.face) ? S.face : 'hero';
  const m = modal(`<h2>Как тебя записать?</h2>${g ? '<p class="nx">Без ника за станок не пускаем</p>' : ''}<input id="nickin" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Ник до 16 букв" aria-label="Ник"><div class="faces">${F.map(id => `<button class="fc${id === cur ? ' on' : ''}" data-a="face:${id}" aria-label="${id === 'claude' ? 'Клод' : KENT[id].n}">${pic('kent:' + id, 40, 42)}</button>`).join('')}</div>${TOP_URL ? '<small>В таблице все увидят ник, рожу, сумму и где живёшь. Больше ничего</small>' : ''}<button class="btn y big mid" data-a="nickok">ЗАПИСАТЬ</button>${TOP_URL && S.pub ? '<button class="btn" data-a="topout">Убрать меня из топа</button>' : ''}${g ? '' : '<button class="btn" data-a="top">Назад</button>'}`, g ? 'nk gate' : 'nk'), i = $('#nickin', m);
  GM.face = cur; i.value = topNick(s || ''); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); A.nickok(); } });
}
A.face = id => { GM.face = id; sfx.tap(); $$('#modal .fc').forEach(b => b.classList.toggle('on', b.dataset.a === 'face:' + id)); };
A.nickok = () => { const i = $('#nickin'), n = topNick(i && i.value); if (!n) return nope(i); const g = !!$('#modal .box.gate'); S.nick = n; S.face = GM.face || 'hero'; if (TOP_URL) { S.pub = Top.join = 1; S.del = S.out = 0; } topKey(); save(); sfx.coin(); if (!g || (S.play > 60 && !S.int)) return A.top(); closeModal(); topPush(1); if (S.int) yesModal(); else toast('<b>Записал. Топ под короной наверху</b>', 4); };
A.topout = async () => { S.pub = 0; S.del = S.out = 1; save(); sfx.pop(); const b = $('#modal [data-a=topout]'); if (b) { b.disabled = true; b.textContent = 'Убираем...'; } await topCall(2); Top.me = null; if ($('#modal .box.nk')) A.top(); };
