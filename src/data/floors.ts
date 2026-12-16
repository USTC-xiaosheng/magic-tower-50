import type { FloorDef, Tile } from '../core/types';

export const BOARD_SIZE = 11;

export function buildTileGrid(cells: Tile[]): Tile[][] {
  const grid: Tile[][] = [];
  for (let y = 0; y < BOARD_SIZE; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < BOARD_SIZE; x++) {
      const cell = cells[y * BOARD_SIZE + x];
      row.push({
        ...cell,
        openRule: cell.openRule
          ? {
              ...cell.openRule,
              gates: [...cell.openRule.gates],
              monsters: [...cell.openRule.monsters],
            }
          : undefined,
      });
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Authentic 1:1 Classic 50-Floor Magic Tower (Tower of the Sorcerer) Zone 1 (1F-10F) maps.
 */
export const FLOOR_DEFS: Record<number, FloorDef> = {
  "1": {
    "floor": 1,
    "name": "1F · 魔塔入口",
    "area": 1,
    "upSpawn": {
      "x": 5,
      "y": 10
    },
    "downSpawn": {
      "x": 1,
      "y": 0
    },
    "cells": [
      {
        "kind": "stairs_up"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "compass"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      }
    ]
  },
  "2": {
    "floor": 2,
    "name": "2F · 地牢与牢房",
    "area": 1,
    "upSpawn": {
      "x": 0,
      "y": 1
    },
    "downSpawn": {
      "x": 0,
      "y": 9
    },
    "cells": [
      {
        "kind": "stairs_down"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster21",
        "openRule": {
          "gateType": "door_rail",
          "gates": [
            48,
            52,
            81,
            85,
            114,
            118
          ],
          "monsters": [
            16,
            18
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster21",
        "openRule": {
          "gateType": "door_rail",
          "gates": [
            48,
            52,
            81,
            85,
            114,
            118
          ],
          "monsters": [
            16,
            18
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "2",
        "npcSprite": "wise"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "npc",
        "npcId": "1",
        "npcSprite": "thief"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "3",
        "npcSprite": "business"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_up"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_rail"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      }
    ]
  },
  "3": {
    "floor": 3,
    "name": "3F · 魔王伏击",
    "area": 1,
    "upSpawn": {
      "x": 1,
      "y": 10
    },
    "downSpawn": {
      "x": 9,
      "y": 10
    },
    "cells": [
      {
        "kind": "key_yellow"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_blue"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "02",
        "npcSprite": "wise"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "event",
        "eventId": "01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_down"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_up"
      }
    ]
  },
  "4": {
    "floor": 4,
    "name": "4F · 贪婪祭坛",
    "area": 1,
    "upSpawn": {
      "x": 10,
      "y": 9
    },
    "downSpawn": {
      "x": 0,
      "y": 9
    },
    "cells": [
      {
        "kind": "floor"
      },
      {
        "kind": "key_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "shop_left"
      },
      {
        "kind": "shop_center"
      },
      {
        "kind": "shop_right"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "0401",
        "npcSprite": "wise"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_up"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "stairs_down"
      }
    ]
  },
  "5": {
    "floor": 5,
    "name": "5F · 暗墙与铁剑",
    "area": 1,
    "upSpawn": {
      "x": 1,
      "y": 10
    },
    "downSpawn": {
      "x": 0,
      "y": 1
    },
    "cells": [
      {
        "kind": "stairs_up"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "notepad"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall_hidden"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_down"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "sword_iron"
      }
    ]
  },
  "6": {
    "floor": 6,
    "name": "6F · 迷廊商道",
    "area": 1,
    "upSpawn": {
      "x": 0,
      "y": 1
    },
    "downSpawn": {
      "x": 10,
      "y": 9
    },
    "cells": [
      {
        "kind": "stairs_down"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "npc",
        "npcId": "0602",
        "npcSprite": "business"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "0601",
        "npcSprite": "wise"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "stairs_up"
      }
    ]
  },
  "7": {
    "floor": 7,
    "name": "7F · 十字回廊",
    "area": 1,
    "upSpawn": {
      "x": 10,
      "y": 9
    },
    "downSpawn": {
      "x": 0,
      "y": 1
    },
    "cells": [
      {
        "kind": "stairs_up"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "npc",
        "npcId": "0701",
        "npcSprite": "business"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "stairs_down"
      }
    ]
  },
  "8": {
    "floor": 8,
    "name": "8F · 卫兵机关门",
    "area": 1,
    "upSpawn": {
      "x": 0,
      "y": 1
    },
    "downSpawn": {
      "x": 5,
      "y": 1
    },
    "cells": [
      {
        "kind": "stairs_down"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_up"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_green"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster07",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            42
          ],
          "monsters": [
            52,
            54
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster07",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            42
          ],
          "monsters": [
            52,
            54
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_blue"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      }
    ]
  },
  "9": {
    "floor": 9,
    "name": "9F · 暗道与铁盾",
    "area": 1,
    "upSpawn": {
      "x": 5,
      "y": 1
    },
    "downSpawn": {
      "x": 1,
      "y": 10
    },
    "cells": [
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_down"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster01"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall_hidden"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster02"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "shield_iron"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "key_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster03"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_up"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_blue"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "potion_red"
      }
    ]
  },
  "10": {
    "floor": 10,
    "name": "10F · 骷髅队长决战",
    "area": 1,
    "upSpawn": {
      "x": 0,
      "y": 9
    },
    "downSpawn": {
      "x": 5,
      "y": 9
    },
    "cells": [
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "event",
        "eventId": "1002"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "monster",
        "monsterId": "monster05",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_green"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster08",
        "eventId": "1003"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_green"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06",
        "openRule": {
          "gateType": "door_green",
          "gates": [
            27
          ],
          "monsters": [
            37,
            38,
            39,
            48,
            50,
            59,
            60,
            61
          ]
        }
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "event",
        "eventId": "1001"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "gem_blue"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "gem_red"
      },
      {
        "kind": "monster",
        "monsterId": "monster05"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster06"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_red"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "door_yellow"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "stairs_down"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "monster",
        "monsterId": "monster04"
      },
      {
        "kind": "floor"
      },
      {
        "kind": "wall"
      },
      {
        "kind": "potion_blue"
      }
    ]
  }
};
