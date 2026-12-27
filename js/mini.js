// Мини-игры. Mini.play(id, cb) → cb(очки 0..1, короткий итог).
'use strict';
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Mini = {
  on: 0, raf: 0, iv: [],
  shell(title, html, onX) { const el = $('#mini'); el.innerHTML = `<div class="game" role="dialog" aria-modal="true" aria-label="${title}"><header><span>${title}</span><b id="mT"></b><button aria-label="Выйти">✕</button></header>${html}</div>`; el.hidden = false; Mini.on = 1; $('header button', el).onclick = onX; return el; },
  close() { Mini.on = 0; cancelAnimationFrame(Mini.raf); Mini.iv.forEach(clearInterval); Mini.iv = []; removeEventListener('keydown', Mini.key); Mini.key = null; $('#mini').hidden = true; $('#mini').innerHTML = ''; },
  keys(f) { Mini.key = f; addEventListener('keydown', f); },
  loop(f) { let l = performance.now(); const g = t => { const dt = Math.max(0, Math.min(.05, (t - l) / 1000)); l = t; if (f(dt) !== false && Mini.on) Mini.raf = requestAnimationFrame(g); }; Mini.raf = requestAnimationFrame(g); },
  play(id, cb) { Mini.cb = cb; ({ run: Mini.run, club: Mini.club })[id](); },
  end(sc, txt) { const f = Mini.cb; Mini.close(); Mini.cb = null; sc = clamp(sc, 0, 1); sc > .5 ? sfx.win() : sfx.pop(); f && f(sc, txt); },

  // ---------- раннер ----------
  run() {
    const w = 230, h = 150, G = 122, D = 30; let t = 0, y = 0, vy = 0, hp = 3, inv = 0, coins = 0, nx = 1.2, ob = [], shake = 0, held = 0, jumps = 0;
    const el = Mini.shell('Успеть на сдачу', `<div class="tbar"><i></i></div><canvas class="fill px" width="${w}" height="${h}"></canvas><div class="opts" style="padding:12px"><button class="btn y big mid" id="jmp">Прыжок</button></div>`, () => fin()), c = $('canvas', el), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const bg = skyCanvas(w, h, 0, 'dusk'), can = new Buf(9, 12, 1, 1); can.map(['.CCCCC.', 'CEEEEEC', 'EYYYYYE', 'EYNYNYE', 'EYYNYYE', 'EYNYNYE', 'EYYYYYE', 'EEEEEEE', 'CEEEEEC', '.CCCCC.'], { C: '#c8d0da', E: AP.b, Y: AP.y, N: AP.n }); can.outline(); const cc = can.canvas();
    const WHO = [['warden', 'ПРОПУСК?'], ['lady', 'АРЕНДА!'], ['prof', 'ЗАЧЁТКУ!'], ['norm', 'СОЗВОН?'], ['gryaz', 'НА АФТЕР?'], ['courier', 'ВАШ ЗАКАЗ'], ['cop', 'СТОЯТЬ']];
    const fin = () => { const s = Math.min(1, t / D); Mini.end(s * .75 + Math.min(.25, coins * .025), t >= D ? `Добежал. Банок по пути: ${coins}.` : `Поймали на ${Math.round(s * 100)}% пути.`); };
    const jump = () => { if (y <= 0 || jumps < 2) { vy = y <= 0 ? 165 : 135; jumps++; held = 1; y = Math.max(y, .1); sfx.tap(); } };
    c.addEventListener('pointerdown', jump); $('#jmp').addEventListener('pointerdown', jump); Mini.keys(e => { if ([' ', 'ArrowUp', 'Enter', 'w', 'ц'].includes(e.key)) { e.preventDefault(); if (!e.repeat) jump(); } });
    Mini.loop(dt => {
      t += dt; const v = 64 + t * 1.3; vy -= 480 * dt; y = Math.max(0, y + vy * dt); if (y <= 0) { vy = 0; jumps = 0; } inv -= dt; shake -= dt; nx -= dt;
      if (nx <= 0) { nx = rnd(1.35, 2.2) - t * .008; const p = pick(WHO); if (Math.random() < .72) ob.push({ x: w + 10, id: p[0], b: Math.random() < .55 ? bubble('', p[1], '', 70) : null }); const k = Math.floor(rnd(1, 4)), cy = rnd(24, 52); for (let i = 0; i < k; i++) ob.push({ x: w + 34 + i * 13, c: 1, y: cy }); }
      for (const o of ob) { o.x -= v * dt; if (o.dead) continue; const dx = Math.abs(o.x - 44); if (o.c) { if (dx < 11 && Math.abs(o.y - (y + 12)) < 15) { o.dead = 1; coins++; sfx.coin(); } } else if (dx < 9 && y < 15 && inv <= 0) { hp--; inv = 1.1; shake = .3; sfx.bad(); if (hp <= 0) { fin(); return false; } } } ob = ob.filter(o => o.x > -40 && !(o.c && o.dead));
      const sx = shake > 0 ? Math.round(rnd(-2, 2)) : 0; x.setTransform(1, 0, 0, 1, sx, 0); x.drawImage(bg, 0, -20); x.fillStyle = '#5a2030'; x.fillRect(-4, G, w + 8, h); x.fillStyle = '#ffe9cf'; for (let i = 0; i < 9; i++) x.fillRect(Math.round(w - ((t * v * .8 + i * 30) % (w + 30))), G + 12, 14, 2); x.fillStyle = '#7a3040'; x.fillRect(-4, G, w + 8, 2);
      for (const o of ob) { if (o.c) x.drawImage(cc, Math.round(o.x - 4), Math.round(G - o.y - 6 + Math.sin(t * 6 + o.x * .1) * 2)); else { const s = charSprite(o.id, Math.floor(t * 6) % 4 + 1, { flip: true }); x.drawImage(s.c, Math.round(o.x - s.ax), G + 1 - s.ay); if (o.b) x.drawImage(o.b, Math.round(o.x - o.b.width / 2), G - 28 - o.b.height); } }
      if (inv <= 0 || Math.floor(t * 14) % 2) { const s = charSprite('hero', y > 0 ? 1 : 1 + Math.floor(t * 10) % 4, { up: y > 0 }); x.drawImage(s.c, 44 - s.ax, Math.round(G + 1 - s.ay - y)); }
      for (let i = 0; i < 3; i++) { x.fillStyle = i < hp ? '#ff5a7a' : '#4a2030'; x.fillRect(6 + i * 11, 7, 3, 3); x.fillRect(10 + i * 11, 7, 3, 3); x.fillRect(6 + i * 11, 9, 7, 3); x.fillRect(8 + i * 11, 12, 3, 2); }
      $('#mT').textContent = mmss(D - t); $('.tbar i', el).style.width = Math.min(100, t / D * 100) + '%'; if (t >= D) { fin(); return false; }
    });
  },

  // ---------- клуб ----------
  club() {
    const w = 210, h = 170, D = 26, HY = 146; let t = -1, hit = 0, tot = 0, N = [], gz = null, shoo = 0, fail = 0, fl = [0, 0, 0], txt = { s: 'ЖМИ, КОГДА ПЛИТКА В РАМКЕ', t: 2.4, l: 1 }; const bpm = .54;
    for (let b = 1.5; b * bpm < D - 1.5; b += pick([1, 1, 1, .5])) N.push({ t: b * bpm + 1, l: Math.floor(Math.random() * 3) }); tot = N.length;
    const el = Mini.shell('Клуб в Китай-городе', `<div class="tbar"><i></i></div><div style="position:relative"><canvas class="fill px" width="${w}" height="${h}"></canvas></div>`, () => fin()), c = $('canvas', el), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const fin = () => { const s = hit / tot; Mini.end(s - fail * .2, `В бит: ${hit} из ${tot}. ` + (fail ? 'Искал серьёзку, нашёл грязнульку.' : shoo ? 'Грязнулька отшита. Дедлайн важнее.' : 'Ушёл как взрослый.')); };
    const press = l => { fl[l] = .15; const n = N.filter(n => !n.d && n.l === l && Math.abs(n.t - t) < .17).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (n) { n.d = 1; hit++; const p = Math.abs(n.t - t) < .07; txt = { s: p ? 'В БИТ!' : 'ОК', t: .35, l }; beep([330, 415, 494][l], .1, 'square', .05); } else beep(110, .05, 'sawtooth', .025); };
    c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); press(clamp(Math.floor((e.clientX - r.left) / r.width * 3), 0, 2)); }); Mini.keys(e => { const l = { ArrowLeft: 0, a: 0, ф: 0, 1: 0, ArrowDown: 1, s: 1, ы: 1, 2: 1, ArrowRight: 2, d: 2, в: 2, 3: 2 }[e.key]; if (l !== undefined) { e.preventDefault(); if (!e.repeat) press(l); } });
    const grz = () => { const d = document.createElement('div'); d.className = 'shoo'; const f = portrait('gryaz', { bust: 1 }); f.style.width = f.width * 2.4 + 'px'; d.append(f); d.insertAdjacentHTML('beforeend', `<div style="flex:1"><b>Грязнулька</b><div>${pick(['Поехали на афтер', 'Какой ещё дедлайн', 'Ты айтишник? Почини мне айфон'])}</div></div><button class="btn y">У меня деплой</button>`); $('canvas.fill', el).parentElement.append(d); gz = { d, t: 4.5 }; $('button', d).onclick = () => { shoo++; d.remove(); gz = null; sfx.coin(); txt = { s: 'МУЖИК', t: .9, l: 1 }; }; };
    let bt = -1, g1 = 8, g2 = 17; const cs = ['#ff3d6a', '#ffd23f', '#2aa198'], DN = ['alt', 'vibe', 'hero', 'smoke', 'vc3'];
    Mini.loop(dt => {
      t += dt; const b = Math.floor(t / bpm); if (b !== bt && t > 0) { bt = b; beep(62, .12, 'sine', .2, 40); if (b % 2) beep(1800, .03, 'square', .012); if (b % 4 === 2) beep([196, 233, 175][Math.floor(b / 4) % 3], .2, 'sawtooth', .025); }
      if (t > g1) { g1 = 99; grz(); } if (t > g2) { g2 = 99; if (!gz) grz(); } if (gz && (gz.t -= dt) <= 0) { gz.d.remove(); gz = null; fail++; sfx.bad(); txt = { s: 'ПРОПАЛ ВЕЧЕР', t: 1, l: 1 }; }
      const pu = 1 - (((t / bpm) % 1) + 1) % 1; x.fillStyle = '#2a0c22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { x.fillStyle = cs[(i + b + 9) % 3]; x.globalAlpha = .12 + pu * .22; x.beginPath(); const a = Math.sin(t * 1.4 + i) * 40; x.moveTo(20 + i * 42, 0); x.lineTo(i * 42 + a, 74); x.lineTo(40 + i * 42 + a, 74); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#4a1436'; x.fillRect(0, 62, w, 12); for (let i = 0; i < 14; i++) { x.fillStyle = (i + b) % 2 ? '#7a1f52' : '#a82a5e'; x.fillRect(i * 15, 66, 15, 8); }
      DN.forEach((id, i) => { const s = charSprite(id, (b + i) % 2 ? 1 : 3, { flip: (b + i) % 4 < 2, up: (b + i) % 4 === 0 }); x.drawImage(s.c, 24 + i * 40 - s.ax, 70 - s.ay - Math.round(pu * 4)); });
      for (let l = 0; l < 3; l++) { fl[l] -= dt; x.fillStyle = fl[l] > 0 ? '#6a2448' : l % 2 ? '#3a1230' : '#34102b'; x.fillRect(l * 70 + 1, 76, 68, h); x.fillStyle = cs[l]; x.globalAlpha = fl[l] > 0 ? 1 : .55; x.fillRect(l * 70 + 12, HY - 6, 46, 12); x.fillStyle = '#2a0c22'; x.fillRect(l * 70 + 14, HY - 4, 42, 8); x.globalAlpha = 1; }
      for (const n of N) { if (n.d) continue; const y = HY - (n.t - t) * 62; if (y < 72 || y > h + 8) continue; x.fillStyle = INK; x.fillRect(n.l * 70 + 15, Math.round(y) - 5, 40, 10); x.fillStyle = n.t < t - .17 ? '#6a5060' : cs[n.l]; x.fillRect(n.l * 70 + 16, Math.round(y) - 4, 38, 8); x.fillStyle = '#fff6e6'; x.fillRect(n.l * 70 + 18, Math.round(y) - 3, 20, 2); }
      if (txt) { txt.t -= dt; const s = textSprite(txt.s, '#fff6e6', INK); x.drawImage(s, Math.round(clamp(txt.l * 70 + 35 - s.width / 2, 2, w - s.width - 2)), HY - 28); if (txt.t <= 0) txt = null; }
      $('#mT').textContent = hit; $('.tbar i', el).style.width = Math.max(0, t / D * 100) + '%'; if (t >= D) { fin(); return false; }
    });
  }
};
