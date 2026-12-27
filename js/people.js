// Люди и крабик. Каждый человек собран из слоёв: лицо, причёска, одежда, ноги, то, что в руках.
'use strict';
const FACE = ['..............', '...BBBBBBBB...', '..BBBBBBBBBB..', '.BBBBBBBBBBBB.', '.BBBBBBBBBBBB.', '.BBBBBBBBBBBB.', 'BBBWEBBBBWEBBB', 'BBBEEBBBBEEBBB', '.BPBBBBBBBBPB.', '.BBBBBMMBBBBB.', '..BBBBBBBBBB..'];
// [строки, сдвиг x, сдвиг y]. A основной цвет волос, C тёмный, D акцент
const HAIR = {
  messy: [['....AA..AA.A..', '..AAAAAAAAAAA.', '.AAAAAAAAAAAA.', 'AAAAAACAAAAAAA', 'AAACAAAAACAAAA', 'AAAA.AAA.AAAAA', 'AA....A...A.AA', 'A............A'], 0, -1],
  broccoli: [['...AAA.AAAA...', '..ADAAADAAAA..', '.AAAACAAACADA.', 'AADAAAAADAAAAA', 'AACAADAACAAACA', 'AAAAACAAAADAAA', '.ACAAAACAAACA.', '..AA.AA.AA.A..'], 0, -3],
  buzz: [['...CCCCCCCC...', '..CCCCCCCCCC..', '.CCCCCCCCCCCC.', '.CCCBBBBBBCCC.', '.C..........C.'], 0, 0],
  cap: [['...AAAAAAAA...', '..AAAADDAAAA..', '.AAAADDDDAAAA.', '.AAAAADDAAAAA.', 'CCCCCCCCCCCCCC', '.CCCCCCCCCCCC.', 'HH..........HH'], 0, -1],
  bald: [['..............', '..............', '....WW........', 'C............C', 'CC..........CC', 'CC..........CC'], 0, 0],
  split: [['....AAADDD....', '..AAAAADDDDD..', '.AAAAAADDDDDD.', 'AAAAAAADDDDDDD', 'AAAAAAADDDDDDD', 'AAAAAAADDDDDDD', 'AAA.A....D.DDD', 'AA..........DD', 'AA..........DD', 'AA..........DD', 'AA..........DD', 'AA..........DD', 'AA..........DD', '.A..........D.'], 0, -1],
  bowl: [['...AAAAAAAA...', '..AAAAAAAAAA..', '.AAAADDAAAAAA.', 'AAAAAAAAAAAAAA', 'AAAAAAAAAAAAAA', 'AAAAAAAAAAAAAA', 'A............A'], 0, -1],
  bun: [['.....AAAA.....', '....AADAAA....', '.....AAAA.....', '...AAAAAAAA...', '..AADAAADAAA..', '.AAAAAAAAAAAA.', '.AA........AA.', 'A............A'], 0, -4],
  curls: [['...AA.AA.AA...', '..AADAADAADA..', '.ADAAAAAAAADA.', 'AAAADAADAADAAA', 'ADAAAAAAAAAADA', 'AAA.AA..AA.AAA', 'AAD........DAA', 'AAA........AAA', '.A..........A.'], 0, -2],
  slick: [['....AAAAAAA...', '..AAAAAAAAAAA.', '.AADAADAADAAA.', 'AAAAAAAAAAAAAA', 'AAAAA......AAA', 'A............A'], 0, -1],
  greasy: [['...AAAAAAAA...', '..AAAAAAAAAA..', '.AAAAACCAAAAA.', 'AAAAAC..CAAAAA', 'AAAA......AAAA', 'AAA........AAA', 'AA..........AA', 'AA..........AA', '.A..........A.'], 0, -1],
  wild: [['.A..A.AA..A.A.', '.AAAAAAAAAAAA.', 'AADAAAAADAAAAA', 'AAAAAADAAAAADA', 'ADAAAAAAAAAAAA', 'AAAA.ADA.AAAAA', 'AA....A....AAA', 'DA..........AA', 'AA..........AD', 'AA..........AA', '.A..........A.'], 0, -2],
  beanie: [['...AAAAAAAA...', '..AAAAAAAAAA..', '.AAAAAAAAAAAA.', '.AADAAAADAAAA.', 'CCCCCCCCCCCCCC', 'CCCCCCCCCCCCCC', 'H............H'], 0, -2],
  neat: [['....AAAAAAA...', '..AAAAAAAAAA..', '.AAAAAAAAAAAA.', 'AAADAAAAAAAAAA', 'AAAA..AAAAAAAA', 'AA........AAAA', 'A............A'], 0, -1]
};
// Каре с густой чёлкой до глаз и маленький клоунский колпак набок
HAIR.clown = [['.........q....', '........qqq...', '........LLH...', '.......LLHHH..', '...AAAAWWWWWW.', '..AAADAAAAAAA.', '.AAADDAAAADAAA', 'AAAADAAAAAAAAA', 'AAAAAAAAAAAAAA', 'AAAAAAAAAAAAAA', 'AAAAAAAAAAAAAA', 'AA..........AA', 'AA..........AA', 'AA..........AA', 'AA..........AA', 'AAC........CAA', 'ACA........ACA', '.AA........AA.'], 0, -5];
HAIR.ears = [['..AAA....AAA..', '..APA....APA..', '..APA....APA..', '..APA....APA..', '..APA....APA..', '...AAA..AAA...', '..AAAAAAAAAA..', '.AAAAAAAAAAAA.'], 0, -7];
const EXTRA = {
  nose: [['...qq....qq...', '..............', '......rr......', '...q..rr..q...'], 0, 5],
  // сонные глаза: голубые веки до половины, румянец и красный нос
  sleepy: [['..uuu....uuu..', '...EE.rr.EE...', '...WE.rr.WE...', '..PPB....BPP..'], 0, 6],
  phones: [['..DDDDDDDDDD..', '.D..........D.', 'D............D', '..............', '..............', '..............', 'DD..........DD', 'DD..........DD', 'DD..........DD'], 0, -1],
  specs: [['.KKKKKKKKKKKK.', '.KwwKK..KKwwK.', '.KwwKK..KKwwK.'], 0, 5], shades: [['KKKKKKKKKKKKKK', '.KKwKKKKKKwKK.', '..KKKK..KKKK..'], 0, 5],
  beard: [['.C..........C.', '.CCCCCCCCCCCC.', '..CCCCMMCCCC..', '...CCCCCCCC...', '....CCCCCC....'], 0, 8], stache: [['..............', '...CCCCCCCC...', '...CC.MM.CC...'], 0, 8],
  lashes: [['.KK......KK...', '..KK....KK....'], 0, 5], choker: [['....KKKKKK....'], 0, 11], airpods: [['W............W', 'W............W'], 0, 8]
};
const BODY = {
  hoodie: ['..HHHHHH..', '.HHHLLHHH.', 'HHHLHHLHHH', 'HhHHHHHHhH', 'HhHHHHHHhH', 'BhHhhhhHhB'], tee: ['..HHBBHH..', '.HHHHHHHH.', 'HHHHLLHHHH', 'BHHLLLLHHB', 'BHHHLLHHHB', 'B.HhhhhH.B'],
  tank: ['.BBHBBHBB.', 'BBBHHHHBBB', 'BBHHLLHHBB', 'BbHHHHHHbB', 'Bb.HHHH.bB', 'B..hhhh..B'], suit: ['..HHWWHH..', '.HHHLLHHH.', 'HHHWLLWHHH', 'HhHHLLHHhH', 'HhHHHHHHhH', 'BhHhhhhHhB'],
  vest: ['..HWWWWH..', '.WHHWWHHW.', 'WWHHhHHHWW', 'WUHHhHLHUW', 'WUHHhHHHUW', 'BUHhhhhHUB'], belly: ['..HHHHHH..', '.BHHHHHHB.', 'BBHLHHLHBB', 'BHHHHHHHHB', 'BHHHHHHHHB', 'B.BBBBBB.B'],
  ruff: ['.UUUUUUUU.', 'WWUWWWWUWW', 'HUHUHHUHUH', 'HhLHHHHLhH', 'HhHHLLHHhH', 'BLHHHHHHLB'],
  robe: ['..HHWWHH..', '.HHLHHLHH.', 'HLHHHHHHLH', 'HhHLHHLHhH', 'BhHHHHHHhB', '.HLHHHHLH.']
};
const LEG = [['..TTTTTT..', '..TT..TT..', '..TT..TT..', '..SS..SS..'], ['..TTTTTT..', '..TTT.TTt.', '.TT....tt.', 'SS.....ss.'], ['..TTTTTT..', '...TTtt...', '...TTt....', '...SSS....'], ['..TTTTTT..', '.tTT.TTT..', '.tt....TT.', '.ss.....SS'], ['..TTTTTT..', '...ttTT...', '....tTT...', '....SSS...']];
const HOLD = {
  can: [['.WW', 'LDL', 'LNL', 'LDL', '.WW'], { D: '#3f86d0', W: '#c8d0da', L: '#f2e02c', N: '#1c2a5e' }], phone: [['KKKK', 'KwwK', 'KwRK', 'KwwK', 'KKKK'], { K: '#1c1118', w: '#7fd0ff', R: '#ff5a7a' }],
  pizza: [['KKKKKKKKKKKK', 'WWWWRRRRWWWW', 'WWWWWWWWWWWW'], { K: '#c98a4b', W: '#e0ab6a', R: '#e5262d' }], laptop: [['.SSSSSS.', '.SKKKKS.', '.SKGKKS.', 'SSSSSSSS'], { S: '#c8d0da', K: '#1c2a3a', G: '#5fe08a' }],
  mug: [['WWW.', 'WWWW', 'WWWW', 'WWW.'], { W: '#fff6e6' }], money: [['GGGGG', 'GgLgG', 'GGGGG'], { G: '#3f9a4f', g: '#8fd89a', L: '#e8ffd8' }], paper: [['WWWW', 'WKKW', 'WWWW', 'WKWW'], { W: '#fffaf0', K: '#8a7a6a' }]
};
const SK = ['#ffd9b0', '#f4c08e', '#ffe4c8', '#d99a68', '#fff6f2'];
const PB = { E: '#1c1118', W: '#ffffff', M: '#a8504a', P: '#ff9f94', S: '#f4f0ea', T: '#2f3a5c', L: '#fff0d8', K: '#1c1118', w: '#cfeaff', D: '#ffd23f', U: '#c8d0dc', q: '#3f8cff', r: '#ff2f45', u: '#8ab8ff' };
const CH = {
  hero: { n: 'Ты', hair: 'messy', A: '#5a3420', C: '#3f2214', body: 'hoodie', H: '#e5262d', x: ['phones'], D: '#ffd23f' },
  vibe: { hair: 'broccoli', A: '#b8763a', C: '#8a5224', D: '#dba05a', body: 'hoodie', H: '#2aa198', L: '#d8fff4', x: ['airpods'] },
  olymp: { hair: 'bowl', A: '#2b2030', D: '#4a3a54', body: 'tee', H: '#fff0d8', L: '#2f7de1', x: ['specs'], T: '#5a6a80' },
  gym: { hair: 'buzz', C: '#4a3020', skin: 1, body: 'tank', H: '#1c1c28', L: '#e5262d', T: '#4a5268' },
  crypto: { hair: 'cap', A: '#ff8a1f', C: '#c9620c', D: '#fff6e6', body: 'hoodie', H: '#33284a', L: '#ff8a1f', x: ['shades'] },
  dota: { hair: 'greasy', A: '#3a2a22', C: '#241812', skin: 2, body: 'tee', H: '#4a2a68', L: '#e5262d', x: ['phones'], D: '#e5262d', T: '#1c1c28' },
  sigma: { hair: 'slick', A: '#e0c070', D: '#fff0b0', body: 'suit', H: '#23283a', L: '#e5262d', x: ['shades'], T: '#23283a', S: '#1c1118' },
  alt: { hair: 'split', A: '#1c1420', D: '#ff4a8a', skin: 2, body: 'hoodie', H: '#1f1b2b', L: '#ff4a8a', x: ['lashes'], T: '#59506b', S: '#1c1118' },
  skuf: { hair: 'bald', C: '#7a6a5a', skin: 1, body: 'belly', H: '#e8edf4', L: '#c9b8a0', x: ['stache'], T: '#3a4a78', S: '#7a5030' },
  smoke: { hair: 'bun', A: '#2b1a16', D: '#5a3a2a', C: '#2b1a16', skin: 1, body: 'tee', H: '#c8a040', L: '#1c1118', x: ['beard'], T: '#3f5a3a' },
  norm: { hair: 'neat', A: '#8a6038', D: '#b88a58', body: 'vest', H: '#3f5a8a', W: '#e8edf4', L: '#ffd23f', T: '#b8a080' },
  drill: { hair: 'beanie', A: '#1c1c28', D: '#3a3a4c', C: '#2f2f40', skin: 3, body: 'hoodie', H: '#5a6274', L: '#e8edf4', T: '#1c1c28' },
  gryaz: { hair: 'wild', A: '#e84a9a', D: '#ffa0cc', skin: 2, body: 'tee', H: '#1c1118', L: '#ff4a8a', x: ['lashes'], T: '#59203f', S: '#ff4a8a' },
  prof: { hair: 'curls', A: '#d8d4cc', D: '#fffaf0', skin: 0, body: 'suit', H: '#6a5238', L: '#2f7a4a', x: ['specs'], T: '#4a3a28', S: '#2b1a16' },
  warden: { hair: 'bun', A: '#8a4a2a', D: '#c07848', body: 'robe', H: '#3a5078', L: '#ffd23f', T: '#25344f', S: '#7a5030' },
  lady: { hair: 'curls', A: '#9a5ac2', D: '#c890e0', skin: 2, body: 'robe', H: '#d8324a', L: '#ffb0b8', x: ['specs'], T: '#523a70', S: '#ff9db0' },
  vc: { hair: 'slick', A: '#4a4a54', D: '#8a8a98', body: 'vest', H: '#4a5a4a', W: '#dfe8f4', L: '#ff7a1f', T: '#8a7a5a', S: '#c8d0da' },
  vc2: { hair: 'neat', A: '#1c1420', D: '#3a3040', skin: 3, body: 'vest', H: '#23283a', W: '#fff0d8', L: '#ff7a1f', x: ['specs'], T: '#3a4a78' },
  vc3: { hair: 'split', A: '#e8c070', D: '#e8c070', body: 'suit', H: '#ff7a1f', L: '#fff6e6', T: '#5a3a28' },
  cop: { hair: 'cap', A: '#25344f', C: '#151f33', D: '#ffd23f', body: 'suit', H: '#3a5078', L: '#25344f', T: '#25344f', S: '#1c1118' },
  // соседи из 671-й и соперники на чемпионате
  clown: { hair: 'clown', A: '#4a2a22', C: '#331a16', D: '#74463a', skin: 4, body: 'ruff', H: '#7a3ac2', W: '#ffffff', L: '#ffd23f', x: ['sleepy'], T: '#ff8a1f', S: '#e5262d' },
  bunny: { hair: 'ears', A: '#f4f0ea', D: '#ffffff', C: '#c8c0b8', skin: 4, body: 'hoodie', H: '#ff5a8a', L: '#ffd23f', x: ['nose'], T: '#3a4a78' },
  bari: { hair: 'beanie', A: '#2f7a5a', D: '#5aa884', C: '#1f5a40', body: 'vest', H: '#5a3a22', W: '#fff6e6', L: '#8fd89a', x: ['stache'], T: '#23283a' },
  toastm: { hair: 'wild', A: '#e07a2a', D: '#ffb05a', skin: 2, body: 'tee', H: '#ffd23f', L: '#8a4a20', x: ['specs'], T: '#5a3a28' },
  guru: { hair: 'bun', A: '#e8e4dc', D: '#ffffff', C: '#d8d4cc', skin: 1, body: 'robe', H: '#ff9a3d', L: '#ffe27a', x: ['beard'], T: '#d87a20', S: '#8a5224' },
  black: { hair: 'beanie', A: '#16161e', D: '#2b2b38', C: '#0c0c12', skin: 2, body: 'suit', H: '#16161e', W: '#3a3a48', L: '#16161e', x: ['shades'], T: '#16161e', S: '#0c0c12' },
  major: { hair: 'slick', A: '#f0d890', D: '#fff6c8', skin: 0, body: 'vest', H: '#ffb0c8', W: '#e8f4ff', L: '#2f7de1', x: ['airpods'], T: '#f0e4d0', S: '#8a5a3a' },
  // сотрудники: по трое на отдел, номер как в DEPT
  st0: { hair: 'messy', A: '#2b2030', C: '#1c1420', skin: 2, body: 'tee', H: '#7fd08a', L: '#1c1118', x: ['specs'], T: '#3a4a78' },
  st1: { hair: 'bowl', A: '#a8642c', D: '#d08a4a', body: 'hoodie', H: '#8a5cc2', L: '#ffd23f', x: ['phones'], T: '#2f3a5c' },
  st2: { hair: 'curls', A: '#5a3420', D: '#8a5a38', skin: 3, body: 'hoodie', H: '#ff9a3d', L: '#fff6e6', T: '#3a4152' },
  st3: { hair: 'slick', A: '#3f2214', D: '#6a4028', body: 'suit', H: '#2f4a8a', L: '#e5262d', x: ['airpods'], T: '#25344f', S: '#1c1118' },
  st4: { hair: 'neat', A: '#e0c070', D: '#fff0b0', skin: 1, body: 'suit', H: '#5a6274', L: '#ffd23f', x: ['airpods'], T: '#3a4152', S: '#1c1118' },
  st5: { hair: 'split', A: '#8a3a22', D: '#a84a2c', skin: 2, body: 'suit', H: '#b0325a', L: '#fff0d8', x: ['lashes'], T: '#2b2030', S: '#1c1118' },
  st6: { hair: 'bun', A: '#d8a050', D: '#f4cc80', skin: 2, body: 'vest', H: '#d86a8a', W: '#fff6e6', L: '#ffd23f', x: ['lashes'], T: '#59506b' },
  st7: { hair: 'curls', A: '#2b1a16', D: '#5a3a2c', skin: 3, body: 'tee', H: '#2aa198', L: '#fff6e6', x: ['specs', 'lashes'], T: '#3a4a78' },
  st8: { hair: 'split', A: '#e0602a', D: '#f08040', body: 'vest', H: '#4a7a5a', W: '#fff0d8', L: '#ffd23f', x: ['lashes'], T: '#4a3a28' },
  st9: { hair: 'bald', C: '#4a3020', skin: 1, body: 'vest', H: '#3a5078', W: '#dfe8f4', L: '#e5262d', x: ['beard'], T: '#2b2f3f', S: '#1c1118' },
  st10: { hair: 'neat', A: '#3a2a22', D: '#6a4a38', skin: 1, body: 'vest', H: '#7a5ac2', W: '#fff6e6', L: '#ffd23f', x: ['shades'], T: '#8a7a5a' },
  st11: { hair: 'slick', A: '#a8a4ac', D: '#d8d4dc', body: 'suit', H: '#23283a', L: '#e5262d', x: ['stache'], T: '#23283a', S: '#1c1118' },
  courier: { hair: 'cap', A: '#ffd23f', C: '#c98a00', D: '#1c1118', skin: 3, body: 'hoodie', H: '#ffd23f', L: '#1c1118', T: '#1c1c28' }
};
// Клодовский крабик
const CRAB = {
  a: ['..AAAAAAAAAAAA..', '..AAAAAAAAAAAA..', '..AAEAAAAAAEAA..', '..AAEAAAAAAEAA..', 'AAAAAAAAAAAAAAAA', 'AAAAAAAAAAAAAAAA', '..AAAAAAAAAAAA..', '..aaaaaaaaaaaa..'],
  up: ['AA............AA', 'AAAAAAAAAAAAAAAA', '..AAEAAAAAAEAA..', '..AAEAAAAAAEAA..', '..AAAAAAAAAAAA..', '..AAAAAAAAAAAA..', '..AAAAAAAAAAAA..', '..aaaaaaaaaaaa..'],
  legs: [['...A.A....A.A...', '...A.A....A.A...'], ['...A.A....A.A...', '..A...A..A...A..'], ['....AA....AA....', '....A.A..A.A....']],
  P: { A: '#d97757', a: '#b85a3c', E: '#1c1118', W: '#fff6e6' }
};
function buildCrab(f = 0, o = {}) {
  const B = new Buf(o.cage ? 26 : 22, 20, 3, 7), P = o.off ? { A: '#a89a94', a: '#8a7c76', E: '#1c1118' } : o.back ? { ...CRAB.P, E: CRAB.P.A } : CRAB.P; let m = o.up ? CRAB.up : CRAB.a;
  if (o.blink || o.off) m = m.map((r, i) => i === (2) ? r.replace(/E/g, 'A') : r); const y = o.bob ? 1 : 0; B.map(m, P, 0, y); B.map(CRAB.legs[f % 3], P, 0, 8); if (y) B.rect(2, 0, 12, 1, null);
  if (o.hat) B.map(['...RR....', '..RRRR...', '.RRRRRRW.'], { R: '#e5262d', W: '#ffffff' }, 4, -3);
  if (o.hold) { const h = HOLD[o.hold]; B.map(h[0], h[1], 4, 4); }
  B.outline(); if (o.cage) { for (let x = -2; x <= 18; x += 4) B.rect(x, -5, 1, 16, '#5a6678'); B.rect(-2, -6, 21, 2, '#3a4152'); B.rect(-2, 10, 21, 2, '#3a4152'); }
  const s = B.sprite(); s.ax = s.ox + 8; s.ay = s.oy + 10; return s;
}
// Винчи: белый фокстерьер, морда пополам. f: 0 стоит, 1 и 2 шаги, 3 сидит, 4 спит. o: blink, talk (гавкает), up (хвост в другую сторону)
const DOG = {
  P: { W: '#fdf6ea', w: '#d8cab8', R: '#a4501f', r: '#6b2f17', K: '#2f1d1a', E: '#1c1118', P: '#ff7f86' },
  head: ['KK......KK', 'KKRRRWWKKK', '.KRRRWWRRK', '.RRRRWWWR.', '.RERRWWEW.', '.rRRRWWWW.', '..rRRWWW..', '..wrEEWW..', '...WEEW...', '...wWWw...'],
  body: ['WWWWWWWWWW.', 'WWWWWWWWWWW', 'WWWWWWWWRRW', 'WWWWWWWWWRW', 'wWWWWWWWWWw', '.wwwwwwwww.'],
  legs: [['.WW.....WW.', '.WW.....WW.', '.ww.....ww.'], ['WW.....WW..', 'WW......WW.', '.ww......ww'], ['..WW...WW..', '..WW..WW...', '.ww...ww...']],
  sit: ['..WWWWWW..', '.WWWWWWRR.', '.WWWWWWRW.', 'WWWWWWWWWW', 'WWwWWWWwWW', 'WWwWwwWwWW', 'wwWWwwWWww'],
  zz: ['....WWWWWWW...', '..WWWWWWWWWWW.', '.WWWWWWWWWWWWW', '.WWWWWWWWWWWWW', '.wWWWWWWWWWWWw', '..wwwwwwwwwww.']
};
function buildDog(f = 0, o = {}) {
  const B = new Buf(26, 26, 5, 7), P = DOG.P; let hx = 7, hy = 0; const h = DOG.head.map((r, i) => i === 4 && (o.blink || f === 4) ? '.RrRRWWwW.' : r);
  if (f < 3) { B.map(DOG.body, P, 1, 6); B.map(DOG.legs[f], P, 1, 12); const t = o.up ? 0 : -1; B.rect(1 + t, 4, 2, 3, P.W); B.rect(1 + t * 2, 2, 2, 2, P.W); if (f === 2) hy = 1; }
  else if (f === 3) { hx = 2; B.rect(o.up ? 12 : 13, 9, 2, 3, P.W); B.rect(10, 12, 3, 2, P.W); B.map(DOG.sit, P, 2, 8); }
  else { hx = 0; hy = 5; B.map(DOG.zz, P, 1, 9); B.rect(13, 8, 2, 3, P.W); }
  B.map(h, P, hx, hy); if (o.talk && f < 4) { B.rect(hx + 4, hy + 9, 2, 2, P.P); }
  B.outline(); const s = B.sprite(); s.ax = s.ox + (f < 3 ? 8 : 7); s.ay = s.oy + 15; return s;
}
// Золотая плашка MVP: висит над Клодом в комнате и на картинке для чата
let _mvp; const mvpTag = () => { if (_mvp) return _mvp; const w = textW('MVP') + 6, B = new Buf(w + 2, 14, 1, 1); B.rect(0, 0, w, 9, '#ffd23f'); B.rect(0, 0, w, 1, '#fff6c8'); B.rect(0, 8, w, 1, '#e59a1a'); B.rect(Math.floor(w / 2) - 1, 9, 3, 1, '#e59a1a'); B.set(Math.floor(w / 2), 10, '#e59a1a'); drawText(B, 'MVP', 3, 2, '#1c1118'); B.outline(); return _mvp = B.canvas(); };
// pose: 0 стоит, 1..4 шаги, 5 сидит; o: back, blink, hold, up (рука вверх)
function buildChar(id, pose = 0, o = {}) {
  if (id === 'claude') return buildCrab(pose, o); if (id === 'vinci') return buildDog(pose, o);
  const C = CH[id], sk = SK[C.skin || 0], P = { ...PB, ...C, B: sk, b: dark(sk, .18), h: dark(C.H, .32), t: dark(C.T || PB.T, .35), s: dark(C.S || PB.S, .3) }, B = new Buf(28, 38, 7, 9); P.C = C.C || dark(C.A || '#3a2a22', .3); P.A = C.A || P.C;
  if (pose < 5) B.map(LEG[pose], P, 2, 17); const bd = BODY[C.body]; B.map(o.back ? bd.map(r => r.replace(/[LWU]/g, 'H').replace(/(..)BB(..)/, '$1HH$2')) : bd, P, 2, 11);
  if (pose === 1 || pose === 3) { const r = pose === 1; B.set(r ? 2 : 11, 16, P.h); B.set(r ? 1 : 12, 15, P.B); B.set(r ? 12 : 1, 14, P.H); }
  const hr = HAIR[C.hair];
  if (o.back) { const hc = C.hair === 'bald' ? P.B : C.hair === 'buzz' ? P.C : P.A; B.map(FACE.map(r => r.replace(/[EWPM]/g, 'B')), { B: P.B }, 0, 0); for (let y = 1; y < 9; y++) for (let x = 1; x < 13; x++) if (FACE[y][x] !== '.') B.set(x, y, y > 7 && C.hair !== 'split' ? P.C : hc); B.map(hr[0].map(r => r.replace(/[BW]/g, 'C')), P, hr[1], hr[2]); if (C.x && C.x.includes('phones')) B.map(EXTRA.phones[0], P, 0, -1); }
  else {
    B.map(FACE, P, 0, 0); if (o.blink) for (const x of [3, 4, 9, 10]) { B.set(x, 6, P.B); B.set(x, 7, x === 3 || x === 9 ? P.E : P.E); }
    if (o.talk) { B.set(6, 9, '#7a2a2a'); B.set(7, 9, '#7a2a2a'); B.set(6, 10, '#7a2a2a'); B.set(7, 10, '#7a2a2a'); }
    B.map(hr[0], P, hr[1], hr[2]); for (const e of C.x || []) B.map(EXTRA[e][0], P, EXTRA[e][1], EXTRA[e][2]);
  }
  if (o.hold && !o.back) { const h = HOLD[o.hold], w = h[0][0].length, top = o.hold === 'pizza'; B.map(h[0], h[1], top ? 1 : 7 - Math.floor(w / 2), top ? -4 : 13); if (!top) { B.set(6 - Math.floor(w / 2), 15, P.B); B.set(7 - Math.floor(w / 2) + w, 15, P.B); } }
  if (o.up) { B.rect(12, 6, 2, 6, P.H); B.rect(12, 4, 2, 2, P.B); }
  B.outline(); const s = B.sprite(); s.ax = s.ox + 7; s.ay = s.oy + (pose === 5 ? 17 : 21); return s;
}
const _ch = new Map();
function charSprite(id, pose, o = {}) {
  const k = id + pose + (o.back ? 'b' : '') + (o.blink ? 'k' : '') + (o.flip ? 'm' : '') + (o.hold || '') + (o.up ? 'u' : '') + (o.talk ? 't' : '') + (o.cage ? 'c' : '') + (o.off ? 'o' : '') + (o.bob ? 'y' : '') + (o.hat ? 'h' : ''); let s = _ch.get(k); if (s) return s; s = buildChar(id, pose, o);
  if (o.flip) { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'); x.translate(s.w, 0); x.scale(-1, 1); x.drawImage(s.c, 0, 0); s = { ...s, c, ax: s.w - s.ax }; } _ch.set(k, s); return s;
}
function portrait(id, o = {}) { const s = buildChar(id, o.pose || 0, o), c = document.createElement('canvas'), h = o.bust ? Math.min(s.h, 21) : s.h; c.width = s.w; c.height = h; c.getContext('2d').drawImage(s.c, 0, 0); c.className = 'px'; return c; }
