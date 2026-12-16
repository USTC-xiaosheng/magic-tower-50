import { simulateCombat } from './combat';
import type {
  Direction,
  GameAction,
  GameSnapshot,
  GameState,
  HeroState,
  KeyColor,
  Tile,
} from './types';
import { BOARD_SIZE, FLOOR_DEFS, buildTileGrid } from '../data/floors';
import { MONSTERS } from '../data/monsters';

const MAX_LOGS = 40;

const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

function cloneFloors(floors: Record<number, Tile[][]>): Record<number, Tile[][]> {
  const out: Record<number, Tile[][]> = {};
  for (const [k, grid] of Object.entries(floors)) {
    out[Number(k)] = grid.map((row) => row.map((tile) => ({ ...tile })));
  }
  return out;
}

function cloneHero(hero: HeroState): HeroState {
  return {
    ...hero,
    keys: { ...hero.keys },
    pos: { ...hero.pos },
  };
}

function snapshotOf(state: GameSnapshot): GameSnapshot {
  return {
    hero: cloneHero(state.hero),
    floors: cloneFloors(state.floors),
    logs: [...state.logs],
  };
}

function pushLog(logs: string[], entry: string): string[] {
  return [entry, ...logs].slice(0, MAX_LOGS);
}

/**
 * Classic 50F gem/potion tier scaling by 10-floor zone:
 * 1-10F: gem +1, red potion +50, blue potion +200
 * 11-20F: gem +2, red potion +100, blue potion +400, etc.
 */
function floorZoneMultiplier(floor: number): number {
  return Math.max(1, Math.floor((floor - 1) / 10) + 1);
}

export function createInitialState(): GameState {
  const floors: Record<number, Tile[][]> = {};
  for (const [floorNum, def] of Object.entries(FLOOR_DEFS)) {
    floors[Number(floorNum)] = buildTileGrid(def.grid);
  }

  return {
    hero: {
      hp: 1000,
      atk: 10,
      def: 10,
      gold: 0,
      keys: { yellow: 1, blue: 0, red: 0 },
      floor: 1,
      pos: { ...FLOOR_DEFS[1].upSpawn },
    },
    floors,
    logs: ['踏入魔塔 1F。方向键 / WASD 移动，Z 撤回。'],
    history: [],
  };
}

function tryOpenDoor(
  hero: HeroState,
  color: KeyColor,
  label: string,
  logs: string[],
): { opened: boolean; logs: string[] } {
  if (hero.keys[color] <= 0) {
    return { opened: false, logs: pushLog(logs, `缺少${label}钥匙，无法打开${label}门。`) };
  }
  hero.keys[color] -= 1;
  return { opened: true, logs: pushLog(logs, `消耗 1 把${label}钥匙，打开了${label}门。`) };
}

export function step(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESTART') {
    return createInitialState();
  }

  if (action.type === 'UNDO') {
    if (state.history.length === 0) {
      return state;
    }
    const prev = state.history[state.history.length - 1];
    return {
      ...snapshotOf(prev),
      history: state.history.slice(0, -1),
    };
  }

  const { dx, dy } = DIR_DELTA[action.dir];
  const nx = state.hero.pos.x + dx;
  const ny = state.hero.pos.y + dy;

  if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) {
    return state;
  }

  const currentGrid = state.floors[state.hero.floor];
  const target = currentGrid[ny][nx];

  if (target.kind === 'wall') {
    return state;
  }

  const next = snapshotOf(state);
  const grid = next.floors[next.hero.floor];
  const cell = grid[ny][nx];
  const mult = floorZoneMultiplier(next.hero.floor);

  switch (cell.kind) {
    case 'floor': {
      next.hero.pos = { x: nx, y: ny };
      break;
    }

    case 'door_yellow': {
      const res = tryOpenDoor(next.hero, 'yellow', '黄', next.logs);
      if (!res.opened) {
        return { ...state, logs: res.logs };
      }
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_blue': {
      const res = tryOpenDoor(next.hero, 'blue', '蓝', next.logs);
      if (!res.opened) {
        return { ...state, logs: res.logs };
      }
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_red': {
      const res = tryOpenDoor(next.hero, 'red', '红', next.logs);
      if (!res.opened) {
        return { ...state, logs: res.logs };
      }
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'key_yellow':
      next.hero.keys.yellow += 1;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '拾取黄钥匙 +1。');
      break;

    case 'key_blue':
      next.hero.keys.blue += 1;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '拾取蓝钥匙 +1。');
      break;

    case 'key_red':
      next.hero.keys.red += 1;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '拾取红钥匙 +1。');
      break;

    case 'gem_red':
      next.hero.atk += mult;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, `拾取红宝石，攻击 +${mult}。`);
      break;

    case 'gem_blue':
      next.hero.def += mult;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, `拾取蓝宝石，防御 +${mult}。`);
      break;

    case 'potion_red': {
      const heal = 50 * mult;
      next.hero.hp += heal;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, `饮用红血瓶，生命 +${heal}。`);
      break;
    }

    case 'potion_blue': {
      const heal = 200 * mult;
      next.hero.hp += heal;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, `饮用蓝血瓶，生命 +${heal}。`);
      break;
    }

    case 'stairs_up': {
      const targetFloor = next.hero.floor + 1;
      const def = FLOOR_DEFS[targetFloor];
      if (!def) {
        return {
          ...state,
          logs: pushLog(state.logs, `当前试玩版最高开放至 ${next.hero.floor}F。`),
        };
      }
      next.hero.floor = targetFloor;
      next.hero.pos = { ...def.upSpawn };
      next.logs = pushLog(next.logs, `登上 ${def.name}。`);
      break;
    }

    case 'stairs_down': {
      const targetFloor = next.hero.floor - 1;
      const def = FLOOR_DEFS[targetFloor];
      if (!def) {
        return state;
      }
      next.hero.floor = targetFloor;
      next.hero.pos = { ...def.downSpawn };
      next.logs = pushLog(next.logs, `回到 ${def.name}。`);
      break;
    }

    case 'monster': {
      const monster = cell.monsterId ? MONSTERS[cell.monsterId] : undefined;
      if (!monster) {
        return state;
      }
      const preview = simulateCombat(next.hero, monster);
      if (!preview.canWin) {
        const reason =
          preview.damage === Number.POSITIVE_INFINITY
            ? `无法破防 ${monster.name}（需攻击 > ${monster.def}）。`
            : `击败 ${monster.name} 需损血 ${preview.damage}，当前生命不足。`;
        return { ...state, logs: pushLog(state.logs, reason) };
      }
      next.hero.hp -= preview.damage;
      next.hero.gold += monster.gold;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(
        next.logs,
        `击败 ${monster.name}：损血 ${preview.damage}，金币 +${monster.gold}。`,
      );
      break;
    }
  }

  return {
    ...next,
    history: [...state.history, snapshotOf(state)],
  };
}
