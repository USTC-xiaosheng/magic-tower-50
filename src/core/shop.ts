import type { ShopOffer } from './types';

/**
 * Classic 50-Floor Magic Tower quadratic altar shop pricing:
 * Purchase #1 (shopCount=0): 20
 * Purchase #2 (shopCount=1): 40 (+20)
 * Purchase #3 (shopCount=2): 80 (+40)
 * Purchase #4 (shopCount=3): 140 (+60)
 * Purchase #5 (shopCount=4): 220 (+80)
 * Formula: 20 + 10 * n * (n + 1)
 */
export function getShopPrice(shopCount: number): number {
  const n = Math.max(0, shopCount);
  return 20 + 10 * n * (n + 1);
}

/**
 * Zone-scaled altar shop gains (all altar shops share the global shopCount):
 * - 4F (1-10F): +100 HP / +2 ATK / +4 DEF
 * - 12F (11-20F): +200 HP / +4 ATK / +8 DEF
 * - 32F (31-40F): +400 HP / +8 ATK / +16 DEF
 * - 46F (41-50F): +500 HP / +10 ATK / +20 DEF
 */
export function getShopOfferForFloor(floor: number): ShopOffer {
  if (floor <= 10) {
    return {
      floor,
      title: '4F · 贪婪之神祭坛',
      hpGain: 100,
      atkGain: 2,
      defGain: 4,
    };
  }
  if (floor <= 20) {
    return {
      floor,
      title: '12F · 贪婪之神祭坛',
      hpGain: 200,
      atkGain: 4,
      defGain: 8,
    };
  }
  if (floor <= 40) {
    return {
      floor,
      title: '32F · 贪婪之神祭坛',
      hpGain: 400,
      atkGain: 8,
      defGain: 16,
    };
  }
  return {
    floor,
    title: '46F · 贪婪之神祭坛',
    hpGain: 500,
    atkGain: 10,
    defGain: 20,
  };
}
