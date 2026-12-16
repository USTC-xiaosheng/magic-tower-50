import type { CombatPreview, HeroState, MonsterDef } from './types';

/**
 * Exact classic 50-Floor Magic Tower combat formula:
 * - Hero strikes first.
 * - Single-hit damage = max(0, atk - def).
 * - If hero cannot break monster defense (hero.atk <= monster.def), battle is unwinnable (Infinity).
 * - Monster attacks (ceil(monster.hp / heroDmg) - 1) times.
 */
export function simulateCombat(
  hero: Pick<HeroState, 'hp' | 'atk' | 'def'>,
  monster: Pick<MonsterDef, 'hp' | 'atk' | 'def'>,
): CombatPreview {
  const heroDmg = hero.atk - monster.def;
  const monsterDmg = Math.max(0, monster.atk - hero.def);

  if (heroDmg <= 0) {
    const breakAtk = monster.def + 1 - hero.atk;
    return {
      canWin: false,
      damage: Number.POSITIVE_INFINITY,
      heroHits: Number.POSITIVE_INFINITY,
      monsterHits: Number.POSITIVE_INFINITY,
      critAtkNeeded: breakAtk,
      critDamageSaved: 0,
    };
  }

  const heroHits = Math.ceil(monster.hp / heroDmg);
  const monsterHits = Math.max(0, heroHits - 1);
  const damage = monsterHits * monsterDmg;
  const canWin = hero.hp > damage;

  if (damage === 0 || heroHits <= 1) {
    return {
      canWin,
      damage,
      heroHits,
      monsterHits,
      critAtkNeeded: null,
      critDamageSaved: 0,
    };
  }

  // Next critical ATK threshold: minimum heroDmg' such that ceil(monster.hp / heroDmg') <= heroHits - 1
  const targetHits = heroHits - 1;
  const requiredHeroDmg = Math.ceil(monster.hp / targetHits);
  const critAtkNeeded = Math.max(1, requiredHeroDmg - heroDmg);
  const nextHits = Math.ceil(monster.hp / (heroDmg + critAtkNeeded));
  const nextDamage = Math.max(0, nextHits - 1) * monsterDmg;
  const critDamageSaved = damage - nextDamage;

  return {
    canWin,
    damage,
    heroHits,
    monsterHits,
    critAtkNeeded,
    critDamageSaved,
  };
}
