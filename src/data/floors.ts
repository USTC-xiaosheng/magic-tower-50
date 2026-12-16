import type { FloorDef, Tile } from '../core/types';

export const BOARD_SIZE = 11;

/**
 * Compact 2-3 char tile legend for 11x11 floor authoring:
 * .. = floor, ## = wall, HW = hidden wall (breaks on bump)
 * DY/DB/DR = yellow/blue/red door, DI = iron trigger door
 * KY/KB/KR = yellow/blue/red key
 * GR/GB = red/blue gem (+1 ATK / +1 DEF in 1-10F)
 * PR/PB = red/blue potion (+50 HP / +200 HP in 1-10F)
 * SW = iron sword (+10 ATK), SD = iron shield (+10 DEF)
 * SH = altar shop (quadratic escalating cost)
 * UP/DN = stairs up / stairs down
 * Monsters: GS/RS/BS/BT/BB/WZ/SK/SS/PG/OR/SC
 * NPCs: T2/T4 (Thief), O3/O6 (Old Man), M5/M7 (Merchant)
 */
const CODE_TO_TILE: Record<string, Tile> = {
  '..': { kind: 'floor' },
  '##': { kind: 'wall' },
  HW: { kind: 'wall_hidden' },
  DY: { kind: 'door_yellow' },
  DB: { kind: 'door_blue' },
  DR: { kind: 'door_red' },
  DI: { kind: 'door_iron' },
  KY: { kind: 'key_yellow' },
  KB: { kind: 'key_blue' },
  KR: { kind: 'key_red' },
  GR: { kind: 'gem_red' },
  GB: { kind: 'gem_blue' },
  PR: { kind: 'potion_red' },
  PB: { kind: 'potion_blue' },
  SW: { kind: 'sword_iron' },
  SD: { kind: 'shield_iron' },
  SH: { kind: 'shop' },
  UP: { kind: 'stairs_up' },
  DN: { kind: 'stairs_down' },
  // Monsters (Zone 1: 1F-10F)
  GS: { kind: 'monster', monsterId: 'green_slime' },
  RS: { kind: 'monster', monsterId: 'red_slime' },
  BS: { kind: 'monster', monsterId: 'black_slime' },
  BT: { kind: 'monster', monsterId: 'small_bat' },
  BB: { kind: 'monster', monsterId: 'big_bat' },
  WZ: { kind: 'monster', monsterId: 'wizard_apprentice' },
  SK: { kind: 'monster', monsterId: 'skeleton' },
  SS: { kind: 'monster', monsterId: 'skeleton_soldier' },
  PG: { kind: 'monster', monsterId: 'primary_guard' },
  OR: { kind: 'monster', monsterId: 'orc' },
  SC: { kind: 'monster', monsterId: 'skeleton_captain' },
  // NPCs
  T2: { kind: 'npc', npcId: 'thief_2f' },
  T4: { kind: 'npc', npcId: 'thief_4f' },
  O3: { kind: 'npc', npcId: 'oldman_3f' },
  O6: { kind: 'npc', npcId: 'oldman_6f' },
  M5: { kind: 'npc', npcId: 'merchant_5f' },
  M7: { kind: 'npc', npcId: 'merchant_7f' },
};

function parseRows(rows: string[]): string[][] {
  if (rows.length !== BOARD_SIZE) {
    throw new Error(`Expected ${BOARD_SIZE} rows, got ${rows.length}`);
  }
  return rows.map((row, idx) => {
    const cells = row.trim().split(/\s+/);
    if (cells.length !== BOARD_SIZE) {
      throw new Error(`Row ${idx} expected ${BOARD_SIZE} cols, got ${cells.length}`);
    }
    return cells;
  });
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
 * Zone 1 (1F-10F) of Classic 50-Floor Magic Tower:
 * - 1F: Entrance & basic slimes/bats/skeletons
 * - 2F: Prison cell (Thief rescue) & Iron Door vault
 * - 3F: Demon King Zeno ambush -> 2F jail, Old Man hint
 * - 4F: Quadratic Altar Shop (+100 HP / +2 ATK / +4 DEF) & Thief (opens 2F vault)
 * - 5F: Iron Sword (+10 ATK) & Key Merchant
 * - 6F: Dual chambers, Blue Key & Old Man hint
 * - 7F: Hidden Wall secret cache & Bulk Yellow Key Merchant
 * - 8F: Dual Primary Guards guarding Iron Trigger Door
 * - 9F: Iron Shield (+10 DEF) behind Blue Door
 * - 10F: Skeleton Captain boss ambush, Iron Doors, Treasure Rooms & 11F Stairs
 */
export const FLOOR_DEFS: Record<number, FloorDef> = {
  1: {
    floor: 1,
    name: '1F · 魔塔入口',
    upSpawn: { x: 5, y: 10 },
    downSpawn: { x: 1, y: 0 },
    grid: parseRows([
      'UP .. GS RS GS .. .. .. .. .. ..',
      '## ## ## ## ## ## ## ## ## ## ..',
      'PR .. .. DY .. .. ## KY PR ## ..',
      '.. SK .. ## .. .. ## KY .. ## ..',
      '## DY ## ## .. .. ## .. .. ## ..',
      'KY .. ## .. .. .. DY .. .. .. ..',
      'GB .. ## .. .. .. ## .. .. ## ##',
      '## DY ## .. .. .. ## .. .. .. KY',
      '.. .. ## .. .. .. ## ## ## DY ##',
      'PR GR ## .. KY .. .. .. .. .. KY',
      '.. .. ## .. .. .. ## .. .. .. ..',
    ]),
  },
  2: {
    floor: 2,
    name: '2F · 地牢与密室',
    upSpawn: { x: 0, y: 1 },
    downSpawn: { x: 0, y: 9 },
    grid: parseRows([
      'DN ## .. KY .. ## .. GR GB PB ..',
      '.. ## .. GS .. ## .. .. .. .. ..',
      '.. DY .. .. .. ## .. KY KB .. ..',
      '.. ## ## ## ## ## ## ## DI ## ##',
      '.. ## .. .. .. ## .. .. .. .. ..',
      '.. ## T2 .. .. ## .. .. .. .. ..',
      '.. ## .. .. .. ## .. .. .. .. ..',
      '.. ## ## ## ## ## ## ## DY ## ##',
      '.. .. .. BT .. .. .. .. .. PR ..',
      '.. ## ## DY ## ## .. GS .. RS ..',
      'UP ## GR .. GB ## .. .. KY .. ..',
    ]),
  },
  3: {
    floor: 3,
    name: '3F · 魔王伏击',
    upSpawn: { x: 1, y: 10 },
    downSpawn: { x: 9, y: 10 },
    grid: parseRows([
      'KY GR ## .. O3 .. ## PB KB .. ..',
      'GB PR ## .. .. .. ## .. BT .. ..',
      '## DY ## ## DY ## ## .. .. .. ..',
      '.. .. .. .. .. .. .. .. ## DY ##',
      '.. GS .. ## .. ## .. RS .. .. KY',
      '.. .. .. ## .. ## .. .. ## ## ##',
      '## DY ## ## .. ## ## DY ## .. ..',
      '.. .. .. .. .. .. .. .. .. SK ..',
      '## ## ## ## .. ## ## ## ## .. ..',
      '.. .. .. .. .. .. .. .. .. .. ..',
      'DN .. .. .. .. .. .. .. .. .. UP',
    ]),
  },
  4: {
    floor: 4,
    name: '4F · 贪婪祭坛',
    upSpawn: { x: 9, y: 10 },
    downSpawn: { x: 1, y: 10 },
    grid: parseRows([
      'T4 .. ## .. .. SH .. .. ## KY KB',
      '.. .. ## .. .. .. .. .. ## GR GB',
      '## DY ## ## DY ## DY ## ## DY ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. BT .. ## .. .. .. ## .. WZ ..',
      '.. .. .. ## .. PR .. ## .. .. ..',
      '## DY ## ## ## DY ## ## ## DY ##',
      'KY .. .. .. .. .. .. .. .. .. PR',
      '## ## ## ## .. SK .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      'UP .. .. .. .. .. .. .. .. .. DN',
    ]),
  },
  5: {
    floor: 5,
    name: '5F · 铁剑之室',
    upSpawn: { x: 1, y: 10 },
    downSpawn: { x: 9, y: 10 },
    grid: parseRows([
      'KY PR ## .. .. .. .. ## SW .. KY',
      'GR GB ## .. WZ .. .. ## .. SK ..',
      '## DY ## ## DY ## ## ## ## DY ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. SK .. ## .. .. .. ## .. BT ..',
      '.. .. .. ## .. M5 .. ## .. .. ..',
      '## DY ## ## ## .. ## ## ## DY ##',
      'PB .. .. .. .. .. .. .. .. .. GR',
      '## ## ## ## .. .. .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      'DN .. .. .. .. .. .. .. .. .. UP',
    ]),
  },
  6: {
    floor: 6,
    name: '6F · 双室迷廊',
    upSpawn: { x: 9, y: 10 },
    downSpawn: { x: 1, y: 10 },
    grid: parseRows([
      'KB GR ## .. O6 .. .. ## PB KY ..',
      'GB PR ## .. .. .. .. ## .. SS ..',
      '## DY ## ## DY ## ## ## ## DY ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. WZ .. ## .. BS .. ## .. SK ..',
      '.. .. .. ## .. .. .. ## .. .. ..',
      '## DY ## ## ## DY ## ## ## DY ##',
      'KY .. .. .. .. .. .. .. .. .. GB',
      '## ## ## ## .. .. .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      'UP .. .. .. .. .. .. .. .. .. DN',
    ]),
  },
  7: {
    floor: 7,
    name: '7F · 暗墙秘道',
    upSpawn: { x: 1, y: 10 },
    downSpawn: { x: 9, y: 10 },
    grid: parseRows([
      'PB GR ## .. M7 .. .. ## KY GR ..',
      'GB KY ## .. .. .. .. ## .. WZ ..',
      '## HW ## ## DY ## ## ## ## DY ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. SS .. ## .. .. .. ## .. SS ..',
      '.. .. .. ## .. OR .. ## .. .. ..',
      '## DY ## ## ## DY ## ## ## DY ##',
      'PR .. .. .. .. PB .. .. .. .. KY',
      '## ## ## ## .. .. .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      'DN .. .. .. .. .. .. .. .. .. UP',
    ]),
  },
  8: {
    floor: 8,
    name: '8F · 卫兵机关门',
    upSpawn: { x: 9, y: 10 },
    downSpawn: { x: 5, y: 1 },
    grid: parseRows([
      '## ## ## GR .. UP .. GB ## ## ##',
      '## KY ## .. .. .. .. .. ## KY ##',
      '## DY ## ## ## DI ## ## ## DY ##',
      '.. .. .. .. PG .. PG .. .. .. ..',
      '.. SS .. ## .. .. .. ## .. SS ..',
      '.. .. .. ## .. PB .. ## .. .. ..',
      '## DY ## ## ## DY ## ## ## DY ##',
      'GR .. .. .. .. .. .. .. .. .. GB',
      '## ## ## ## .. WZ .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. .. .. .. .. .. .. .. .. .. DN',
    ]),
  },
  9: {
    floor: 9,
    name: '9F · 铁盾密室',
    upSpawn: { x: 5, y: 1 },
    downSpawn: { x: 5, y: 9 },
    grid: parseRows([
      '## ## ## .. .. DN .. .. ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '## ## ## ## .. .. .. ## ## ## ##',
      'SD .. .. DB .. .. .. DY .. PB KY',
      'GR GB .. ## .. PG .. ## .. GR GB',
      '## ## ## ## .. .. .. ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. SS .. ## .. .. .. ## .. SS ..',
      '## DY ## ## .. .. .. ## ## DY ##',
      'KY PB .. .. .. .. .. .. .. PB KY',
      '## ## ## .. .. UP .. .. ## ## ##',
    ]),
  },
  10: {
    floor: 10,
    name: '10F · 骷髅队长决战',
    upSpawn: { x: 5, y: 9 },
    downSpawn: { x: 5, y: 1 },
    grid: parseRows([
      'GR GR GR ## .. UP .. ## GB GB GB',
      'KY PB .. DI .. .. .. DI .. PB KY',
      '## ## ## ## ## DI ## ## ## ## ##',
      '## .. .. .. .. .. .. .. .. .. ##',
      '## .. SK .. .. SC .. .. SK .. ##',
      '## .. .. .. SS .. SS .. .. .. ##',
      '## .. .. .. .. .. .. .. .. .. ##',
      '## ## ## ## ## .. ## ## ## ## ##',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '.. .. .. .. .. .. .. .. .. .. ..',
      '## ## ## .. .. DN .. .. ## ## ##',
    ]),
  },
};
