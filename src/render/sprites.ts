/**
 * Crisp 16x16 procedural pixel-art sprite atlas for Classic 50-Floor Magic Tower.
 * Cached as offscreen HTMLCanvasElement instances and drawn with nearest-neighbor scaling.
 */

type Palette = Record<string, string>;

const spriteCache = new Map<string, HTMLCanvasElement>();
const dataUrlCache = new Map<string, string>();

function makeSprite(rows: string[], palette: Palette): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < 16; y++) {
    const row = rows[y] ?? '';
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function makeSlime(body: string, light: string, dark: string, frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    b: body,
    l: light,
    d: dark,
    e: '#0f172a',
    w: '#ffffff',
  };
  const f0 = [
    '................',
    '................',
    '................',
    '......bbbb......',
    '....bbllllbb....',
    '...bllwlllbbb...',
    '..bllbbbbbbbbb..',
    '..bbbbbbbbbbbb..',
    '..bbebbbbbebbb..',
    '..bbebbbbbebbb..',
    '..bbbbbbbbbbbb..',
    '..dbbbbbbbbbbd..',
    '...ddbbbbbbdd...',
    '....dddddddd....',
    '................',
    '................',
  ];
  const f1 = [
    '................',
    '................',
    '................',
    '................',
    '.....bbbbbb.....',
    '...bbllllllbb...',
    '..bllwllllbbbb..',
    '.bllbbbbbbbbbbb.',
    '.bbbebbbbbebbbb.',
    '.bbbebbbbbebbbb.',
    '.bbbbbbbbbbbbbb.',
    '.dbbbbbbbbbbbbd.',
    '..dddddddddddd..',
    '................',
    '................',
    '................',
  ];
  return makeSprite(frame === 0 ? f0 : f1, pal);
}

function makeBat(body: string, wing: string, eye: string, frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = { b: body, w: wing, e: eye, f: '#f8fafc' };
  const f0 = [
    '................',
    '................',
    '.w............w.',
    '.ww...b..b...ww.',
    '.www.bbbbbb.www.',
    '..wwwwbbbbwwww..',
    '..wwwwbebebwww..',
    '...wwwbbbbwww...',
    '....wwbfbbww....',
    '.....wbbbbw.....',
    '......bbbb......',
    '......b..b......',
    '................',
    '................',
    '................',
    '................',
  ];
  const f1 = [
    '................',
    '................',
    '......b..b......',
    '.....bbbbbb.....',
    '....bbebebbb....',
    '...wbbbbbbbbw...',
    '..wwwbbffbbwww..',
    '.wwww.bbbb.wwww.',
    '.www..bbbb..www.',
    '.ww...b..b...ww.',
    '.w............w.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ];
  return makeSprite(frame === 0 ? f0 : f1, pal);
}

function makeSkeleton(hasSword: boolean, isCaptain: boolean, frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    b: isCaptain ? '#f1f5f9' : '#e2e8f0',
    d: '#94a3b8',
    e: isCaptain ? '#f43f5e' : '#0f172a',
    c: '#facc15',
    r: '#dc2626',
    s: '#cbd5e1',
    h: '#b45309',
  };
  const crown = isCaptain ? '.....c.cc.c.....' : '................';
  const cape = isCaptain ? 'r' : '.';
  const sw = hasSword ? 's' : '.';
  const bob = frame === 1 ? 1 : 0;
  const rows = [
    crown,
    '.....bbbbbb.....',
    '....bbbbbbbb....',
    '....bbebbebb....',
    '....bbbbbbbb....',
    '.....bddddb.....',
    `....${cape}.bbbb.${cape}...${sw}`,
    `...${cape}b.bddb.b${cape}..${sw}`,
    `...${cape}b.bbbb.b${cape}.${sw}.`,
    `...${cape}..bddb..${cape}h..`,
    `....${cape}.bbbb.${cape}....`,
    '.....bb..bb.....',
    '.....bb..bb.....',
    '.....dd..dd.....',
    '................',
    '................',
  ];
  if (bob === 1) {
    rows.pop();
    rows.unshift('................');
  }
  return makeSprite(rows, pal);
}

function makeWizard(frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    h: '#1d4ed8',
    l: '#38bdf8',
    d: '#1e3a8a',
    f: '#fde68a',
    e: '#0f172a',
    g: frame === 0 ? '#facc15' : '#fef08a',
    s: '#92400e',
  };
  const rows = [
    '.......hh.......',
    '......hhhh......',
    '.....hhlhhh.....',
    '....hhhhhhhh....',
    '...dddddddddd...',
    '.....ffffff...g.',
    '.....fefeff..ggg',
    '.....ffffff...s.',
    '....hhhllhhh..s.',
    '...hhhhllhhhh.s.',
    '...hddddddddh.s.',
    '...hhhhhhhhhh.s.',
    '...hddddddddh.s.',
    '....dd....dd....',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeGuard(frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    a: '#cbd5e1',
    d: '#475569',
    g: '#facc15',
    r: '#ef4444',
    e: '#0f172a',
    s: '#e2e8f0',
  };
  const tip = frame === 0 ? 's' : '.';
  const rows = [
    `......rrrr...${tip}..`,
    '.....gggggg..s..',
    '....aaaaaaaa.s..',
    '....aaeeeeaa.s..',
    '....aaaaaaaa.s..',
    '...ddggggggddg..',
    '..daaaaggaaaad..',
    '..daaaaggaaaad..',
    '..dddddddddddd..',
    '...aaaaaaaaaa...',
    '...adddddddda...',
    '....aa....aa....',
    '....dd....dd....',
    '................',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeOrc(frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    g: '#ea580c',
    l: '#fb923c',
    d: '#9a3412',
    e: '#fef08a',
    t: '#ffffff',
    a: '#94a3b8',
    h: '#78350f',
  };
  const rows = [
    '................',
    '.....gggggg.....',
    '....gllllllg....',
    '...ggeggggegg...',
    '...gggggggggg...',
    '...ggtggggtgg.aa',
    '..dggggggggggaaa',
    '..dggddddddggda.',
    '..dgggggggggg.h.',
    '..dggddddddgg.h.',
    '...gggggggggg.h.',
    '...ddd....ddd...',
    '...ggg....ggg...',
    '...ddd....ddd...',
    '................',
    '................',
  ];
  if (frame === 1) {
    rows.pop();
    rows.unshift('................');
  }
  return makeSprite(rows, pal);
}

function makeHero(frame: 0 | 1): HTMLCanvasElement {
  const pal: Palette = {
    p: '#38bdf8',
    h: '#e2e8f0',
    d: '#64748b',
    f: '#fed7aa',
    e: '#0f172a',
    c: '#2563eb',
    g: '#facc15',
    s: '#f8fafc',
  };
  const rows = [
    '......pppp......',
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hhffffhh....',
    '....hfeffefh....',
    '.....ffffff.....',
    '...ccggggggcc...',
    '..ccchhhhhhccc..',
    '..chhchhhhcshc..',
    '..chhchhhhcshc..',
    '..cdddggggdssc..',
    '...cc.hhhh.cc...',
    '......h..h......',
    '.....dd..dd.....',
    '................',
    '................',
  ];
  if (frame === 1) {
    rows.pop();
    rows.unshift('................');
  }
  return makeSprite(rows, pal);
}

function makeDoor(fill: string, light: string, dark: string): HTMLCanvasElement {
  const pal: Palette = { f: fill, l: light, d: dark, k: '#1e1b4b', g: '#fef08a' };
  const rows = [
    'dddddddddddddddd',
    'dlllllllllllllld',
    'dlfffffffffffffd',
    'dlfddddddddddffd',
    'dlfdffffffffdffd',
    'dlfdffffffffdffd',
    'dlfdffffffffdffd',
    'dlfdffffffgkdffd',
    'dlfdffffffgkdffd',
    'dlfdffffffffdffd',
    'dlfdffffffffdffd',
    'dlfddddddddddffd',
    'dlfffffffffffffd',
    'dlfffffffffffffd',
    'dffffffffffffffd',
    'dddddddddddddddd',
  ];
  return makeSprite(rows, pal);
}

function makeIronDoor(): HTMLCanvasElement {
  const pal: Palette = { b: '#1e293b', m: '#94a3b8', l: '#e2e8f0', d: '#334155' };
  const rows = [
    'dddddddddddddddd',
    'dmlmmmmmmmmmmmmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmlmmmmmmmmmmmmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmlmmmmmmmmmmmmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmbbmlbbmlbbmlmd',
    'dmmmmmmmmmmmmmmd',
    'dddddddddddddddd',
  ];
  return makeSprite(rows, pal);
}

function makeKey(main: string, light: string, dark: string): HTMLCanvasElement {
  const pal: Palette = { m: main, l: light, d: dark };
  const rows = [
    '................',
    '................',
    '.....mmmm.......',
    '....mllllm......',
    '....ml..lm......',
    '....ml..lm......',
    '.....mmmm.......',
    '......mm........',
    '......mm........',
    '......mmmm......',
    '......mm.d......',
    '......mmmm......',
    '......mm.d......',
    '......dd........',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeGem(main: string, light: string, dark: string): HTMLCanvasElement {
  const pal: Palette = { m: main, l: light, d: dark, w: '#ffffff' };
  const rows = [
    '................',
    '................',
    '.......mm.......',
    '......mllm......',
    '.....mlwllm.....',
    '....mllmmllm....',
    '...mllmmmmmdm...',
    '..mllmmmmmmmdm..',
    '..dmmmmmmmmmdm..',
    '...dmmmmmmmdm...',
    '....dmmmmmdm....',
    '.....dmmmdm.....',
    '......dmdm......',
    '.......dd.......',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makePotion(liquid: string, shine: string, dark: string): HTMLCanvasElement {
  const pal: Palette = {
    c: '#b45309',
    g: '#cbd5e1',
    l: liquid,
    s: shine,
    d: dark,
    w: '#ffffff',
  };
  const rows = [
    '................',
    '......cccc......',
    '......cccc......',
    '.....gggggg.....',
    '......gggg......',
    '.....gllllg.....',
    '....gllwlllg....',
    '...gllwlllllg...',
    '...gllllllllg...',
    '...gllllllldg...',
    '...gllllllddg...',
    '....gllllddg....',
    '.....gddddg.....',
    '......gggg......',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeSword(): HTMLCanvasElement {
  const pal: Palette = { b: '#e2e8f0', l: '#ffffff', d: '#94a3b8', g: '#facc15', h: '#92400e' };
  const rows = [
    '................',
    '............ll..',
    '...........llb..',
    '..........llbd..',
    '.........llbd...',
    '........llbd....',
    '.......llbd.....',
    '......llbd......',
    '....gllbd.......',
    '.....ggd........',
    '....hhgg........',
    '...hh..g........',
    '..gg............',
    '..gg............',
    '................',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeShield(): HTMLCanvasElement {
  const pal: Palette = { r: '#cbd5e1', f: '#0284c7', l: '#38bdf8', d: '#0c4a6e', g: '#facc15' };
  const rows = [
    '................',
    '....rrrrrrrr....',
    '...rllllllllr...',
    '..rlffffffffdr..',
    '..rlffggggffdr..',
    '..rlfffggfffdr..',
    '..rlffggggffdr..',
    '..rlfffggfffdr..',
    '..rlfffggfffdr..',
    '...rfffffffdr...',
    '...rffffffddr...',
    '....rffffddr....',
    '.....rffddr.....',
    '......rddr......',
    '.......rr.......',
    '................',
  ];
  return makeSprite(rows, pal);
}

function makeWall(hidden: boolean): HTMLCanvasElement {
  const pal: Palette = {
    m: '#334155',
    l: '#475569',
    d: '#1e293b',
    k: '#0f172a',
    c: hidden ? '#0f172a' : '#334155',
  };
  const rows = [
    'kkkkkkkkkkkkkkkk',
    'klllllllkllllllk',
    'klmmmmmmlmmmmmmk',
    'klmmmcmmmlmmmmmk',
    'kddddddddddddddk',
    'kkkkkkkkkkkkkkkk',
    'klllklllllllkllk',
    'klmmlmmmcmmmlmmk',
    'klmmlmmmmmmmlmmk',
    'kddddddddddddddk',
    'kkkkkkkkkkkkkkkk',
    'klllllllkllllllk',
    'klmmmmmmlmmmcmmk',
    'klmmmmmmlmmmmmmk',
    'kddddddddddddddk',
    'kkkkkkkkkkkkkkkk',
  ];
  return makeSprite(rows, pal);
}

function makeFloor(alt: boolean): HTMLCanvasElement {
  const pal: Palette = {
    b: alt ? '#1a1f2b' : '#1e2432',
    d: '#141822',
    l: '#262e40',
  };
  const rows = [
    'bbbbbbbbbbbbbbbd',
    'blbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbdbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'bbbbbbbbbbbbbbbd',
    'dddddddddddddddd',
  ];
  return makeSprite(rows, pal);
}

function makeStairs(up: boolean): HTMLCanvasElement {
  const pal: Palette = up
    ? { b: '#111827', s: '#94a3b8', l: '#fde047', d: '#475569' }
    : { b: '#090d16', s: '#64748b', l: '#94a3b8', d: '#334155' };
  const rows = up
    ? [
        'bbbbbbbbbbbbbbbb',
        'bbllllllllllllbb',
        'bbssssssssssssbb',
        'bbbbllllllllllbb',
        'bbbbssssssssssbb',
        'bbbbbbllllllllbb',
        'bbbbbbssssssssbb',
        'bbbbbbbbllllllbb',
        'bbbbbbbbssssssbb',
        'bbbbbbbbbbllllbb',
        'bbbbbbbbbbssssbb',
        'bbbbbbbbbbbbddbb',
        'bbbbbbbbbbbbddbb',
        'bbbbbbbbbbbbbbbb',
        'bbbbbbbbbbbbbbbb',
        'bbbbbbbbbbbbbbbb',
      ]
    : [
        'bbbbbbbbbbbbbbbb',
        'bbbbbbbbbbbbbbbb',
        'bbddddddddddddbb',
        'bbllbbbbbbbbbbbb',
        'bbssbbbbbbbbbbbb',
        'bbllllbbbbbbbbbb',
        'bbssssbbbbbbbbbb',
        'bbllllllbbbbbbbb',
        'bbssssssbbbbbbbb',
        'bbllllllllbbbbbb',
        'bbssssssssbbbbbb',
        'bbllllllllllbbbb',
        'bbssssssssssbbbb',
        'bbllllllllllllbb',
        'bbddddddddddddbb',
        'bbbbbbbbbbbbbbbb',
      ];
  return makeSprite(rows, pal);
}

function makeShop(): HTMLCanvasElement {
  const pal: Palette = {
    b: '#1e1b4b',
    g: '#f59e0b',
    l: '#fde68a',
    p: '#7c3aed',
    r: '#38bdf8',
  };
  const rows = [
    '..gggggggggggg..',
    '.gllllllllllllg.',
    '.glbbbbbbbbbbbg.',
    '.glbppppppppbbg.',
    '.glbpprrrrppbbg.',
    '.glbpprllrppbbg.',
    '.glbpprrrrppbbg.',
    '.glbppppppppbbg.',
    '.glbbbbbbbbbbbg.',
    '.gggggggggggggg.',
    '..gllbbbbbbllg..',
    '..gllbbbbbbllg..',
    '..gllbbbbbbllg..',
    '.gggggggggggggg.',
    '.gllllllllllllg.',
    '..gggggggggggg..',
  ];
  return makeSprite(rows, pal);
}

function makeNpc(role: 'thief' | 'oldman' | 'merchant'): HTMLCanvasElement {
  if (role === 'thief') {
    const pal: Palette = { h: '#7e22ce', l: '#a855f7', f: '#fed7aa', e: '#0f172a', d: '#3b0764' };
    return makeSprite(
      [
        '................',
        '.....hhhhhh.....',
        '....hllllllh....',
        '...hhffffffhh...',
        '...hhfeffefhh...',
        '...hhhffffhhh...',
        '....dddddddd....',
        '...hhllllllhh...',
        '...hhlhhhhlhh...',
        '...hhllllllhh...',
        '....dddddddd....',
        '.....hh..hh.....',
        '.....dd..dd.....',
        '................',
        '................',
        '................',
      ],
      pal,
    );
  }
  if (role === 'oldman') {
    const pal: Palette = { w: '#f8fafc', f: '#fed7aa', e: '#0f172a', r: '#475569', s: '#b45309' };
    return makeSprite(
      [
        '................',
        '.....wwwwww.....',
        '....wffffffw....',
        '....wfefefwf....',
        '....wwwwwwww....',
        '.....wwwwww...s.',
        '....rrwwwwrr..s.',
        '...rrrwwwwrrr.s.',
        '...rrrrrrrrrr.s.',
        '...rrrrrrrrrr.s.',
        '...rrrrrrrrrr.s.',
        '....rr....rr..s.',
        '....rr....rr....',
        '................',
        '................',
        '................',
      ],
      pal,
    );
  }
  const pal: Palette = { h: '#b45309', g: '#facc15', f: '#fed7aa', e: '#0f172a', r: '#d97706' };
  return makeSprite(
    [
      '................',
      '.....hhhhhh.....',
      '....hrrrrrrh....',
      '...hhffffffhh...',
      '...hhfeffefhh...',
      '....hhffffhh....',
      '...rrrrrrrrrr...',
      '...rrggggggrr...',
      '...rrggrrggrr...',
      '...rrrrrrrrrr...',
      '....hhhhhhhh....',
      '.....hh..hh.....',
      '.....hh..hh.....',
      '................',
      '................',
      '................',
    ],
    pal,
  );
}

export function getSprite(key: string): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;

  let canvas: HTMLCanvasElement;
  switch (key) {
    case 'floor_0':
      canvas = makeFloor(false);
      break;
    case 'floor_1':
      canvas = makeFloor(true);
      break;
    case 'wall':
      canvas = makeWall(false);
      break;
    case 'wall_hidden':
      canvas = makeWall(true);
      break;
    case 'door_yellow':
      canvas = makeDoor('#eab308', '#fef08a', '#854d0e');
      break;
    case 'door_blue':
      canvas = makeDoor('#3b82f6', '#93c5fd', '#1e3a8a');
      break;
    case 'door_red':
      canvas = makeDoor('#ef4444', '#fca5a5', '#7f1d1d');
      break;
    case 'door_iron':
      canvas = makeIronDoor();
      break;
    case 'key_yellow':
      canvas = makeKey('#facc15', '#fef9c3', '#a16207');
      break;
    case 'key_blue':
      canvas = makeKey('#60a5fa', '#dbeafe', '#1d4ed8');
      break;
    case 'key_red':
      canvas = makeKey('#f87171', '#fee2e2', '#b91c1c');
      break;
    case 'gem_red':
      canvas = makeGem('#f43f5e', '#fda4af', '#9f1239');
      break;
    case 'gem_blue':
      canvas = makeGem('#38bdf8', '#bae6fd', '#0369a1');
      break;
    case 'potion_red':
      canvas = makePotion('#ef4444', '#fca5a5', '#991b1b');
      break;
    case 'potion_blue':
      canvas = makePotion('#3b82f6', '#93c5fd', '#1e40af');
      break;
    case 'sword_iron':
      canvas = makeSword();
      break;
    case 'shield_iron':
      canvas = makeShield();
      break;
    case 'stairs_up':
      canvas = makeStairs(true);
      break;
    case 'stairs_down':
      canvas = makeStairs(false);
      break;
    case 'shop':
      canvas = makeShop();
      break;
    case 'npc_thief':
      canvas = makeNpc('thief');
      break;
    case 'npc_oldman':
      canvas = makeNpc('oldman');
      break;
    case 'npc_merchant':
      canvas = makeNpc('merchant');
      break;
    case 'hero_0':
      canvas = makeHero(0);
      break;
    case 'hero_1':
      canvas = makeHero(1);
      break;
    case 'green_slime_0':
      canvas = makeSlime('#22c55e', '#86efac', '#15803d', 0);
      break;
    case 'green_slime_1':
      canvas = makeSlime('#22c55e', '#86efac', '#15803d', 1);
      break;
    case 'red_slime_0':
      canvas = makeSlime('#ef4444', '#fca5a5', '#991b1b', 0);
      break;
    case 'red_slime_1':
      canvas = makeSlime('#ef4444', '#fca5a5', '#991b1b', 1);
      break;
    case 'black_slime_0':
      canvas = makeSlime('#475569', '#94a3b8', '#1e293b', 0);
      break;
    case 'black_slime_1':
      canvas = makeSlime('#475569', '#94a3b8', '#1e293b', 1);
      break;
    case 'small_bat_0':
      canvas = makeBat('#7c3aed', '#a78bfa', '#f43f5e', 0);
      break;
    case 'small_bat_1':
      canvas = makeBat('#7c3aed', '#a78bfa', '#f43f5e', 1);
      break;
    case 'big_bat_0':
      canvas = makeBat('#9333ea', '#c084fc', '#fde047', 0);
      break;
    case 'big_bat_1':
      canvas = makeBat('#9333ea', '#c084fc', '#fde047', 1);
      break;
    case 'wizard_apprentice_0':
      canvas = makeWizard(0);
      break;
    case 'wizard_apprentice_1':
      canvas = makeWizard(1);
      break;
    case 'skeleton_0':
      canvas = makeSkeleton(false, false, 0);
      break;
    case 'skeleton_1':
      canvas = makeSkeleton(false, false, 1);
      break;
    case 'skeleton_soldier_0':
      canvas = makeSkeleton(true, false, 0);
      break;
    case 'skeleton_soldier_1':
      canvas = makeSkeleton(true, false, 1);
      break;
    case 'primary_guard_0':
      canvas = makeGuard(0);
      break;
    case 'primary_guard_1':
      canvas = makeGuard(1);
      break;
    case 'orc_0':
      canvas = makeOrc(0);
      break;
    case 'orc_1':
      canvas = makeOrc(1);
      break;
    case 'skeleton_captain_0':
      canvas = makeSkeleton(true, true, 0);
      break;
    case 'skeleton_captain_1':
      canvas = makeSkeleton(true, true, 1);
      break;
    default:
      canvas = makeFloor(false);
      break;
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function getSpriteDataUrl(key: string): string {
  const cached = dataUrlCache.get(key);
  if (cached) return cached;
  const sprite = getSprite(key);
  const url = sprite.toDataURL();
  dataUrlCache.set(key, url);
  return url;
}
