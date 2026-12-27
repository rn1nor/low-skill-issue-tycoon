// Маленькие картинки: фигурки проектов для полки «прод» и значки залипов.
'use strict';
const IP = { K: '#1c1118', W: '#fff6e6', w: '#d8d0c4', R: '#e5262d', r: '#a01019', B: '#2f7de1', b: '#7fd0ff', Y: '#ffd23f', y: '#c98a00', G: '#2f9a4a', g: '#8fd89a', O: '#ff8a1f', C: '#d97757', S: '#8a94a4', s: '#c8d0da', N: '#7a4a2a', n: '#c98a4b', P: '#ff9db0', V: '#8a5cc2', F: '#ffd9b0' };
const FIG = {
  serv: ['.KKKKKKKKKK.', '.KGKSSSSKRK.', '.KKKKKKKKKK.', '............', '.KKKKKKKKKK.', '.KGKSSSSKGK.', '.KKKKKKKKKK.', '............', '.KKKKKKKKKK.', '.KYKSSSSKGK.', '.KKKKKKKKKK.'],
  stamp: ['....OOOO....', '...OOOOOO...', '...OOOOOO...', '....OOOO....', '.....OO.....', '.....OO.....', '..OOOOOOOO..', '..OOOOOOOO..', '............', '.BBBBBBBBBB.', '.BWBWBWBWBB.'],
  plane: ['............', '.....WW.....', '.....WW.....', '.....WW.....', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', '.....BB.....', '.....WW.....', '...WWWWWW...', '............'],
  trash: ['....SSSS....', '.SSSSSSSSSS.', '............', '.GGGGGGGGGG.', '.GWGGWGGWGG.', '.GWGGWGGWGG.', '.GWGGWGGWGG.', '.GWGGWGGWGG.', '.GGGGGGGGGG.', '..GGGGGGGG..'],
  hotdog: ['............', '..OOOOOOOO..', '.OOOOOOOOOO.', 'RRYRRYRRYRRR', 'RRRYRRYRRYRR', '.OOOOOOOOOO.', '.OOOOOOOOOO.', '..OOOOOOOO..', '............'],
  plug: ['...S....S...', '...S....S...', '...S....S...', '..OOOOOOOO..', '..OOOOOOOO..', '..OOYYYYOO..', '...OOOOOO...', '.....SS.....', '.....SS.....', '.....SSSSS..'],
  dice: ['.WWWWWWWWWW.', '.WKKWWWWKKW.', '.WKKWWWWKKW.', '.WWWWWWWWWW.', '.WWWWRRWWWW.', '.WWWWRRWWWW.', '.WWWWWWWWWW.', '.WKKWWWWKKW.', '.WKKWWWWKKW.', '.WWWWWWWWWW.'],
  mask: ['............', 'PPPPPPPPPPPP', 'PPPPPPPPPPPP', 'PKKWPPPPWKKP', 'PKKWPPPPWKKP', 'PPPPPPPPPPPP', '.PPKPPPPKPP.', '..PPKKKKPP..', '...PPPPPP...'],
  bulb: ['...YYYYYY...', '..YYWWYYYY..', '..YWWYYYYY..', '..YWYYYYYY..', '..YYYYYYYY..', '...YYYYYY...', '....YYYY....', '....SSSS....', '....SSSS....', '.....SS.....'],
  hand: ['...F.F.F....', '.F.F.F.F....', '.F.F.F.F....', '.F.F.F.F....', '.FFFFFFF..F.', '.FFFFFFF.FF.', '.FFFFFFFFF..', '.FFFFFFFF...', '..FFFFFF....', '..RRRRRR....'],
  cloud: ['....WWWW....', '..WWWWWWWW..', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', '.WWWWWWWWWW.', '............', '..B..B..B...', '.B..B..B....', '............'],
  sword: ['.........WW.', '........WWS.', '.......WWS..', '......WWS...', '..Y..WWS....', '..YYWWS.....', '...YYS......', '..NNYYY.....', '.NNN........', '.NN.........'],
  box: ['............', '.NNNNNNNNNN.', '.NNNYYYYNNN.', '.OOOYYYYOOO.', '.OOOYYYYOOO.', '.OOOOOOOOOO.', '.OOOOOOOOOO.', '.OOKKKOOOOO.', '.OOOOOOOOOO.'],
  mirror: ['...YYYYYY...', '..YBBBBBBY..', '.YBWWBBBBBY.', '.YBWBBBBBBY.', '.YBBBBBBBBY.', '.YBBBBBWBBY.', '.YBBBBWWBBY.', '..YBBBBBBY..', '...YYYYYY...', '...YYYYYY...'],
  fsi: ['..WWWWWWWW..', '..WKKKKKKW..', '..WWWWWWWW..', '..WKKKKWWW..', '..WWWWWWWW..', '..WKKKBBBW..', '..WWWBbWbB..', '..WKKBWbWB..', '..WWWBbWbB..', '..WWWWBBB...'],
  check: ['WWWWWWWWWWWW', 'WGGWWWWWWWWW', 'WGGWKKKKKKWW', 'WWWWWWWWWWWW', 'WGGWWWWWWWWW', 'WGGWKKKKKKWW', 'WWWWWWWWWWWW', 'WRRWWWWWWWWW', 'WRRWKKKKWWWW', 'WWWWWWWWWWWW'],
  ai: ['.....Y......', '.....Y......', '....YYY.....', '...YYYYY..P.', '.YYYYYYYYPPP', '...YYYYY..P.', '....YYY.....', '.....Y..P...', '.....Y.PPP..', '........P...'],
  robot: ['.....R......', '.....S......', '..SSSSSSSS..', '..SSSSSSSS..', 'R.SKKSSKKS.R', 'S.SKYSSKYS.S', '..SSSSSSSS..', '..SKWKWKWS..', '..SSSSSSSS..', '...S....S...'],
  saas: ['.........GG.', '.........GG.', '......YY.GG.', '......YY.GG.', '...OO.YY.GG.', '...OO.YY.GG.', 'RR.OO.YY.GG.', 'RR.OO.YY.GG.', 'RR.OO.YY.GG.', 'SSSSSSSSSSSS'],
  chat: ['.BBBBBBBBBB.', 'BBBBBBBBBBBB', 'BBWWBWWBWWBB', 'BBWWBWWBWWBB', 'BBBBBBBBBBBB', '.BBBBBBBBBB.', '..BBB.......', '..BB........', '..B.........'],
  cal: ['..S......S..', 'RRRRRRRRRRRR', 'RRRRRRRRRRRR', 'WWWWWWWWWWWW', 'WKWKWKWKWKWW', 'WWWWWWWWWWWW', 'WKWKWRRWKWKW', 'WWWWWRRWWWWW', 'WWWWWWWWWWWW'],
  coin: ['...YYYYYY...', '..YYKKKKYY..', '.YYYKYYKKYY.', '.YYYKYYYKYY.', '.YYYKKKKYYY.', '.YYKKKKYYYY.', '.YYYKYYYYYY.', '..YYKYYYYY..', '...YYYYYY...'],
  food: ['...OOOOOO...', '..OOWOOWOO..', '.OOOOWOOOOO.', '.GGGGGGGGGG.', '.YYYYYYYYYY.', '.NNNNNNNNNN.', '.RRRRRRRRRR.', '.OOOOOOOOOO.', '..OOOOOOOO..'],
  mic: ['....SSSS....', '....SKKS....', '....SSSS....', '....SKKS....', '.R..SSSS..R.', '.R..SSSS..R.', '..R......R..', '...RRRRRR...', '.....RR.....', '...RRRRRR...'],
  law: ['.....YY.....', '.YYYYYYYYYY.', '.Y...YY...Y.', '.Y...YY...Y.', 'Y.Y..YY..Y.Y', 'YYY..YY..YYY', '.Y...YY...Y.', '.....YY.....', '...YYYYYY...'],
  cart: ['SS..........', '.SRRRRRRRRRR', '.SRWRWRWRWR.', '.SRRRRRRRRR.', '.SRWRWRWRWR.', '.SRRRRRRRR..', '..S.........', '..SSSSSSSS..', '..KK....KK..', '..KK....KK..'],
  web: ['SSSSSSSSSSSS', 'SRSYSGSSSSSS', 'VVVVVVVVVVVV', 'VVWWWWWWWVVV', 'VVVVVVVVVVVV', 'PPWWWWWPPPPP', 'PPPPPPPPPPPP', 'PPPYYYYYYPPP', 'PPPYYYYYYPPP', 'PPPPPPPPPPPP'],
  phone: ['..SSSSSSSS..', '..SBBBBBBS..', '..SBRBBYBS..', '..SBBBBBBS..', '..SBGBBOBS..', '..SBBBBBBS..', '..SBBBBBBS..', '..SBWWWWBS..', '..SSSKKSSS..'],
  doc: ['..WWWWWWWW..', '..WBBWKKKW..', '..WBBWWWWW..', '..WBBWKKKW..', '..WWWWWWWW..', '..WKKKKKKW..', '..WWWWWWWW..', '..WKKKKWWW..', '..WWWWWWWW..'],
  moon: ['....YYYY....', '..YYYY......', '.YYYY.....W.', '.YYY........', '.YYY....W...', '.YYYY.......', '..YYYYY..YY.', '...YYYYYYY..', '.....YYY....'],
  code: ['SSSSSSSSSSSS', 'SRSYSGSSSSSS', 'KKKKKKKKKKKK', 'KGKKKKKKKKKK', 'KKGKKKKKKKKK', 'KKKGKKKKKKKK', 'KKGKKKKKKKKK', 'KGKKGGGGKKKK', 'KKKKKKKKKKKK'],
  pin: ['...RRRRRR...', '..RRRRRRRR..', '..RRWWWWRR..', '..RRWWWWRR..', '..RRWWWWRR..', '..RRRRRRRR..', '...RRRRRR...', '....RRRR....', '.....RR.....'],
  gem: ['..BBBBBBBB..', '.BWBbBBbBBB.', 'BBBBBBBBBBBB', '.bBBBBBBBBb.', '..bBBBBBBb..', '...bBBBBb...', '....bBBb....', '.....bb.....'],
  cam: ['....SSSS....', '.SSSSSSSSSS.', 'SSSSKKKKSSRS', 'SSSKbbbbKSSS', 'SSSKbWbbKSSS', 'SSSKbbbbKSSS', 'SSSSKKKKSSSS', '.SSSSSSSSSS.'],
  gym: ['............', '.SS......SS.', 'SSS......SSS', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS', 'SSS......SSS', '.SS......SS.', '............'],
  home: ['....RRRR....', '...RRRRRR...', '..RRRRRRRR..', '.RRRRRRRRRR.', '..WWWWWWWW..', '..WYYWWKKW..', '..WYYWWKKW..', '..WWWWWKKW..', '..WWWWWKKW..'],
  lock: ['...SSSSSS...', '..SS....SS..', '..SS....SS..', '.YYYYYYYYYY.', '.YYYYYYYYYY.', '.YYYYKKYYYY.', '.YYYYKKYYYY.', '.YYYYYYYYYY.', '.YYYYYYYYYY.'],
  fire: ['.....R......', '....RR..R...', '...RRR..R...', '..RROR.RR...', '..ROORRROR..', '.RROYOROOR..', '.ROOYYOOOR..', '.ROYYYYYOR..', '..ROYWYYR...', '...RRRRR....'],
  dove: ['....SSS.....', '...SSOS.....', '...SSSSYY...', '...GVVS.....', '..SSSSSS....', '.sSSSSSSSS..', '.ssSSSSSSSSS', '..sssSSSS...', '....R..R....', '....R..R....'],
  cat: ['O........O..', 'OO......OO..', 'OPOOOOOOPO..', 'OOOOOOOOOO..', 'OKOOOOOOKO..', 'OOOOPPOOOO..', 'WOOWKKWOOW..', '.OOOOOOOO...', '..OOOOOO....', '..OO..OO....'],
  debt: ['..GGGGGGGGG.', '..GgggWggGG.', '..GgWWWWggG.', '..GggWgggGG.', '..GGGGGGGGG.', '....K...K...', '...KRKKKRK..', '..KRRRRRRRK.', '..KRWRRRWRK.', '...KRRRRRK..'],
  ghost: ['...NNNNN....', '..NNnnnNN...', '.NnnnnnnnN..', '.NnKnnnKnN..', '.NnnnOnnnN..', '.WWnnnnnWW..', '.WWWWWWWWW..', '..WWWWWWW...', '...WWWWW....', '...R...R....'],
  key: ['..YYYY......', '.YYyyYY.....', '.Yy..yY.....', '.Yy..yYYYYYY', '.YYyyYYyyyYY', '..YYYY..Y.Y.', '...yy...Y.Y.', '............', '..RRRRRRRR..', '..RWRWRWRR..'],
  book: ['.BBBBBBBBB..', '.BWWWWWWWB..', '.BBBBBBBBBB.', '.BYYBBBBBBB.', '.BBBBBYYYBB.', '.BBBBBBBBBB.', '.BRRRRRRBBB.', '.BBBBBBBBBB.', '.BWWWWWWWWB.', '.BBBBBBBBBB.'],
  tie: ['....KKKK....', '...FFFFFF...', '...FKFFKF...', '...FFFFFF...', '....FFFF....', '.KKKWRRWKKK.', 'KKKKWRRWKKKK', 'KKKKKRRKKKYK', 'KKKKKRRKKKKK', 'KKKKKKRKKKKK'],
  heart: ['..RR....RR..', '.RRRR..RRRR.', 'RRWRRRRRRRRR', 'RWRRRRKRRRRR', 'RRRRRK.KRRRR', '.RRRK..RRRR.', '..RRRK.RRR..', '...RR.KRR...', '....R..R....', '............'],
  tom: ['.....GG.....', '...GGGGG....', '..RRGRGRRR..', '.RWRRRRRRRR.', '.RWRRRRRRRR.', '.RRRRRRRRRR.', '.RRRRRRRRrR.', '..RRRRRRrR..', '...RRRRRR...', '............'],
  clown: ['.......BY...', '..NNNNBBYY..', '.NNNNNNNNNN.', 'NNNNNNNNNNNN', 'NNNNNNNNNNNN', 'NNWbbWWbbWNN', 'NNWKKWWKKWNN', 'NNPWWRRWWPNN', 'NNWWWRRWWWNN', '.N.WWWWWW.N.'],
  bunny: ['..WW....WW..', '..WPW..WPW..', '..WPW..WPW..', '..WWWWWWWW..', '.WWWWWWWWWW.', '.WWKWWWWKWW.', '.WWbWRRWbWW.', '.WWWWRRWWWW.', '..WWKWWKWW..', '...WWWWWW...'],
  beer: ['...ssssss...', '..SSSSSSSS..', '..BYBYBYBB..', '..BBBYYBBB..', '..BBYKKYBB..', '..BYKYYKYB..', '..BYKYYKYB..', '..BBYKKYBB..', '..BYBYBYBB..', '..SSSSSSSS..'],
  toast: ['............', '...nnnnnn...', '..nYYYYYYn..', '..nYnYYnYn..', '.SSSSSSSSSS.', '.SsKssssKsS.', '.SssssssssSR', '.SssKKKKssSR', '.SSSSSSSSSS.', '..KK....KK..'],
  cup: ['.YYYYYYYYYY.', 'Y.YWYYYYYy.Y', 'Y.YWYYYYYy.Y', '.YYWYCCYYyY.', '...YYCCYyy..', '....YYYYy...', '.....YYy....', '.....YYy....', '...KKKKKK...', '...KyyyyK...'],
  crab: ['............', '.CCCCCCCCCC.', '.CCKCCCCKCC.', '.CCKCCCCKCC.', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC', '.CCCCCCCCCC.', '..C.C..C.C..', '..C.C..C.C..', '............'],
};
const ZIC = {
  tt: ['.KKKKKKK.', '.KRRRRRK.', '.KRWRRRK.', '.KRWWRRK.', '.KRWWWRK.', '.KRWWRRK.', '.KRWRRRK.', '.KRRRRRK.', '.KKKKKKK.'], tw: ['.KKKKKKK.', '.KBWWWWK.', '.KWWWWWK.', '.KbbbbbK.', '.KYWWWWK.', '.KWWWWWK.', '.KbbbbbK.', '.KRWWWWK.', '.KKKKKKK.'], op: ['...YYYY...', '..YYYYYY..', '..YYYYYY..', '..RRRRRR..', 'YYYYYYYYYY', '.YYYYYYYY.', '..KFFFFK..', '..FKFFKF..', '..FFRRFF..'],
  gaz: ['..sssss..', '.BBBBBBB.', '.BBBYBBB.', '.BBYYBBB.', '.BYYYYYB.', '.BBBYYBB.', '.BBBYBBB.', '.BBBBBBB.', '..sssss..'], sleep: ['N.........', 'N.........', 'NWWW......', 'NWWWBBBBBN', 'NBBBBBBBBN', 'NNNNNNNNNN', 'N........N'], gym: ['.KK....KK.', '.KK....KK.', 'KKK....KKK', 'KKKSSSSKKK', 'KKKSSSSKKK', 'KKK....KKK', '.KK....KK.', '.KK....KK.'],
  hookah: ['...OOO...', '...SSS...', '....S....', '....S.RR.', '....SR..R', '...SSS..R', '..VVVVVRR', '..VPVVV..', '..VVVVV..', '...VVV...'], club: ['..KKKKK..', '.KKKKKKK.', 'KKKSSKKKK', 'KKSRRRSKK', 'KKSRWRSKK', 'KKSRRRSKK', 'KKKSSKKKK', '.KKKKKKK.', '..KKKKK..'], ice: ['.WWW......', '.WKWW.....', '.WWWW.....', '.WWKWWWW..', '.WWWWWWWW.', '.KKKKKKKK.', '..S....S..', 'ssssssssss'], swarm: ['.C.....C.', '.CCCCCCC.', '.CKCCCKC.', 'CCCCCCCCC', 'CCCCCCCCC', '.CCCCCCC.', '.C.C.C.C.']
};
const _ic = new Map();
function icon(map, k = 1) { const w = Math.max(...map.map(r => r.length)), B = new Buf(w + 2, map.length + 2, 1, 1); B.map(map, IP, 0, 0); B.outline(); const c = B.canvas(); c.className = 'px'; c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; return c; }
const figCanvas = id => { let c = _ic.get('f' + id); if (!c) { c = icon(FIG[id] || FIG.crab); _ic.set('f' + id, c); } return c; };
const figIcon = (id, k) => icon(FIG[id] || FIG.crab, k), zalIcon = (id, k) => icon(ZIC[id], k);
// Тапок
const SLIP = icon(['..RRRRRR..', '.RRWWWWRR.', '.RWWRRRWWR', 'nnRRRRRRRn', 'KKKKKKKKKK']);

// Дорога: общага, однушка, хата, офис, Сити, самолёт
const HOMES = [
  ['.bbbbbbbbbb.', '.bYbbYbbYbb.', '.bbbbbbbbbb.', '.bbbYbbYbYb.', '.bbbbbbbbbb.', '.bYbbYbbbbb.', '.bbbbbbbbbb.', '.bbYbKKbYbb.', '.bbbbKKbbbb.'], ['............', '....RRRR....', '...RRRRRR...', '..RRRRRRRR..', '..WWWWWWWW..', '..WYYWWKKW..', '..WYYWWKKW..', '..WWWWWKKW..', '..WWWWWKKW..'],
  ['..N...RRR...', '..N.RRRRRRR.', '..NRRRRRRRRR', '.WWWWWWWWWWW', '.WYYWYYWYYWW', '.WYYWYYWYYWW', '.WWWWWWWWWWW', '.WYYWKKWYYWW', '.WWWWKKWWWWW'], ['.BBBBBBBBBB.', '.BWWBWWBWWB.', '.BBBBBBBBBB.', '.BWWBYYBWWB.', '.BBBBBBBBBB.', '.BYYBWWBWWB.', '.BBBBBBBBBB.', '.BWWBKKBWWB.', '.BBBBKKBBBB.'],
  ['.....SS.....', '....SBBS.OO.', '....SBBSOOO.', 'SS..SBYSOYO.', 'SBS.SBBSOOO.', 'SYS.SYBSOOY.', 'SBS.SBBSOYO.', 'SBSSSBYSOOO.', 'SYSBSBBSOOO.'], ['...WW.......', '...WWW......', '....WWW.....', 'RR..WWWW....', 'RWWWWWWWWWW.', 'RWWBWBWBWWWW', '....WWWW....', '....WWW.....', '...WWW......']
], homeIcon = (i, k) => icon(HOMES[i], k), slipIcon = k => { const c = document.createElement('canvas'); c.width = SLIP.width; c.height = SLIP.height; c.getContext('2d').drawImage(SLIP, 0, 0); c.className = 'px'; return sized(c, k); };

// Значки вкладок
const NAV = {
  build: ['.SSSSSSS...', 'SSSSSSSSS..', 'SSSSSSSSSs.', '.ss.nn.ss..', '....nn.....', '....nn.....', '....nn.....', '....nn.....', '....nn.....', '....NN.....'],
  team: ['...NNNNN...', '..NNNNNNN..', '..NFFFFFN..', '..FKFFFKF..', '..FFFFFFF..', '...FKKKF...', '....FFF....', '..RRRRRRR..', '.RRRRRRRRR.', '.RRRRRRRRR.'],
  hack: ['YYYYYYYYYYY', 'Y.YYYYYYY.Y', 'Y.YYYYYYY.Y', '.YYYYYYYYY.', '...YYYYY...', '....YYY....', '.....Y.....', '.....Y.....', '...yyyyy...', '...yyyyy...'],
  yc: ['OOOOOOOOOO', 'OWOOOOOOWO', 'OWWOOOOWWO', 'OOWWOOWWOO', 'OOOWWWWOOO', 'OOOOWWOOOO', 'OOOOWWOOOO', 'OOOOWWOOOO', 'OOOOWWOOOO', 'OOOOOOOOOO'],
  fun: ['...PPPP....', '..PVVPVP...', '.PVPPVPPV..', '.VPVVPVVP..', '.PVPPVPPV..', '.VPVVPVVP..', '..PVPPVP...', '...PPPP....', 'Y.........Y', '.Y.......Y.']
}, navIcon = (id, k) => icon(NAV[id], k);
