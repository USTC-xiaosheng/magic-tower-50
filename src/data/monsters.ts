import type { MonsterDef } from '../core/types';

/**
 * Classic 50-Floor Magic Tower (Tower of the Sorcerer) base monster stats.
 * Initial subset for Floors 1-3 MVP; will expand to full 50F roster.
 */
export const MONSTERS: Record<string, MonsterDef> = {
  green_slime: {
    id: 'green_slime',
    name: '绿史莱姆',
    hp: 35,
    atk: 18,
    def: 1,
    gold: 1,
    color: '#4ade80',
    glyph: '绿',
  },
  red_slime: {
    id: 'red_slime',
    name: '红史莱姆',
    hp: 45,
    atk: 20,
    def: 2,
    gold: 2,
    color: '#f87171',
    glyph: '红',
  },
  small_bat: {
    id: 'small_bat',
    name: '小蝙蝠',
    hp: 35,
    atk: 38,
    def: 3,
    gold: 3,
    color: '#a78bfa',
    glyph: '蝠',
  },
  skeleton: {
    id: 'skeleton',
    name: '骷髅人',
    hp: 50,
    atk: 42,
    def: 6,
    gold: 6,
    color: '#e2e8f0',
    glyph: '骷',
  },
  skeleton_soldier: {
    id: 'skeleton_soldier',
    name: '骷髅士兵',
    hp: 55,
    atk: 52,
    def: 12,
    gold: 8,
    color: '#cbd5e1',
    glyph: '兵',
  },
  wizard_apprentice: {
    id: 'wizard_apprentice',
    name: '初级法师',
    hp: 60,
    atk: 32,
    def: 8,
    gold: 5,
    color: '#38bdf8',
    glyph: '法',
  },
  orc: {
    id: 'orc',
    name: '兽人',
    hp: 260,
    atk: 85,
    def: 5,
    gold: 18,
    color: '#fb923c',
    glyph: '兽',
  },
};
