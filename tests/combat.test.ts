import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/core/combat';
import { createInitialState, step } from '../src/core/engine';
import { MONSTERS } from '../src/data/monsters';

describe('Classic 50F combat formula', () => {
  it('computes exact damage against green slime at base stats (10 ATK, 10 DEF)', () => {
    // Hero deals 10 - 1 = 9 dmg -> ceil(35 / 9) = 4 hits -> slime hits 3 times * (18 - 10) = 24
    const res = simulateCombat({ hp: 1000, atk: 10, def: 10 }, MONSTERS.green_slime);
    expect(res.canWin).toBe(true);
    expect(res.heroHits).toBe(4);
    expect(res.monsterHits).toBe(3);
    expect(res.damage).toBe(24);
    // Next threshold: 3 hits requires heroDmg >= ceil(35/3) = 12 -> +3 ATK -> saves 8 HP
    expect(res.critAtkNeeded).toBe(3);
    expect(res.critDamageSaved).toBe(8);
  });

  it('returns Infinity damage when hero cannot break defense', () => {
    const res = simulateCombat({ hp: 1000, atk: 10, def: 10 }, MONSTERS.skeleton_soldier);
    expect(res.canWin).toBe(false);
    expect(res.damage).toBe(Number.POSITIVE_INFINITY);
    expect(res.critAtkNeeded).toBe(3); // needs ATK 13 to deal 1 dmg vs DEF 12
  });
});

describe('Deterministic engine and undo', () => {
  it('moves hero and restores exact state on UNDO', () => {
    const s0 = createInitialState();
    const s1 = step(s0, { type: 'MOVE', dir: 'up' });
    expect(s1.hero.pos.y).toBe(s0.hero.pos.y - 1);
    expect(s1.history.length).toBe(1);

    const s2 = step(s1, { type: 'UNDO' });
    expect(s2.hero.pos).toEqual(s0.hero.pos);
    expect(s2.history.length).toBe(0);
  });
});
