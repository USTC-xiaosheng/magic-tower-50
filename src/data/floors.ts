import type { FloorDef, Tile } from '../core/types';

export const BOARD_SIZE = 11;

/**
 * Compact 2-char tile legend for 11x11 floor authoring:
 * .. = floor, ## = wall
 * DY/DB/DR = yellow/blue/red door
 * KY/KB/KR = yellow/blue/red key
 * GR/GB = red/blue gem (+1 ATK / +1 DEF in 1-10F)
 * PR/PB = red/blue potion (+50 HP / +200 HP in 1-10F)
 * UP/DN = stairs up / stairs down
 * GS/RS/BT/SK/SS/WZ/OR = monsters
 */
const CODE_TO_TILE: Record<string, Tile> = {
  '..': { kind: 'floor' },
  '##': { kind: 'wall' },
  DY: { kind: 'door_yellow' },
  DB: { kind: 'door_blue' },
  DR: { kind: 'door_red' },
  KY: { kind: 'key_yellow' },
  KB: { kind: 'key_blue' },
  KR: { kind: 'key_red' },
  GR: { kind: 'gem_red' },
  GB: { kind: 'gem_blue' },
  PR: { kind: 'potion_red' },
  PB: { kind: 'potion_blue' },
  UP: { kind: 'stairs_up' },
  DN: { kind: 'stairs_down' },
  GS: { kind: 'monster', monsterId: 'green_slime' },
  RS: { kind: 'monster', monsterId: 'red_slime' },
  BT: { kind: 'monster', monsterId: 'small_bat' },
  SK: { kind: 'monster', monsterId: 'skeleton' },
  SS: { kind: 'monster', monsterId: 'skeleton_soldier' },
  WZ: { kind: 'monster', monsterId: 'wizard_apprentice' },
  OR: { kind: 'monster', monsterId: 'orc' },
};

function parseRows(rows: string[]): string[][] {
  return rows.map((row) => row.trim().split(/\s+/));
}

export function buildTileGrid(grid: string[][]): Tile[][] {
  return grid.map((row) =>
    row.map((code) => {
      const tile = CODE_TO_TILE[code];
      if (!tile) {
        throw new Error(`Unknown tile code: ${code}`);
      }
      return { ...tile };
    }),
  );
}

/**
 * Starter 1F-3F MVP slice to verify movement, combat math, live damage,
 * critical thresholds, keys/doors, stairs, and unlimited undo.
 * Next milestone: import verified 1F-50F data pack.
 */
export const FLOOR_DEFS: Record<number, FloorDef> = {
  1: {
    floor: 1,
    name: '1F · 魔塔入口',
    upSpawn: { x: 5, y: 9 },
    downSpawn: { x: 1, y: 1 },
    grid: parseRows([
      'UP .. GS RS GS .. .. .. .. .. ..',
      '## ## ## ## ## ## ## ## ## ## ..',
      'PR .. .. DY .. .. ## KY .. ## ..',
      '.. SK .. ## .. .. ## PR .. ## ..',
      '## DY ## ## .. .. ## .. .. ## ..',
      'KY .. ## .. .. .. DY .. .. .. ..',
      'GB .. ## .. .. .. ## .. .. ## ##',
      '## DY ## .. .. .. ## .. .. .. KY',
      '.. .. ## .. .. .. ## ## ## DY ##',
      'PR GR ## .. .. .. .. .. .. .. ..',
      '.. .. ## .. .. .. ## .. .. .. ..',
    ]),
  },
  2: {
    floor: 2,
    name: '2F · 铁门回廊',
    upSpawn: { x: 1, y: 1 },
    downSpawn: { x: 9, y: 9 },
    grid: parseRows([
      'DN .. ## KY GR ## .. .. .. .. ..',
      '.. .. ## PR GB ## .. BT .. WZ ..',
      '.. .. DY .. .. ## .. ## ## ## ..',
      '## ## ## ## .. ## .. ## PB ## ..',
      'KY .. .. .. .. .. .. DY .. ## ..',
      '.. ## ## DY ## ## .. ## .. ## ..',
      '.. ## GR .. GB ## .. ## .. .. ..',
      '.. ## .. SK .. ## .. ## ## DY ##',
      '.. ## ## ## ## ## .. .. .. .. ..',
      '.. .. .. BT .. .. .. .. .. .. UP',
      '.. .. .. .. .. .. .. .. .. .. ..',
    ]),
  },
  3: {
    floor: 3,
    name: '3F · 试炼大厅',
    upSpawn: { x: 9, y: 9 },
    downSpawn: { x: 1, y: 1 },
    grid: parseRows([
      'KY GR ## .. .. .. .. ## PB KB ..',
      'GB PR ## .. SS .. .. ## .. .. ..',
      '## DY ## ## ## DY ## ## .. OR ..',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. ## ## .. WZ .. ## ## .. .. ..',
      '.. ## PB .. .. .. PB ## .. .. ..',
      '.. ## ## DY ## DY ## ## .. .. ..',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '## ## ## ## .. ## ## ## ## ## ..',
      'KY .. BT .. .. .. SK .. .. .. DN',
      '.. .. .. .. .. .. .. .. .. .. ..',
    ]),
  },
};
