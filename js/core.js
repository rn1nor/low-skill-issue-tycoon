// Экономика тайкуна. Только числа и правила, без картинок: этот же файл гоняется в проверке без браузера.
'use strict';
const SAVE = 'lsi_v4', VER = 4;
const R_ = Math.random, pk = a => a[Math.floor(R_() * a.length)];
// ---------- жильё: сколько столов, во сколько раз дороже фичи, сколько проектов держит прод, потолок ранга и стола ----------
const ST = [
  { n: 'Общага', to: 'Однушка в Бирюлёво', desks: 3, mul: 1, prod: 2, lv: 2, dl: 1, move: 8000 },
  { n: 'Однушка', to: 'Хакерхаус с кентами', desks: 4, mul: 1.5, prod: 3, lv: 3, dl: 2, move: 120e3 },
  { n: 'Хакерхаус', to: 'Офис на Савёловской', desks: 5, mul: 2.2, prod: 4, lv: 4, dl: 3, move: 1.6e6 },
  { n: 'Офис', to: 'Башня в Москва-Сити', desks: 7, mul: 3.2, prod: 5, lv: 5, dl: 4, move: 20e6, dep: 3 },
  { n: 'Сити', to: 'Y Combinator', desks: 8, mul: 4.5, prod: 6, lv: 5, dl: 4, move: 0, dep: 4 },
  { n: 'Калифорния', to: '', desks: 8, mul: 25, prod: 8, lv: 5, dl: 4, move: 0, dep: 4 }
];
const RANK = ['Вкатун', 'Джун', 'Мидл', 'Синьор', 'Тимлид', 'Легенда'], RMUL = [1, 2, 4, 8, 16, 32], RANKC = [120, 1600, 22e3, 260e3, 3e6];
const DESKN = ['Ноут с рынка', 'Ноут без крошек', 'Ноут и монитор', 'Три монитора', 'ЦУП'], DSPD = [1, 1.35, 1.8, 2.4, 3.2], DESKUP = [350, 6500, 60e3, 700e3];
const SEAT = [0, 50, 800, 12e3, 90e3, 500e3, 1.8e6, 8e6], CRABC = [1500, 12e3, 90e3, 900e3, 6e6], CRABK = .1;
const PAY = 10, CYC = 3, ENER = 45, REST = 9, BUFF = 25, BUFK = 2; // раз в 45 секунд кент отходит к вещи и возвращается заряженным
// ---------- кенты: чем каждый полезен и где любит отдыхать ----------
const KENT = {
  hero: { n: 'Ты', t: 'Кодит за идею', fav: 'fridge' },
  vibe: { n: 'Брокколи', t: 'Скорость +30%', sp: 1.3, fav: 'fridge' },
  gym: { n: 'Жим', t: 'Не отдыхает вообще', sp: 1.6, nr: 1, fav: 'bar' },
  smoke: { n: 'Дым', t: 'После кальяна ×2', bf: 2.4, fav: 'hookah' },
  norm: { n: 'Накама', t: 'Все кодят +10%', all: .1, fav: 'bed' },
  alt: { n: 'Альта', f: 1, t: 'Прод +50%', prod: .5, fav: 'dj' },
  drill: { n: 'Шайба', get t() { return prizeT(20); }, prize: .2, fav: 'bar' },
  olymp: { n: 'Всерос', t: 'Медленно, но дорого', pay: 2, sp: .7, pen: 2, fav: 'bed' },
  crypto: { n: 'Крипта', t: 'Бывает фича ×12', luck: .05, fav: 'hookah' }
};
// ---------- вещи: у каждой один понятный плюс. rest: сколько человек тут заряжается ----------
const ITEM = {
  scarf: { n: 'Шарф Рейнджерс', s: 'Шарф', e: 'Все кодят +10%', c: 130, st: 0, sp: .1 },
  fridge: { n: 'Холодильник с «Атомной прачечной»', s: 'Холодильник', e: 'Все кодят +15%', c: 300, st: 0, rest: 1, sp: .15 },
  cans: { n: 'Стена банок', s: 'Банки', e: 'Фичи дороже +20%', c: 1900, st: 0, pay: .2 },
  hookah: { n: 'Кальян', s: 'Кальян', e: 'Все кодят +20%', c: 4200, st: 0, rest: 2, sp: .2 },
  flag: { n: 'Флаг Индонезии', s: 'Флаг', e: 'Прод +50%', c: 14e3, st: 1, prod: .5 },
  bar: { n: 'Турник', s: 'Турник', e: 'Все кодят +15%', c: 26e3, st: 1, rest: 1, sp: .15 },
  ban: { n: 'Табличка без бана', s: 'Табличка', e: 'Swarm банят вдвое реже', c: 40e3, st: 1, ban: .5 },
  neon: { n: 'Неон', s: 'Неон', get e() { return prizeT(50); }, c: 110e3, st: 2, prize: .5 },
  funko: { n: 'Фанко-попы', s: 'Фанко', e: 'Фичи дороже +20%', c: 36e3, st: 1, pay: .2 },
  dj: { n: 'Диджей-пульт', s: 'Пульт', e: 'Swarm 30 сек вместо 20', c: 900e3, st: 3, rest: 1, sp: .1, sw: 10 },
  atomic: { n: 'Своя пивоварня', s: 'Пивоварня', e: 'Варит «Прачечную». Доход ×2', c: 14e6, st: 3, mul: 2 },
  poster: { n: 'Плакат «Атомной прачечной»', s: 'Плакат', e: 'Фичи дороже +15%', c: 650e3, st: 3, pay: .15 },
  coffee: { n: 'Кофемашина', s: 'Кофе', e: 'Все кодят +15%', c: 1.2e6, st: 3, sp: .15 },
  board: { n: 'Доска с планом', s: 'План', e: 'Фичи дороже +20%', c: 2e6, st: 3, pay: .2 },
  pong: { n: 'Пинг-понг', s: 'Пинг-понг', e: 'Все кодят +15%, играют двое', c: 3.4e6, st: 3, rest: 2, sp: .15 },
  rack: { n: 'Серверная в шкафу', s: 'Сервер', e: 'Прод +50%', c: 5.5e6, st: 3, prod: .5 },
  arcade: { n: 'Игровой автомат', s: 'Автомат', get e() { return prizeT(50); }, c: 8e6, st: 3, rest: 1, prize: .5 },
  art: { n: 'Портрет основателя маслом', s: 'Портрет', e: 'Фичи дороже +30%', c: 30e6, st: 4, pay: .3 },
  gold: { n: 'Золотой Клод', s: 'Золото', e: 'Swarm ещё на 10 сек дольше', c: 45e6, st: 4, sw: 10 },
  robot: { n: 'Робот-официант', s: 'Робот', e: 'Все кодят +30%', c: 260e6, st: 5, sp: .3 },
  bill: { n: 'Билборд на 101-м шоссе', s: 'Билборд', e: 'Фичи дороже +40%', c: 480e6, st: 5, pay: .4 }
};
// ---------- отделы: с офиса в контору набиваются люди. Каждый переезд приводит один отдел сам, остальные нанимаешь ----------
const DEPT = [
  { k: 'dev', n: 'Отдел джунов', e: 'Все кодят +10%', c: 1e6, sp: .1, who: ['Джун', 'Стажёр', 'Джун джуна'] },
  { k: 'sales', n: 'Отдел продаж', e: 'Прод +50%', c: 1.4e6, prod: .5, who: ['Сейлз', 'Холодный звонок', 'Тёплый лид'] },
  { k: 'hr', n: 'Отдел кадров', e: 'Фичи дороже +20%', c: 5e6, pay: .2, who: ['Эйчар', 'Кадры', 'Корпоратив'] },
  { k: 'mgr', n: 'Отдел созвонов', e: 'Тендеры +50%', c: 12e6, prize: .5, who: ['Менеджер', 'Скрам-мастер', 'Менеджер менеджера'] }
], depMax = () => ST[S.stage].dep || 0;
const KICKC = [97000, 99500, 100000, 109000, 118000, 143000], KICK_ST = 2;       // порядок как в KICKS
const YC_ST = [0, 0, 0, .02, 1, 100], YC_NO = [0, 0, 0, .01, .2, 0], YC_IN = 5, INTROC = 12e6, YC_KICK = .25, YC_CD = 40, YC_OPEN = 3;
const SW = { t: 20, cd: 70, k: 2.5, ban: .3, jail: 45, hand: .6 };
// ---------- хакатоны: d доля от того, что команда успевает ----------
const DIFF = [
  { id: 0, n: 'успеете', d: .5, T: 60, pr: .4, inc: .04 }, { id: 1, n: 'впритык', d: .97, T: 80, pr: .9, inc: .08 }, { id: 2, n: 'только со Swarm', d: 1.2, T: 75, pr: 2, inc: .15, mnm: 1 }
];
// ---------- госзакупки: с Сити вместо хакатонов. up: стартовая цена выше приза, торги собьют; st: шаг вниз; fl: где соперник сдаётся; fine: пеня за срыв ----------
const TN_ST = 4, TN = { up: 1.3, st: [.05, .09], fl: [.62, .93], fine: .1, bl: .5, blc: .15 }, isTn = () => S.stage >= TN_ST;
const prizeT = p => (S && isTn() ? 'Тендеры' : 'Призы') + ` +${p}%`;
// ---------- грант ФСИ: миллион на человека, но пять шагов бумаг. w: пишет кент (и не кодит), иначе просто ждёшь фонд ----------
const FSI_ST = 2, FSI_PAY = 1e6, FSI = [{ n: 'Заявка', T: 80, w: 1 }, { n: 'Экспертиза', T: 60 }, { n: 'Договор', T: 45 }, { n: 'Отчёт', T: 90, w: 1 }, { n: 'Казначейство', T: 45 }], FSI_BACK = 35;
// ---------- чемпионат стартапов: сюжет после YC. Всё в секундах роста: чем быстрее кодит команда, тем больше юзеров ----------
// Туры: T сколько длится, out сколько вылетает, g во сколько раз всё растёт быстрее, hk/ad/sw что в этом туре даёт больше
const CUP_W = [{ T: 130, out: 1, g: 1 }, { T: 160, out: 2, g: 1.6, hk: 2 }, { T: 160, out: 2, g: 2.6, ad: 2 }, { T: 160, out: 1, g: 4.2, sw: 1.7 }, { T: 140, out: 1, g: 7 }];
const CUP_U = 20, CUP_SP = 20;                                            // юзеров в секунду у обычной команды и какая команда обычная
const CUP_ME = { ai: { k: 1.2 }, habit: { adc: .5, ad: 1.3 }, saas: { hk: 1.6 } };       // твой стартап: чем силён
const CUP_R = { tip: .6, toast: 1.1, med: 1.35, stels: 1.75, band: 2, stan: 2.35, eat: 2.7 };   // соперники, от слабого к сильному. eat идёт за тобой по пятам
const CUP_HK = [12, 36, 64], CUP_AD = [{ c: 35, u: 14 }, { c: 80, u: 34 }, { c: 160, u: 74 }], CUP_ADX = 1.8, CUP_TRY = .86, DORM = 1e10;
const CUP_TO = [7, 5, 3, 2, 1];                                           // сколько команд остаётся после тура
// Твой стартап качается деньгами. c: цена в секундах дохода, x: во сколько дороже следующий уровень
const CUP_PR = { srv: { c: 30, x: 1.45, max: 8 }, vir: { c: 55, x: 1.6, max: 6 }, sub: { c: 45, x: 1.6, max: 6 } };
const CUP_CAP = 2500, CUP_CAPX = 2.1, CUP_FULL = .25, CUP_VIR = .25, CUP_SUB = .12, CUP_SUBG = .04;   // серваки держат столько юзеров, сверх этого рост вчетверо медленнее
// Соперники со второго тура: переманить, подослать краба, купить. Всё в секундах дохода
const CUP_ST = { c: 30, x: 1.7, k: .1 }, CUP_CR = { c: 25, x: 1.7, t: 30 }, CUP_BUY = { a: 70, b: 130, x: 1.4, k: .5 }, CUP_NEWS = [26, 40], CUP_DOWN = 20;
const CUP_RB = { s: [1, 1, 1, 1, 1], t: [45, 32, 27, 24, 20] };   // соперники тянутся за тобой: s до какой доли твоих юзеров, t за сколько секунд догоняют. Чем быстрее растёшь, тем дальше они
const CUP_P = { mentor: { k: 1.2 }, viral: { hk: 1.5 }, adman: { adc: .5 }, clau: { nb: 1 }, tramp: { sp: .6 }, law: { law: 1 }, spy: { rv: .9 }, seed: { cash: 240 }, enrg: { sw: 10 } };
let S;
const kent0 = () => ({ lv: 0, desk: 0, en: ENER * (.4 + R_() * .6), p: 0, rest: '', rt: 0, buf: 20 });
const fresh = () => ({ v: VER, t: 0, last: Date.now(), money: 60, total: 0, stage: 0, here: 0, team: ['hero'], k: { hero: kent0() }, items: {}, dept: 0, kicks: 0, crabs: 1, prod: [], hack: null, offers: [], hacks: 0, wins: 0, ded: 0, bans: 0, noban: 0,
  sw: 0, swcd: 0, swn: 0, ban: 0, boost: 0, yc: { n: 0, cd: 0, last: '' }, int: 0, q: 0, pos: {}, rec: {}, fun: {}, used: {}, run: 0, won: 0, ev: 60, play: 0, seen: {}, cand: [], qb: 0, intro: 0, fsi: null, fsiN: 0, nick: '', face: 'hero', key: '', pub: 0, del: 0, out: 0, past: 0, ch: null, cheat: 0, rm: 2 });
// Сколько отделов положено жилью бесплатно: в офисе два, в Сити три
const crew = () => { S.dept = Math.min(depMax(), Math.max(S.dept, S.stage > 2 ? S.stage - 1 : 0)); };
const paper = id => !!S.fsi && S.fsi.who === id;
const team = () => S.team, K = id => S.k[id], has = id => !!S.items[id];
const sum = (f, z = 0) => { for (const id in S.items) z += ITEM[id][f] || 0; for (let i = 0; i < S.dept; i++) z += DEPT[i][f] || 0; if (S.ch) for (const p of S.ch.pk) z += CUP_P[p][f] || 0; return z; };
const trait = f => S.team.reduce((a, id) => a + (KENT[id][f] || 0), 0);
// ---------- скорость и деньги ----------
const crabsOn = () => S.ban > 0 ? 0 : S.crabs - 1;
const speed = () => (1 + sum('sp')) * (1 + trait('all')) * (1 + crabsOn() * CRABK) * (S.sw > 0 ? SW.k : S.ban > 0 ? SW.hand : 1);
const mult = () => ST[S.stage].mul * (1 + sum('pay')) * (has('atomic') ? 2 : 1) * (1 + S.kicks * .05) * (1 + S.run * .5) * (S.boost > 0 ? 2 : 1);
const kSpeed = id => (KENT[id].sp || 1) * DSPD[K(id).desk] / CYC;                       // фич в секунду без общих множителей
const kPay = id => PAY * RMUL[K(id).lv] * (KENT[id].pay || 1) * (1 + (KENT[id].luck || 0) * 11);
const uptime = id => KENT[id].nr ? 1 : (ENER + Math.min(ENER, BUFF * (KENT[id].bf || 1)) * (BUFK - 1)) / (ENER + REST);
const kRate = id => paper(id) ? 0 : kSpeed(id) * kPay(id) * speed() * mult() * uptime(id);
const prodMul = () => (1 + sum('prod')) * (1 + trait('prod')) * (has('atomic') ? 2 : 1) * (1 + S.run * .5);
const prodRate = () => S.prod.reduce((a, p) => a + p.inc, 0) * prodMul() * (S.boost > 0 ? 2 : 1);
// Сколько новый проект прибавит на деле: если прод полон, он вытесняет самый слабый
const prodGain = inc => { const full = S.prod.length >= ST[S.stage].prod, low = full ? Math.min(...S.prod.map(p => p.inc)) : 0; return Math.max(0, inc - low) * prodMul(); };
const subRate = () => S.ch && S.ch.subr ? S.ch.subr * (S.boost > 0 ? 2 : 1) : 0;   // подписка в своём стартапе
const workRate = () => S.team.reduce((a, id) => a + kRate(id), 0), rate = () => workRate() + prodRate() + subRate();
// Доход без временного: роя, буста и бана
const calm = f => { const a = S.sw, b = S.boost, c = S.ban, g = S.fsi; S.sw = S.boost = S.ban = 0; S.fsi = null; const v = f(); S.sw = a; S.boost = b; S.ban = c; S.fsi = g; return v; };
const featRate = () => { const L = S.team.filter(id => !paper(id)); return calm(() => L.reduce((a, id) => a + kSpeed(id) * uptime(id), 0) * speed()); };
const ycChance = () => Math.min(90, YC_ST[S.stage] * (1 + S.kicks * YC_KICK) + S.yc.n * YC_NO[S.stage] + S.intro * YC_IN);
// ---------- события наружу: интерфейс подставит свои обработчики ----------
const on = { feat() { }, rest() { }, back() { }, win() { }, ded() { }, banned() { }, swEnd() { }, unban() { }, fsi() { }, cup() { } };
const gain = x => { S.money += x; S.total += x; };
// ---------- отдых ----------
const FAC = ['bed', 'fridge', 'hookah', 'bar', 'dj', 'pong', 'arcade'];
const cap_ = f => f === 'bed' ? 1 : has(f) ? ITEM[f].rest : 0, taken = f => S.team.filter(id => K(id).rest === f).length;
// Место занято: никакого штрафа, просто работает дальше и попробует чуть позже
function goRest(id) {
  const k = K(id), t = KENT[id]; if (t.nr) { k.en = 1e9; return; } const L = FAC.filter(f => cap_(f) > taken(f)), f = cap_('pong') > 1 && taken('pong') === 1 ? 'pong' : L.includes(t.fav) && R_() < .6 ? t.fav : L[Math.floor(R_() * L.length)];
  if (!f) { k.en = 6; return; } k.rest = f; k.rt = REST; on.rest(id, f);
}
function endRest(id) { const k = K(id); k.en = ENER * (.85 + R_() * .3); k.buf = BUFF * (KENT[id].bf || 1); k.rest = ''; k.rt = 0; on.back(id); }
// ---------- шаг ----------
function tick(dt) {
  S.t += dt; S.play += dt; const sp = speed(), mu = mult();
  for (const id of S.team) {
    if (paper(id)) { if (K(id).rest) endRest(id); continue; } const k = K(id), t = KENT[id]; if (k.rest) { if ((k.rt -= dt) <= 0) endRest(id); continue; }
    k.p += dt * sp * kSpeed(id) * (k.buf > 0 ? BUFK : 1); k.buf = Math.max(0, k.buf - dt); let n = Math.floor(k.p); k.p -= n;
    if (n) { let m = PAY * RMUL[k.lv] * (t.pay || 1) * mu * n, lucky = 0; if (t.luck && R_() < t.luck * n) { m *= 12; lucky = 1; } gain(m); on.feat(id, m, n, lucky); if (S.hack) S.hack.done += n; }
    if (!(S.sw > 0)) k.en -= dt; if (k.en <= 0) goRest(id);
  }
  gain((prodRate() + subRate()) * dt);
  if (S.sw > 0 && (S.sw -= dt) <= 0) { S.sw = 0; S.swcd = SW.cd; S.swn++; if (S.swn > 1 && !S.sws && !cupSafe() && R_() < SW.ban * (has('ban') ? .5 : 1)) { S.ban = SW.jail; S.bans++; S.noban = 0; on.banned(); } else on.swEnd(); } else if (S.swcd > 0 && !(S.ban > 0)) S.swcd = Math.max(0, S.swcd - dt);
  if (S.ban > 0 && (S.ban -= dt) <= 0) { S.ban = 0; on.unban(); }
  S.boost = Math.max(0, S.boost - dt); S.yc.cd = Math.max(0, S.yc.cd - dt);
  const r0 = cupOn(); cupTick(dt); fsiTick(dt); const h = S.hack; if (h && !(r0 && !cupOn())) { h.t -= dt; if (h.done >= h.need) winHack(); else if (h.t <= 0) { S.hack = null; S.ded++; if (h.tn) { h.fine = Math.min(S.money, nice(h.prize * TN.fine)); S.money -= h.fine; } on.ded(h); } }
}
// ---------- ФСИ ----------
const fsiOpen = () => S.stage >= FSI_ST && S.stage < 5 && !S.fsiN && !S.fsi;
const fsiNeed = () => { const g = S.fsi; return !g ? '' : g.ask != null ? 'ask' : FSI[g.st].w && !g.who ? 'who' : ''; };   // фонд ждёт тебя
const fsiStart = () => { if (!fsiOpen()) return false; S.fsi = { st: 0, t: 0, T: FSI[0].T, who: '', ask: null, back: 0 }; return true; };
function fsiWho(id) { const g = S.fsi; if (fsiNeed() !== 'who' || !K(id)) return false; g.who = id; g.T = FSI[g.st].T / (KENT[id].pen || 1); return true; }
function fsiNext() { const g = S.fsi; g.st++; g.t = 0; g.who = ''; g.ask = null; if (g.st < FSI.length) { g.T = FSI[g.st].T; on.fsi(g.st); return; } const n = S.team.length, m = FSI_PAY * n; S.fsi = null; S.fsiN = n; gain(m); on.fsi('pay', m, n); }
function fsiAnswer(ok) { const g = S.fsi; if (!g || g.ask == null) return; if (ok) return fsiNext(); g.ask = null; g.back = 1; g.t = 0; g.T = FSI_BACK; }
function fsiTick(dt) { const g = S.fsi; if (!g || fsiNeed()) return; if ((g.t += dt) < g.T) return; if (g.st === 1 && !g.back) { g.ask = Math.floor(R_() * 1e6); on.fsi('ask'); } else fsiNext(); }
// ---------- хакатоны ----------
const nice = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1)); return Math.round(n / p) * p; };
const terms = o => { const D = DIFF[o.d], f = featRate(), r = calm(workRate) + calm(prodRate) * .5, z = S.hacks ? D : { ...D, d: .4, T: 45 }; return { need: Math.max(6, Math.round(f * z.T * z.d)), T: z.T, prize: nice(Math.max(60, r * D.T * D.pr * (1 + sum('prize')) * (1 + trait('prize')))), inc: Math.max(.6, calm(workRate) / (has('atomic') ? 2 : 1) / (1 + S.run * .5) * D.inc) }; };
// Торги: цена идёт вниз, соперники отваливаются по одному. g живёт только в окне, в сейв не пишется
const tnMax = o => nice(terms(o).prize * TN.up);
function tnNew(i, who) { const o = S.offers[i]; if (!o || !o.tn || S.hack) return null; const g = { i, max: tnMax(o), p: 1, bl: 0, L: who.map(id => ({ id, fl: TN.fl[0] + R_() * (TN.fl[1] - TN.fl[0]), out: 0 })), last: '' }; tnFoe(g); return g; }
const tnStep = () => TN.st[0] + R_() * (TN.st[1] - TN.st[0]), tnIn = g => g.L.filter(r => !r.out);
function tnFoe(g) { const L = tnIn(g).filter(r => r.fl < g.p - .03); if (!L.length) return tnIn(g).forEach(r => { r.out = 1; }); const r = pk(L); g.p = Math.max(r.fl, g.p - tnStep()); g.last = r.id; g.nx = Math.max(.3, g.p - tnStep()); }
// Дал ниже: кто не тянет, тот вышел. Возвращает, кто вышел
function tnBid(g) { g.p = g.nx; g.last = ''; const was = tnIn(g); was.forEach(r => { if (r.fl >= g.p - .03) r.out = 1; }); const gone = was.filter(r => r.out); if (tnIn(g).length) tnFoe(g); return gone; }
// Блеф один раз за торги: либо все уходят, либо сам себе сбил цену
function tnBluff(g) { if (g.bl) return false; g.bl = 1; if (R_() < TN.bl) { tnIn(g).forEach(r => { r.out = 1; }); return true; } g.nx = Math.max(.3, g.p - TN.blc); tnBid(g); return false; }
const tnPrice = (g, p = g.p) => { const v = g.max * p, q = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2)); return Math.round(v / q) * q; }, tnWon = g => !tnIn(g).length;
function takeHack(i, prize) { const o = S.offers[i]; if (!o || S.hack) return false; const t = terms(o); if (prize) t.prize = prize; S.hack = { ...o, ...t, t: t.T, done: 0 }; S.offers = []; S.hacks++; return true; }
function winHack() {
  const h = S.hack; S.hack = null; S.wins++; cupHack(h); gain(h.prize); const p = { n: h.n, ic: h.ic, inc: h.inc, by: h.h }; S.prod.push(p); S.prod.sort((a, b) => b.inc - a.inc); const out = S.prod.length > ST[S.stage].prod ? S.prod.pop() : null; on.win(h, p, out);
}
// ---------- чемпионат ----------
const cupW = () => CUP_W[S.ch.w], cupP = (f, z = 1) => { const c = S.ch; z *= CUP_ME[c.my][f] || 1; for (const p of c.pk) z *= CUP_P[p][f] || 1; return z; }, cupHas = p => !!S.ch && S.ch.pk.includes(p);
const cupOn = () => !!S.ch && S.ch.on === 1, cupSafe = () => !!S.ch && (cupHas('clau') || (cupOn() && !!cupW().sw));   // Клода не банят
const cupBase = () => CUP_U * cupW().g, cupU = sec => Math.round(cupBase() * sec);
const teamSp = () => S.team.reduce((a, id) => a + kSpeed(id), 0) * speed(), cupRate = () => cupBase() * Math.pow(teamSp() / S.ch.sp, .85) * cupP('k') * (1 + S.ch.pr.vir * CUP_VIR) * (1 - S.ch.pr.sub * CUP_SUBG) * (S.sw > 0 ? cupW().sw || 1 : 1) * (cupFull() ? CUP_FULL : 1);
const cupCap = (l = S.ch.pr.srv) => nice(CUP_CAP * Math.pow(CUP_CAPX, l)), cupFull = () => S.ch.v >= cupCap();
const cupFit = u => { const c = S.ch, room = Math.max(0, cupCap() - c.v); return u <= room ? u : Math.round(room + (u - room) * CUP_FULL); };   // что не влезло в серваки, доходит вчетверо хуже
const cupPay = () => S.ch.on === 1 && S.ch.pay ? S.ch.pay : calm(rate);
const cupAll = () => { const c = S.ch; return [{ id: 'me', v: c.v }, ...Object.keys(CUP_R).filter(r => !c.out.includes(r)).map(id => ({ id, v: c.r[id] }))].sort((a, b) => b.v - a.v); };
const cupPlace = () => cupAll().findIndex(x => x.id === 'me') + 1, cupCut = () => Math.min(cupAll().length, CUP_TO[S.ch.w]);   // ниже этого места вылетают
const cupAdC = i => nice(S.ch.pay * CUP_AD[i].c * cupP('adc') * Math.pow(CUP_ADX, S.ch.ads[i])), cupAdU = i => cupU(CUP_AD[i].u * (cupW().ad || 1) * cupP('ad')), cupHkU = d => cupU(CUP_HK[d] * (cupW().hk || 1) * cupP('hk'));
const cupAdd = u => { if (u > 0) u = cupFit(u); S.ch.v = Math.max(0, S.ch.v + u); return u; };
// свой стартап
const cupPrC = k => nice(cupPay() * CUP_PR[k].c * Math.pow(CUP_PR[k].x, S.ch.pr[k])), cupPrOk = k => !!S.ch && !S.ch.cup && S.ch.pr[k] < CUP_PR[k].max;
function cupPr(k) { const c = S.ch; if (!CUP_PR[k] || !cupPrOk(k) || S.money < cupPrC(k)) return false; const add = k === 'sub' ? nice(calm(rate) * CUP_SUB) : 0; S.money -= cupPrC(k); c.pr[k]++; c.subr += add; return true; }
// соперники: со второго тура, пока идёт тур
const cupFoe = r => cupOn() && S.ch.w > 0 && !!CUP_R[r] && !S.ch.out.includes(r), cupDown = r => (S.ch.dn[r] || 0) > 0;
const cupStC = () => nice(S.ch.pay * CUP_ST.c * Math.pow(CUP_ST.x, S.ch.n.st)), cupStU = r => Math.round(S.ch.r[r] * CUP_ST.k * (cupDown(r) ? 2 : 1)), cupCrC = () => nice(S.ch.pay * CUP_CR.c * Math.pow(CUP_CR.x, S.ch.n.cr));
const cupBuyOk = r => cupFoe(r) && r !== 'eat' && S.ch.w < CUP_W.length - 1 && !S.ch.n.buy, cupBuyC = r => nice(S.ch.pay * (CUP_BUY.a + CUP_BUY.b * Math.min(2, S.ch.r[r] / Math.max(1, S.ch.v))) * Math.pow(CUP_BUY.x, S.ch.bt.length)), cupBuyU = r => Math.round(S.ch.r[r] * CUP_BUY.k);
function cupSteal(r) { const c = S.ch; if (!cupFoe(r) || S.money < cupStC()) return 0; const u = cupStU(r); S.money -= cupStC(); c.n.st++; c.r[r] -= u; return cupAdd(u); }
function cupCrab(r) { const c = S.ch; if (!cupFoe(r) || cupDown(r) || S.money < cupCrC()) return false; S.money -= cupCrC(); c.n.cr++; c.dn[r] = CUP_CR.t; return true; }
function cupBuy(r) { const c = S.ch; if (!cupBuyOk(r) || S.money < cupBuyC(r)) return 0; const u = cupBuyU(r); S.money -= cupBuyC(r); c.n.buy = 1; c.bt.push(r); c.out.push(r); if (cupAll().length <= CUP_TO[c.w]) { c.t = Math.min(c.t, 8); c.ev = []; } return cupAdd(u) || 1; }
const cupX = () => ({ pr: { srv: 0, vir: 0, sub: 0 }, subr: 0, n: { st: 0, cr: 0, buy: 0 }, dn: {}, bt: [], nx: 0 });   // что добавилось позже: старым сейвам дописывается при загрузке
function cupNew(my, nm) { if (S.stage !== 5 || S.ch) return false; const r = {}; Object.keys(CUP_R).forEach((id, i) => { r[id] = Math.round(300 + i * 90 + R_() * 80); }); S.ch = { my, nm, v: 2, w: 0, on: 0, t: 0, sp: 1, pay: 0, ads: [0, 0, 0], ev: [], pk: [], off: [], out: [], r, back: null, tr: 0, pi: 0, cup: 0, dorm: 0, ...cupX() }; S.ch.sp = CUP_SP * Math.pow(Math.max(1, calm(teamSp) / CUP_SP), .7); return true; }
function cupGo() { const c = S.ch; if (!c || c.on || c.cup || c.off.length) return false; const T = cupW().T; Object.assign(c, { on: 1, t: T, pay: calm(rate), ads: [0, 0, 0], ev: [T * .68, T * .34], pi: 0, n: { st: 0, cr: 0, buy: 0 }, dn: {}, nx: CUP_NEWS[0], back: { v: c.v, r: { ...c.r } } }); if (cupSafe() && S.ban > 0) { S.ban = 0; on.unban(); } if (cupW().sw) S.swcd = 0; return true; }
function cupAd(i) { const c = S.ch; if (!cupOn() || !CUP_AD[i] || S.money < cupAdC(i)) return 0; S.money -= cupAdC(i); c.ads[i]++; return cupAdd(cupAdU(i)); }
function cupHack(h) { if (!cupOn()) return; h.u = cupAdd(cupHkU(h.d)); }
function cupTick(dt) {
  if (!cupOn()) return; const c = S.ch, W_ = cupW(), slow = Math.pow(CUP_TRY, c.tr) * cupP('rv'); dt = Math.min(dt, c.t); c.t -= dt; c.v += cupRate() * dt; const fin = c.w === CUP_W.length - 1; let i = 0;
  for (const id in CUP_R) { i++; if (c.out.includes(id)) continue; if (cupDown(id)) { c.dn[id] -= dt; continue; } const w = 1 + .55 * Math.sin(c.t * (.09 + i * .013) + i * 2); let v = cupBase() * CUP_R[id] * (fin ? 1.15 : 1 + c.w * .12) * (1 + .5 * Math.max(0, 1 - c.r[id] / c.v)) * slow * w; if (id === 'eat' && !fin) v = cupBase() * .8 + Math.max(0, c.v * .95 - c.r[id]) / 14; else v += Math.max(0, c.v * CUP_RB.s[c.w] - c.r[id]) / CUP_RB.t[c.w] * slow; c.r[id] += v * dt; }
  const outs = cupAll().length - cupCut(); if (!fin && outs > 0) { const weak = Object.keys(CUP_R).filter(r => !c.out.includes(r)).slice(0, outs).map(r => c.r[r]); c.r.eat = Math.max(c.r.eat, Math.max(...weak) * 1.04); }   // Доедалы доживают до финала всегда
  if ((c.nx -= dt) <= 0) { c.nx = CUP_NEWS[0] + R_() * (CUP_NEWS[1] - CUP_NEWS[0]); const L = Object.keys(CUP_R).filter(r => !c.out.includes(r) && !cupDown(r)); if (L.length && c.t > 12) { const r = pk(L), up = R_() < .4; if (up) { const u = cupU(10 + R_() * 12); c.r[r] += u; on.cup('news', r, u); } else { c.dn[r] = CUP_DOWN; on.cup('news', r, 0); } } }
  if (c.ev.length && c.t <= c.ev[0]) { c.ev.shift(); on.cup('ev'); } if (c.t <= 0) { if (fin) { c.on = 2; c.pi = 0; on.cup('pitch'); } else cupEnd(); }
}
function cupEnd() {
  const c = S.ch, L = cupAll(), n = cupPlace(), cut = cupCut(), all = L.length, fin = c.w === CUP_W.length - 1; c.on = 0; c.t = 0;
  if (n > cut) { c.v = c.back.v; c.r = { ...c.back.r }; c.back = null; c.tr++; S.ded++; return on.cup('ded', n, all); }
  const gone = L.slice(cut).map(x => x.id); c.out.push(...gone); c.tr = 0; c.back = null; if (fin) { c.cup = 1; const m = nice(calm(rate) * 450); gain(m); return on.cup('win', m); }
  c.w++; const F = Object.keys(CUP_P).filter(p => !c.pk.includes(p)); c.off = []; while (c.off.length < 3 && F.length) c.off.push(...F.splice(Math.floor(R_() * F.length), 1)); on.cup('pass', n, gone);
}
function cupPerk(p) { const c = S.ch; if (!c || !c.off.includes(p)) return false; c.off = []; c.pk.push(p); if (p === 'clau' && S.ban > 0) { S.ban = 0; on.unban(); } if (CUP_P[p].cash) gain(nice(calm(rate) * CUP_P[p].cash)); return true; }
// ---------- покупки: одна функция, чтобы цена и условие жили в одном месте ----------
const BUY = {
  seat: () => S.team.length < ST[S.stage].desks ? { c: SEAT[S.team.length] } : null,
  rank: id => { const l = K(id).lv; return l < 5 ? { c: RANKC[l], lock: l >= ST[S.stage].lv } : null; },
  desk: id => { const l = K(id).desk; return l < 4 ? { c: DESKUP[l], lock: l >= ST[S.stage].dl } : null; },
  item: id => S.items[id] ? null : { c: ITEM[id].c, lock: ITEM[id].st > S.stage },
  dept: () => S.dept < depMax() ? { c: DEPT[S.dept].c } : null,
  crab: () => S.crabs <= CRABC.length ? { c: CRABC[S.crabs - 1] } : null,
  kick: () => S.kicks < 6 ? { c: KICKC[S.kicks], lock: S.stage < KICK_ST } : null,
  intro: () => S.stage === 4 && S.intro < 12 ? { c: nice(INTROC * Math.pow(1.6, S.intro)) } : null,
  dorm: () => S.ch && S.ch.cup && !S.ch.dorm ? { c: DORM } : null,
  move: () => S.stage < 4 ? { c: ST[S.stage].move } : null
};
const quote = (k, id) => BUY[k](id), canB = (k, id) => { const q = quote(k, id); return !!q && !q.lock && S.money >= q.c; };
function buy(k, id) {
  if (!canB(k, id)) return false; S.money -= quote(k, id).c;
  if (k === 'seat') { S.team.push(id); S.k[id] = kentNew(); } else if (k === 'rank') K(id).lv++; else if (k === 'desk') K(id).desk++; else if (k === 'item') S.items[id] = 1; else if (k === 'crab') S.crabs++; else if (k === 'kick') S.kicks++; else if (k === 'intro') S.intro++; else if (k === 'dept') S.dept++; else if (k === 'dorm') S.ch.dorm = 1; else if (k === 'move') { S.stage++; if (depMax()) { S.dept++; crew(); } }
  return true;
}
// Новые кенты приходят уже не с нуля: в офис Вкатунов не берут
function kentNew() { return { ...kent0(), lv: Math.min(S.stage, 4), desk: Math.min(3, Math.max(0, S.stage - 1)) }; }
// На сколько вырастет доход от покупки: считаю на копии
function plus(k, id) { const m = S, a = calm(rate); S = { ...m, money: 1e18, team: [...m.team], items: { ...m.items }, k: Object.fromEntries(m.team.map(t => [t, { ...m.k[t] }])) }; const ok = buy(k, id), b = ok ? calm(rate) : a; S = m; return Math.max(0, b - a); }
const swarm = () => { if (S.sw > 0 || S.swcd > 0 || S.ban > 0) return false; S.sw = SW.t + sum('sw'); S.sws = cupSafe() ? 1 : 0; return true; };
