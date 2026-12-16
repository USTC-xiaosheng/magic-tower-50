import { simulateCombat } from './combat';
import { getShopOfferForFloor, getShopPrice } from './shop';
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

const MAX_LOGS = 50;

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
    flags: { ...state.flags },
    logs: [...state.logs],
    activeShop: state.activeShop ? { ...state.activeShop } : null,
    activeDialog: state.activeDialog
      ? {
          ...state.activeDialog,
          choices: state.activeDialog.choices?.map((c) => ({ ...c })),
        }
      : null,
    zone1Cleared: state.zone1Cleared,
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

function hasMonsterOnFloor(grid: Tile[][], monsterId: string): boolean {
  for (const row of grid) {
    for (const cell of row) {
      if (cell.kind === 'monster' && cell.monsterId === monsterId) {
        return true;
      }
    }
  }
  return false;
}

function clearAllIronDoors(grid: Tile[][]): number {
  let count = 0;
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      if (grid[y][x].kind === 'door_iron') {
        grid[y][x] = { kind: 'floor' };
        count += 1;
      }
    }
  }
  return count;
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
      keys: { yellow: 0, blue: 0, red: 0 },
      floor: 1,
      maxFloor: 1,
      pos: { ...FLOOR_DEFS[1].upSpawn },
      shopCount: 0,
      weapon: '无',
      shield: '无',
    },
    floors,
    flags: {},
    logs: ['踏入魔塔 1F。方向键 / WASD 移动，Z 无限撤回，数字键 1-3 商店购买。'],
    activeShop: null,
    activeDialog: null,
    zone1Cleared: false,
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

function interactNpc(next: GameSnapshot, npcId: string, x: number, y: number): void {
  const grid = next.floors[next.hero.floor];

  switch (npcId) {
    case 'thief_2f': {
      next.flags.f2_thief_rescued = true;
      // Thief digs through the left jail wall at (1, 5)
      if (next.floors[2]?.[5]?.[1]) {
        next.floors[2][5][1] = { kind: 'floor' };
      }
      grid[y][x] = { kind: 'floor' };
      next.activeDialog = {
        speaker: '小偷',
        text: '你终于醒了！魔王把你关进了 2 楼地牢，还拿走了你的装备。我已经帮你挖开了左侧的暗道，快从这里逃出去吧！铁剑在 5 楼，铁盾在 9 楼，我们 4 楼再见。',
      };
      next.logs = pushLog(next.logs, '小偷挖开了 2F 地牢左侧暗道，你可以返回 3F 了！');
      return;
    }

    case 'thief_4f': {
      next.flags.f2_iron_opened = true;
      if (next.floors[2]?.[3]?.[8]?.kind === 'door_iron') {
        next.floors[2][3][8] = { kind: 'floor' };
      }
      grid[y][x] = { kind: 'floor' };
      next.activeDialog = {
        speaker: '小偷',
        text: '干得漂亮！我顺手帮你撬开了 2 楼右上角的机关铁门，里面藏着红蓝宝石、大血瓶和蓝钥匙，有空记得回去拿。',
      };
      next.logs = pushLog(next.logs, '小偷帮你打开了 2F 右侧宝库的机关铁门！');
      return;
    }

    case 'oldman_3f': {
      next.activeDialog = {
        speaker: '3F 老人',
        text: '4 楼有贪婪之神的祭坛商店：首次强化只需 20 金币，但每次购买都会加速涨价（20 → 40 → 80 → 140…）。前期优先拿 5 楼铁剑（+10 攻击），能省下大量血量！',
      };
      next.logs = pushLog(next.logs, '与 3F 老人交谈，获得了商店与铁剑情报。');
      return;
    }

    case 'oldman_6f': {
      next.activeDialog = {
        speaker: '6F 老人',
        text: '7 楼左上角的墙壁其实是一面暗墙，直接撞上去就能打开密室！另外，8 楼的两名初级卫兵防御高达 22，击败他们俩后，中间的机关铁门才会开启。',
      };
      next.logs = pushLog(next.logs, '与 6F 老人交谈，获得了 7F 暗墙与 8F 机关门情报。');
      return;
    }

    case 'merchant_5f': {
      next.activeDialog = {
        speaker: '5F 钥匙商人',
        text: '缺少钥匙吗？我这里有现货，童叟无欺：',
        choices: [
          { id: 'buy_y_10', label: '购买 1 把黄钥匙（10 金币）' },
          { id: 'buy_b_50', label: '购买 1 把蓝钥匙（50 金币）' },
          { id: 'close', label: '暂不需要' },
        ],
      };
      return;
    }

    case 'merchant_7f': {
      if (next.flags.f7_merchant_bought) {
        next.activeDialog = {
          speaker: '7F 批发商人',
          text: '我的 5 把黄钥匙已经全卖给你啦，祝你顺利击败 10 楼的骷髅队长！',
        };
        return;
      }
      next.activeDialog = {
        speaker: '7F 批发商人',
        text: '我手头正好有一捆 5 把黄钥匙，打包只要 50 金币，要全收吗？',
        choices: [
          { id: 'buy_5y_50', label: '打包购买 5 把黄钥匙（50 金币）' },
          { id: 'close', label: '稍后再说' },
        ],
      };
      return;
    }
  }
}

function handlePostMoveTriggers(next: GameSnapshot): void {
  // 3F Demon King Zeno ambush (classic 50F event)
  if (next.hero.floor === 3 && !next.flags.f3_ambush_done && next.hero.pos.x >= 4) {
    next.flags.f3_ambush_done = true;
    next.hero.hp = Math.min(next.hero.hp, 400);
    next.hero.floor = 2;
    next.hero.pos = { x: 3, y: 5 };
    next.activeDialog = {
      speaker: '魔王 泽诺',
      text: '愚蠢的勇者，竟敢独自闯入魔塔！卫兵，把他打伤关进 2 楼地牢！',
    };
    next.logs = pushLog(next.logs, '遭遇 3F 魔王伏击！生命降至 400，被关入 2F 地牢。');
    return;
  }

  // 10F Skeleton Captain boss ambush
  if (next.hero.floor === 10 && !next.flags.f10_ambush_triggered && next.hero.pos.y <= 6) {
    next.flags.f10_ambush_triggered = true;
    next.floors[10][7][5] = { kind: 'door_iron' };
    next.activeDialog = {
      speaker: '骷髅队长',
      text: '居然能一路杀到 10 楼！铁门已落锁，先过我手下的骷髅军团这一关吧！',
    };
    next.logs = pushLog(next.logs, '触发 10F 骷髅队长伏击！身后铁门已锁死。');
  }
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

  if (action.type === 'SHOP_CLOSE') {
    if (!state.activeShop) return state;
    return { ...state, activeShop: null };
  }

  if (action.type === 'DIALOG_CLOSE') {
    if (!state.activeDialog) return state;
    return { ...state, activeDialog: null };
  }

  if (action.type === 'DIALOG_CHOICE') {
    if (!state.activeDialog) return state;
    if (action.choiceId === 'close') {
      return { ...state, activeDialog: null };
    }
    const next = snapshotOf(state);
    if (action.choiceId === 'buy_y_10') {
      if (next.hero.gold < 10) {
        next.logs = pushLog(next.logs, '金币不足（需要 10 金币）。');
        return { ...state, logs: next.logs };
      }
      next.hero.gold -= 10;
      next.hero.keys.yellow += 1;
      next.logs = pushLog(next.logs, '花费 10 金币购买了 1 把黄钥匙。');
    } else if (action.choiceId === 'buy_b_50') {
      if (next.hero.gold < 50) {
        next.logs = pushLog(next.logs, '金币不足（需要 50 金币）。');
        return { ...state, logs: next.logs };
      }
      next.hero.gold -= 50;
      next.hero.keys.blue += 1;
      next.logs = pushLog(next.logs, '花费 50 金币购买了 1 把蓝钥匙。');
    } else if (action.choiceId === 'buy_5y_50') {
      if (next.flags.f7_merchant_bought) {
        next.activeDialog = null;
        return { ...next, history: state.history };
      }
      if (next.hero.gold < 50) {
        next.logs = pushLog(next.logs, '金币不足（需要 50 金币）。');
        return { ...state, logs: next.logs };
      }
      next.hero.gold -= 50;
      next.hero.keys.yellow += 5;
      next.flags.f7_merchant_bought = true;
      next.activeDialog = null;
      next.logs = pushLog(next.logs, '花费 50 金币打包购入 5 把黄钥匙！');
    }
    return {
      ...next,
      history: [...state.history, snapshotOf(state)],
    };
  }

  if (action.type === 'SHOP_BUY') {
    if (!state.activeShop) return state;
    const price = getShopPrice(state.hero.shopCount);
    if (state.hero.gold < price) {
      return {
        ...state,
        logs: pushLog(state.logs, `金币不足！本次祭坛强化需要 ${price} 金币。`),
      };
    }

    const next = snapshotOf(state);
    const offer = next.activeShop!;
    next.hero.gold -= price;
    next.hero.shopCount += 1;

    if (action.stat === 'hp') {
      next.hero.hp += offer.hpGain;
      next.logs = pushLog(
        next.logs,
        `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：生命 +${offer.hpGain}。`,
      );
    } else if (action.stat === 'atk') {
      next.hero.atk += offer.atkGain;
      next.logs = pushLog(
        next.logs,
        `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：攻击 +${offer.atkGain}。`,
      );
    } else {
      next.hero.def += offer.defGain;
      next.logs = pushLog(
        next.logs,
        `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：防御 +${offer.defGain}。`,
      );
    }

    return {
      ...next,
      history: [...state.history, snapshotOf(state)],
    };
  }

  if (action.type === 'WARP_FLOOR') {
    if (state.activeShop || state.activeDialog) return state;
    // Prevent warping out of locked 10F boss room or 2F jail before rescue
    if (state.hero.floor === 10 && state.flags.f10_ambush_triggered && !state.flags.f10_boss_defeated) {
      return {
        ...state,
        logs: pushLog(state.logs, '10F 决战铁门已锁死，击败骷髅队长后才能传送！'),
      };
    }
    if (state.hero.floor === 2 && state.flags.f3_ambush_done && !state.flags.f2_thief_rescued) {
      return {
        ...state,
        logs: pushLog(state.logs, '被困地牢中，请先与左侧的小偷对话！'),
      };
    }
    const target = action.floor;
    if (target < 1 || target > state.hero.maxFloor || target === state.hero.floor) {
      return state;
    }
    const def = FLOOR_DEFS[target];
    if (!def) return state;

    const next = snapshotOf(state);
    next.hero.floor = target;
    next.hero.pos = { ...def.upSpawn };
    next.logs = pushLog(next.logs, `使用风之罗盘传送至 ${def.name}。`);
    return {
      ...next,
      history: [...state.history, snapshotOf(state)],
    };
  }

  // Block movement while a modal is open
  if (state.activeShop || state.activeDialog) {
    return state;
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

  if (target.kind === 'door_iron') {
    return {
      ...state,
      logs: pushLog(state.logs, '这是一扇机关铁门，需要触发特定机关或击败守卫才能开启。'),
    };
  }

  if (target.kind === 'shop') {
    return {
      ...state,
      activeShop: getShopOfferForFloor(state.hero.floor),
    };
  }

  const next = snapshotOf(state);
  const grid = next.floors[next.hero.floor];
  const cell = grid[ny][nx];
  const mult = floorZoneMultiplier(next.hero.floor);

  switch (cell.kind) {
    case 'floor': {
      next.hero.pos = { x: nx, y: ny };
      handlePostMoveTriggers(next);
      break;
    }

    case 'wall_hidden': {
      grid[ny][nx] = { kind: 'floor' };
      next.logs = pushLog(next.logs, '发现暗墙！墙壁轰然坍塌，露出隐藏通道。');
      break;
    }

    case 'npc': {
      if (cell.npcId) {
        interactNpc(next, cell.npcId, nx, ny);
      }
      break;
    }

    case 'door_yellow': {
      const res = tryOpenDoor(next.hero, 'yellow', '黄', next.logs);
      if (!res.opened) return { ...state, logs: res.logs };
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_blue': {
      const res = tryOpenDoor(next.hero, 'blue', '蓝', next.logs);
      if (!res.opened) return { ...state, logs: res.logs };
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_red': {
      const res = tryOpenDoor(next.hero, 'red', '红', next.logs);
      if (!res.opened) return { ...state, logs: res.logs };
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

    case 'sword_iron': {
      next.hero.atk += 10;
      next.hero.weapon = '铁剑 (+10)';
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '获得【铁剑】！攻击力 +10。');
      break;
    }

    case 'shield_iron': {
      next.hero.def += 10;
      next.hero.shield = '铁盾 (+10)';
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '获得【铁盾】！防御力 +10。');
      break;
    }

    case 'stairs_up': {
      const targetFloor = next.hero.floor + 1;
      const def = FLOOR_DEFS[targetFloor];
      if (!def) {
        if (next.hero.floor === 10 && next.flags.f10_boss_defeated) {
          next.zone1Cleared = true;
          next.activeDialog = {
            speaker: '第一大区通关',
            text: `恭喜通关魔塔 1F–10F！最终属性：生命 ${next.hero.hp} / 攻击 ${next.hero.atk} / 防御 ${next.hero.def} / 金币 ${next.hero.gold}。下一阶段将开放 11F–20F（银剑、银盾与吸血鬼区域）！`,
          };
          next.logs = pushLog(next.logs, '🎉 恭喜通关 1F–10F 第一大区！');
          break;
        }
        return {
          ...state,
          logs: pushLog(state.logs, `当前版本最高开放至 ${next.hero.floor}F。`),
        };
      }
      next.hero.floor = targetFloor;
      next.hero.maxFloor = Math.max(next.hero.maxFloor, targetFloor);
      next.hero.pos = { ...def.upSpawn };
      next.logs = pushLog(next.logs, `登上 ${def.name}。`);
      break;
    }

    case 'stairs_down': {
      const targetFloor = next.hero.floor - 1;
      const def = FLOOR_DEFS[targetFloor];
      if (!def) return state;
      next.hero.floor = targetFloor;
      next.hero.pos = { ...def.downSpawn };
      next.logs = pushLog(next.logs, `回到 ${def.name}。`);
      break;
    }

    case 'monster': {
      const monster = cell.monsterId ? MONSTERS[cell.monsterId] : undefined;
      if (!monster) return state;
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

      // 8F dual Primary Guards trigger -> open Iron Door
      if (
        next.hero.floor === 8 &&
        monster.id === 'primary_guard' &&
        !next.flags.f8_guards_cleared &&
        !hasMonsterOnFloor(grid, 'primary_guard')
      ) {
        next.flags.f8_guards_cleared = true;
        clearAllIronDoors(grid);
        next.logs = pushLog(next.logs, '8F 两名初级卫兵已全部击败！中央机关铁门开启！');
      }

      // 10F Skeleton Captain boss defeated -> open all 10F iron doors
      if (next.hero.floor === 10 && monster.id === 'skeleton_captain') {
        next.flags.f10_boss_defeated = true;
        clearAllIronDoors(grid);
        next.activeDialog = {
          speaker: '战斗胜利',
          text: '你击败了 10F 镇守者【骷髅队长】！左右两侧的宝库与通往 11F 的机关铁门已全部开启！',
        };
        next.logs = pushLog(next.logs, '击败 10F BOSS【骷髅队长】！全层机关门已开启！');
      }
      break;
    }
  }

  return {
    ...next,
    history: [...state.history, snapshotOf(state)],
  };
}
