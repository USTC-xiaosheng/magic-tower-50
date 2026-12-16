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

    // Bump into shop at (5, 0)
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

describe('Zone 1 (1F-10F) maps and core trigger events', () => {
  it('loads all 10 floors as valid 11x11 grids', () => {
    for (let f = 1; f <= 10; f++) {
      expect(FLOOR_DEFS[f]).toBeDefined();
      expect(FLOOR_DEFS[f].grid.length).toBe(BOARD_SIZE);
      for (const row of FLOOR_DEFS[f].grid) {
        expect(row.length).toBe(BOARD_SIZE);
      }
    }
  });

  it('triggers 3F Demon King ambush -> 2F jail -> Thief rescue escape', () => {
    let s = createInitialState();
    s.hero.floor = 3;
    s.hero.maxFloor = 3;
    s.hero.pos = { x: 3, y: 10 };

    // Step onto x=4 on 3F -> ambush
    s = step(s, { type: 'MOVE', dir: 'right' });
    expect(s.flags.f3_ambush_done).toBe(true);
    expect(s.hero.floor).toBe(2);
    expect(s.hero.hp).toBe(400);
    expect(s.hero.pos).toEqual({ x: 3, y: 5 });
    expect(s.activeDialog?.speaker).toBe('魔王 泽诺');

    // Close dialog & talk to Thief at (2, 5)
    s = step(s, { type: 'DIALOG_CLOSE' });
    s = step(s, { type: 'MOVE', dir: 'left' });
    expect(s.flags.f2_thief_rescued).toBe(true);
    expect(s.floors[2][5][1].kind).toBe('floor');

    // Close dialog & walk out through dug passage (1, 5) -> (0, 5)
    s = step(s, { type: 'DIALOG_CLOSE' });
    s = moveSeq(s, ['left', 'left', 'left']);
    expect(s.hero.pos).toEqual({ x: 0, y: 5 });
  });

  it('opens 2F iron door when talking to Thief on 4F', () => {
    let s = createInitialState();
    expect(s.floors[2][3][8].kind).toBe('door_iron');

    s.hero.floor = 4;
    s.hero.pos = { x: 1, y: 0 };
    s = step(s, { type: 'MOVE', dir: 'left' });
    expect(s.flags.f2_iron_opened).toBe(true);
    expect(s.floors[2][3][8].kind).toBe('floor');
  });

  it('breaks 7F hidden wall on bump', () => {
    let s = createInitialState();
    s.hero.floor = 7;
    s.hero.pos = { x: 1, y: 3 };
    expect(s.floors[7][2][1].kind).toBe('wall_hidden');

    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.floors[7][2][1].kind).toBe('floor');
  });

  it('opens 8F iron trigger door after defeating both Primary Guards', () => {
    let s = createInitialState();
    s.hero.floor = 8;
    s.hero.atk = 30;
    s.hero.def = 30;
    s.hero.hp = 1000;
    s.hero.pos = { x: 5, y: 3 };
    expect(s.floors[8][2][5].kind).toBe('door_iron');

    // Defeat left Primary Guard at (4, 3)
    s = step(s, { type: 'MOVE', dir: 'left' });
    expect(s.floors[8][2][5].kind).toBe('door_iron'); // still locked, 1 guard left

    // Defeat right Primary Guard at (6, 3)
    s = moveSeq(s, ['right', 'right']);
    expect(s.flags.f8_guards_cleared).toBe(true);
    expect(s.floors[8][2][5].kind).toBe('floor');
  });

  it('locks 10F hall on ambush, unlocks all iron doors on Skeleton Captain defeat, and clears Zone 1', () => {
    let s = createInitialState();
    s.hero.floor = 10;
    s.hero.maxFloor = 10;
    s.hero.atk = 35;
    s.hero.def = 35;
    s.hero.hp = 1000;
    s.hero.pos = { x: 5, y: 7 };

    // Step into hall (5, 6) -> triggers ambush and locks (5, 7)
    s = step(s, { type: 'MOVE', dir: 'up' });
    expect(s.flags.f10_ambush_triggered).toBe(true);
    expect(s.floors[10][7][5].kind).toBe('door_iron');
    s = step(s, { type: 'DIALOG_CLOSE' });

    // Move up to (5, 5) then defeat Skeleton Captain at (5, 4)
    s = moveSeq(s, ['up', 'up']);
    expect(s.flags.f10_boss_defeated).toBe(true);
    expect(s.floors[10][7][5].kind).toBe('floor');
    expect(s.floors[10][2][5].kind).toBe('floor');
    expect(s.floors[10][1][3].kind).toBe('floor');
    expect(s.floors[10][1][7].kind).toBe('floor');
    s = step(s, { type: 'DIALOG_CLOSE' });

    // Climb to 11F stairs at (5, 0)
    s = moveSeq(s, ['up', 'up', 'up', 'up']);
    expect(s.zone1Cleared).toBe(true);
  });
});
