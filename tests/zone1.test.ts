import { describe, expect, it } from 'vitest';
import { createInitialState, step } from '../src/core/engine';
import { getShopPrice } from '../src/core/shop';
import type { Direction, GameState } from '../src/core/types';
import { BOARD_SIZE, FLOOR_DEFS } from '../src/data/floors';

function moveSeq(state: GameState, dirs: Direction[]): GameState {
  let s = state;
  for (const dir of dirs) {
    s = step(s, { type: 'MOVE', dir });
  }
  return s;
}

describe('Classic 50F quadratic altar shop', () => {
  it('follows the exact 20, 40, 80, 140, 220, 320 escalating sequence', () => {
    expect([0, 1, 2, 3, 4, 5].map(getShopPrice)).toEqual([20, 40, 80, 140, 220, 320]);
  });

  it('deducts escalating gold and grants 4F altar bonuses', () => {
    let s = createInitialState();
    s.hero.floor = 4;
    s.hero.gold = 65;
    s.hero.pos = { x: 5, y: 1 };

    // Bump into 4F shop_center at (5, 0)
    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.activeShop).not.toBeNull();

    // Purchase #1 (20G): +2 ATK
    s = step(s, { type: 'SHOP_BUY', stat: 'atk' });
    expect(s.hero.gold).toBe(45);
    expect(s.hero.atk).toBe(12);
    expect(s.hero.shopCount).toBe(1);

    // Purchase #2 (40G): +4 DEF
    s = step(s, { type: 'SHOP_BUY', stat: 'def' });
    expect(s.hero.gold).toBe(5);
    expect(s.hero.def).toBe(14);
    expect(s.hero.shopCount).toBe(2);

    // Purchase #3 (80G): insufficient gold
    const before = s.hero.hp;
    s = step(s, { type: 'SHOP_BUY', stat: 'hp' });
    expect(s.hero.hp).toBe(before);
    expect(s.hero.shopCount).toBe(2);
  });
});

describe('Authentic 1:1 Zone 1 (1F-10F) maps and cutscene events', () => {
  it('loads all 10 floors as valid 121-cell (11x11) authentic grids', () => {
    for (let f = 1; f <= 10; f++) {
      expect(FLOOR_DEFS[f]).toBeDefined();
      expect(FLOOR_DEFS[f].cells.length).toBe(BOARD_SIZE * BOARD_SIZE);
    }
  });

  it('triggers 3F Demon King ambush cutscene (01) and commits 2F jail escape', () => {
    let s = createInitialState();
    s.hero.floor = 3;
    s.hero.maxFloor = 3;
    s.hero.pos = { x: 4, y: 9 };

    // Step onto event 01 at (4, 8) [idx 92]
    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.pendingCutscene).toBe('01');

    // Finish cutscene 01
    s = step(s, { type: 'FINISH_CUTSCENE', cutsceneId: '01' });
    expect(s.pendingCutscene).toBeNull();
    expect(s.flags.f3_ambush_done).toBe(true);
    expect(s.hero.floor).toBe(2);
    expect(s.hero.hp).toBe(400);
    expect(s.hero.pos).toEqual({ x: 2, y: 7 });
    // Wall at (1,6) [idx 67] and thief at (2,6) [idx 68] cleared
    expect(s.floors[2][6][1].kind).toBe('floor');
    expect(s.floors[2][6][2].kind).toBe('floor');
  });

  it('breaks authentic 5F hidden wall (8,9) leading to Iron Sword at (10,10)', () => {
    let s = createInitialState();
    s.hero.floor = 5;
    s.hero.pos = { x: 7, y: 9 };
    expect(s.floors[5][9][8].kind).toBe('wall_hidden');

    s = step(s, { type: 'MOVE', dir: 'right' });
    expect(s.floors[5][9][8].kind).toBe('floor');
  });

  it('opens 8F green gate (9,3) after defeating both Primary Guards at (8,4) and (10,4)', () => {
    let s = createInitialState();
    s.hero.floor = 8;
    s.hero.atk = 30;
    s.hero.def = 30;
    s.hero.hp = 1000;
    s.hero.pos = { x: 9, y: 4 };
    expect(s.floors[8][3][9].kind).toBe('door_green');

    // Defeat left guard at (8, 4)
    s = step(s, { type: 'MOVE', dir: 'left' });
    expect(s.floors[8][3][9].kind).toBe('door_green');

    // Defeat right guard at (10, 4)
    s = moveSeq(s, ['right', 'right']);
    expect(s.floors[8][3][9].kind).toBe('floor');
  });

  it('runs 10F Skeleton Captain ambush (1001) and victory (1003) treasure spawn', () => {
    let s = createInitialState();
    s.hero.floor = 10;
    s.hero.maxFloor = 10;
    s.hero.atk = 50;
    s.hero.def = 50;
    s.hero.hp = 2000;
    s.hero.pos = { x: 5, y: 5 };

    // Step onto event 1001 at (5, 4) [idx 49]
    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.pendingCutscene).toBe('1001');

    s = step(s, { type: 'FINISH_CUTSCENE', cutsceneId: '1001' });
    expect(s.flags.f10_ambush_triggered).toBe(true);
    // Captain moved to (5, 0) [idx 5]
    expect(s.floors[10][0][5].monsterId).toBe('monster08');
    // 4 green gates locked at 27 (5,2), 36 (3,3), 40 (7,3), 71 (5,6)
    expect(s.floors[10][2][5].kind).toBe('door_green');
    expect(s.floors[10][6][5].kind).toBe('door_green');

    // Position hero directly below Captain at (5, 1) and defeat him
    s.hero.pos = { x: 5, y: 1 };
    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.pendingCutscene).toBe('1003');

    s = step(s, { type: 'FINISH_CUTSCENE', cutsceneId: '1003' });
    expect(s.flags.f10_boss_defeated).toBe(true);
    // 11F stairs spawned at (5, 10) [idx 115] and side vaults populated
    expect(s.floors[10][10][5].kind).toBe('stairs_up');
    expect(s.floors[10][2][0].kind).toBe('gem_red');
    expect(s.floors[10][3][0].kind).toBe('potion_blue');
  });
});
