import { simulateCombat } from './combat';
import { getShopOfferForFloor, getShopPrice } from './shop';
import type {
  Direction,
  GameAction,
  GameSnapshot,
  GameState,
  HeroState,
  KeyColor,
  PendingCutsceneId,
  Tile,
} from './types';
import { BOARD_SIZE, FLOOR_DEFS, buildTileGrid } from '../data/floors';
import { MONSTERS } from '../data/monsters';

const MAX_LOGS = 60;

const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

function cloneTile(tile: Tile): Tile {
  return {
    ...tile,
    openRule: tile.openRule
      ? {
          ...tile.openRule,
          gates: [...tile.openRule.gates],
          monsters: [...tile.openRule.monsters],
        }
      : undefined,
  };
}

function cloneFloors(floors: Record<number, Tile[][]>): Record<number, Tile[][]> {
  const out: Record<number, Tile[][]> = {};
  for (const [k, grid] of Object.entries(floors)) {
    out[Number(k)] = grid.map((row) => row.map(cloneTile));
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
    notes: [...state.notes],
    activeShop: state.activeShop ? { ...state.activeShop } : null,
    activeDialog: state.activeDialog
      ? {
          ...state.activeDialog,
          choices: state.activeDialog.choices?.map((c) => ({ ...c })),
        }
      : null,
    pendingCutscene: state.pendingCutscene,
    zone1Cleared: state.zone1Cleared,
  };
}

function pushLog(logs: string[], entry: string): string[] {
  return [entry, ...logs].slice(0, MAX_LOGS);
}

function floorZoneMultiplier(floor: number): number {
  return Math.max(1, Math.floor((floor - 1) / 10) + 1);
}

function setCell(grid: Tile[][], idx: number, tile: Tile): void {
  const x = idx % BOARD_SIZE;
  const y = Math.floor(idx / BOARD_SIZE);
  grid[y][x] = tile;
}

function getCell(grid: Tile[][], idx: number): Tile {
  const x = idx % BOARD_SIZE;
  const y = Math.floor(idx / BOARD_SIZE);
  return grid[y][x];
}

export function createInitialState(): GameState {
  const floors: Record<number, Tile[][]> = {};
  for (const [floorNum, def] of Object.entries(FLOOR_DEFS)) {
    floors[Number(floorNum)] = buildTileGrid(def.cells);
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
      facing: 'up',
      shopCount: 0,
      weapon: '无',
      shield: '无',
      hasCompass: false,
      hasBook: false,
      hasNotepad: false,
    },
    floors,
    flags: {},
    logs: ['踏入魔塔 1F。方向键 / WASD 或鼠标点击寻路，Z 无限撤回。'],
    notes: [],
    activeShop: null,
    activeDialog: null,
    pendingCutscene: null,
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
    case '1': {
      next.activeDialog = {
        speaker: '小偷',
        portraitKey: 'thief',
        text: '嘘……我正在挖一条逃生暗道，等会儿见！',
      };
      return;
    }

    case '2': {
      grid[y][x] = { kind: 'floor' };
      next.hero.gold += 1000;
      next.activeDialog = {
        speaker: '2F 贤者',
        portraitKey: 'wise',
        text: '谢谢你救了我！为了报答你，请收下这 1000 金币。',
      };
      next.logs = pushLog(next.logs, '解救 2F 贤者，获得 1000 金币！');
      return;
    }

    case '3': {
      grid[y][x] = { kind: 'floor' };
      const atkBonus = Math.max(3, Math.floor(next.hero.atk * 0.03));
      const defBonus = Math.max(3, Math.floor(next.hero.def * 0.03));
      next.hero.atk += atkBonus;
      next.hero.def += defBonus;
      next.activeDialog = {
        speaker: '2F 商人',
        portraitKey: 'business',
        text: `感谢你的搭救！我为你强化了装备，攻击 +${atkBonus}，防御 +${defBonus}！`,
      };
      next.logs = pushLog(next.logs, `解救 2F 商人，攻击 +${atkBonus}、防御 +${defBonus}！`);
      return;
    }

    case '02': {
      grid[y][x] = { kind: 'floor' };
      next.hero.hasBook = true;
      const tip = '3F 贤者：怪物手册可以精确预测本层各类怪物的战损与减伤临界值。';
      next.notes = [...next.notes, tip];
      next.activeDialog = {
        speaker: '3F 贤者',
        portraitKey: 'wise',
        text: '我可以给你【怪物手册】，它可以预测出当前楼层各类怪物对你的伤害与减伤临界值。',
      };
      next.logs = pushLog(next.logs, '获得【怪物手册】！');
      return;
    }

    case '0401': {
      grid[y][x] = { kind: 'floor' };
      const tip = '4F 贤者：有些机关门不能用钥匙打开，只有打败它的守卫后才会自动开启。';
      next.notes = [...next.notes, tip];
      next.activeDialog = {
        speaker: '4F 贤者',
        portraitKey: 'wise',
        text: '有些门不能用钥匙打开，只有当你打败它的守卫后才会自动打开。',
      };
      next.logs = pushLog(next.logs, '与 4F 贤者交谈，记录了机关门情报。');
      return;
    }

    case '0601': {
      grid[y][x] = { kind: 'floor' };
      const tip = '6F 贤者：在商人处购买商品后再与其对话，他会告诉你重要秘密。';
      next.notes = [...next.notes, tip];
      next.activeDialog = {
        speaker: '6F 贤者',
        portraitKey: 'wise',
        text: '你购买了礼物后再与商人对话，他会告诉你一些重要的消息。',
      };
      next.logs = pushLog(next.logs, '与 6F 贤者交谈，记录了商人秘密。');
      return;
    }

    case '0602': {
      if (next.flags.f6_merchant_bought) {
        const tip = '6F 商人：5F 右下角与 9F 右侧都藏着暗墙，直接撞上去就能打开！';
        if (!next.notes.includes(tip)) next.notes = [...next.notes, tip];
        grid[y][x] = { kind: 'floor' };
        next.activeDialog = {
          speaker: '6F 商人',
          portraitKey: 'business',
          text: '看在你这么爽快的份上告诉你一个秘密：5 楼右下角藏着铁剑的密室、9 楼右侧通往铁盾的通道，都藏有可以直接撞开的暗墙！',
        };
        return;
      }
      next.activeDialog = {
        speaker: '6F 商人',
        portraitKey: 'business',
        text: '我有一把蓝钥匙，你出 50 个金币就卖给你。',
        choices: [
          { id: 'buy_6f_blue', label: '购买 1 把蓝钥匙（50 金币）' },
          { id: 'close', label: '暂不需要' },
        ],
      };
      return;
    }

    case '0701': {
      if (next.flags.f7_merchant_bought) {
        const tip = '7F 商人：4F 祭坛商店每次强化都会大幅涨价（20→40→80→140…），务必精打细算。';
        if (!next.notes.includes(tip)) next.notes = [...next.notes, tip];
        grid[y][x] = { kind: 'floor' };
        next.activeDialog = {
          speaker: '7F 商人',
          portraitKey: 'business',
          text: '送你一句忠告：4 楼贪婪之神祭坛的费用会越涨越快（20 → 40 → 80 → 140…），前期先拿 5 楼铁剑和 9 楼铁盾再强化最划算！',
        };
        return;
      }
      next.activeDialog = {
        speaker: '7F 商人',
        portraitKey: 'business',
        text: '我有五把黄钥匙，你出 50 个金币就卖给你。',
        choices: [
          { id: 'buy_7f_yellow5', label: '购买 5 把黄钥匙（50 金币）' },
          { id: 'close', label: '暂不需要' },
        ],
      };
      return;
    }
  }
}

export function applyCutsceneOutcome(next: GameSnapshot, cutsceneId: PendingCutsceneId): void {
  next.pendingCutscene = null;

  switch (cutsceneId) {
    case '01': {
      // 3F Demon King Ambush -> 2F Jail Escape
      next.flags.f3_ambush_done = true;
      setCell(next.floors[3], 92, { kind: 'floor' }); // clear event 01 on 3F
      next.hero.floor = 2;
      next.hero.pos = { x: 2, y: 7 }; // index 79
      next.hero.facing = 'up';
      next.hero.hp = Math.min(next.hero.hp, 400);
      // Thief digs escape wall at 67 (1,6) and leaves jail (68 -> gone)
      setCell(next.floors[2], 67, { kind: 'floor' });
      setCell(next.floors[2], 68, { kind: 'floor' });
      next.logs = pushLog(
        next.logs,
        '遭遇 3F 魔王泽诺与魔法警卫伏击！生命降至 400，被关入 2F 地牢；小偷挖开左侧暗道助你脱困。',
      );
      return;
    }

    case '1001': {
      // 10F Skeleton Captain Ambush: Captain retreats to (5,0), 8 skeletons surround hero at (5,4), 4 green gates lock
      next.flags.f10_ambush_triggered = true;
      const g10 = next.floors[10];
      setCell(g10, 49, { kind: 'floor' }); // clear event 1001

      // Move Skeleton Captain from 38 (5,3) to 5 (5,0)
      setCell(g10, 38, { kind: 'floor' });
      setCell(g10, 5, { kind: 'monster', monsterId: 'monster08', eventId: '1003' });

      // Clear source positions of the 8 skeletons & walls at 59, 61
      const moves: Array<[number, number]> = [
        [34, 60],
        [22, 59],
        [23, 48],
        [24, 37],
        [42, 38],
        [30, 61],
        [31, 50],
        [32, 39],
      ];
      const movingTiles = moves.map(([from]) => cloneTile(getCell(g10, from)));
      for (const [from] of moves) {
        setCell(g10, from, { kind: 'floor' });
      }
      setCell(g10, 59, { kind: 'floor' });
      setCell(g10, 61, { kind: 'floor' });

      const ringRule = {
        gateType: 'door_green' as const,
        gates: [27],
        monsters: [37, 38, 39, 48, 50, 59, 60, 61],
      };
      moves.forEach(([, to], i) => {
        const tile = movingTiles[i];
        setCell(g10, to, {
          kind: 'monster',
          monsterId: tile.monsterId ?? 'monster05',
          openRule: { ...ringRule, gates: [...ringRule.gates], monsters: [...ringRule.monsters] },
        });
      });

      // Lock 4 green gates around the arena
      for (const gateIdx of [27, 36, 40, 71]) {
        setCell(g10, gateIdx, { kind: 'door_green' });
      }
      next.logs = pushLog(next.logs, '触发 10F 骷髅队长伏击！8 名骷髅合围，四面机关门已落锁！');
      return;
    }

    case '1002': {
      setCell(next.floors[10], 16, { kind: 'floor' });
      next.logs = pushLog(next.logs, '骷髅队长发起最终决斗！');
      return;
    }

    case '1003': {
      next.flags.f10_boss_defeated = true;
      const g10 = next.floors[10];
      // Spawn 12 treasures in side vaults
      for (const idx of [22, 23, 24]) setCell(g10, idx, { kind: 'gem_red' });
      for (const idx of [30, 31, 32]) setCell(g10, idx, { kind: 'gem_blue' });
      for (const idx of [33, 34, 35]) setCell(g10, idx, { kind: 'potion_blue' });
      for (const idx of [41, 42, 43]) setCell(g10, idx, { kind: 'key_yellow' });

      // Open the remaining green gates & reveal 11F stairs + Thief event
      for (const idx of [36, 40, 71]) setCell(g10, idx, { kind: 'floor' });
      setCell(g10, 93, { kind: 'event', eventId: '1004' });
      setCell(g10, 115, { kind: 'stairs_up' });
      next.logs = pushLog(next.logs, '击败 10F BOSS【骷髅队长】！左右宝库已刷新 12 件宝物，通往 11F 的楼梯已开启！');
      return;
    }

    case '1004': {
      setCell(next.floors[10], 93, { kind: 'floor' });
      const tip = '10F 小偷：银盾在 11 楼，银剑在 17 楼。';
      if (!next.notes.includes(tip)) next.notes = [...next.notes, tip];
      next.logs = pushLog(next.logs, '小偷现身道谢，并透露银盾在 11F、银剑在 17F！');
      return;
    }
  }
}

export function step(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESTART') {
    return createInitialState();
  }

  if (action.type === 'UNDO') {
    if (state.history.length === 0) return state;
    const prev = state.history[state.history.length - 1];
    return {
      ...snapshotOf(prev),
      history: state.history.slice(0, -1),
    };
  }

  if (action.type === 'FINISH_CUTSCENE') {
    if (state.pendingCutscene !== action.cutsceneId) return state;
    const next = snapshotOf(state);
    applyCutsceneOutcome(next, action.cutsceneId);
    return {
      ...next,
      history: state.history,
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
    if (action.choiceId === 'buy_6f_blue') {
      if (next.hero.gold < 50) {
        return { ...state, logs: pushLog(state.logs, '金币不足（需要 50 金币）。') };
      }
      next.hero.gold -= 50;
      next.hero.keys.blue += 1;
      next.flags.f6_merchant_bought = true;
      next.activeDialog = null;
      next.logs = pushLog(next.logs, '花费 50 金币购买了 1 把蓝钥匙！（再和商人对话可获知秘密）');
    } else if (action.choiceId === 'buy_7f_yellow5') {
      if (next.hero.gold < 50) {
        return { ...state, logs: pushLog(state.logs, '金币不足（需要 50 金币）。') };
      }
      next.hero.gold -= 50;
      next.hero.keys.yellow += 5;
      next.flags.f7_merchant_bought = true;
      next.activeDialog = null;
      next.logs = pushLog(next.logs, '花费 50 金币打包购入 5 把黄钥匙！（再和商人对话可获知忠告）');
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
      next.logs = pushLog(next.logs, `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：生命 +${offer.hpGain}。`);
    } else if (action.stat === 'atk') {
      next.hero.atk += offer.atkGain;
      next.logs = pushLog(next.logs, `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：攻击 +${offer.atkGain}。`);
    } else {
      next.hero.def += offer.defGain;
      next.logs = pushLog(next.logs, `祭坛强化（第 ${next.hero.shopCount} 次，花费 ${price}G）：防御 +${offer.defGain}。`);
    }

    return {
      ...next,
      history: [...state.history, snapshotOf(state)],
    };
  }

  if (action.type === 'WARP_FLOOR') {
    if (state.activeShop || state.activeDialog || state.pendingCutscene) return state;
    if (!state.hero.hasCompass) {
      return { ...state, logs: pushLog(state.logs, '尚未获得【风之罗盘】（可在 1F 左下角密室拾取）。') };
    }
    if (state.hero.floor === 10 && state.flags.f10_ambush_triggered && !state.flags.f10_boss_defeated) {
      return { ...state, logs: pushLog(state.logs, '10F 决战机关门已锁死，击败骷髅队长后才能传送！') };
    }
    const target = action.floor;
    if (target < 1 || target > state.hero.maxFloor || target === state.hero.floor) return state;
    const def = FLOOR_DEFS[target];
    if (!def) return state;

    const next = snapshotOf(state);
    next.hero.floor = target;
    next.hero.pos = { ...def.upSpawn };
    next.hero.facing = 'down';
    next.logs = pushLog(next.logs, `使用风之罗盘传送至 ${def.name}。`);
    return {
      ...next,
      history: [...state.history, snapshotOf(state)],
    };
  }

  if (state.activeShop || state.activeDialog || state.pendingCutscene) {
    return state;
  }

  const { dx, dy } = DIR_DELTA[action.dir];
  const nx = state.hero.pos.x + dx;
  const ny = state.hero.pos.y + dy;

  if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) {
    return state.hero.facing === action.dir
      ? state
      : { ...state, hero: { ...state.hero, facing: action.dir } };
  }

  const currentGrid = state.floors[state.hero.floor];
  const target = currentGrid[ny][nx];

  if (target.kind === 'wall' || target.kind === 'shop_left' || target.kind === 'shop_right') {
    return state.hero.facing === action.dir
      ? state
      : { ...state, hero: { ...state.hero, facing: action.dir } };
  }

  if (target.kind === 'door_green' || target.kind === 'door_rail') {
    return {
      ...state,
      hero: { ...state.hero, facing: action.dir },
      logs: pushLog(state.logs, '这是一扇机关门，需要击败对应的守卫才能自动开启。'),
    };
  }

  if (target.kind === 'shop_center') {
    return {
      ...state,
      hero: { ...state.hero, facing: action.dir },
      activeShop: getShopOfferForFloor(state.hero.floor),
    };
  }

  const next = snapshotOf(state);
  next.hero.facing = action.dir;
  const grid = next.floors[next.hero.floor];
  const cell = grid[ny][nx];
  const mult = floorZoneMultiplier(next.hero.floor);

  switch (cell.kind) {
    case 'floor': {
      next.hero.pos = { x: nx, y: ny };
      break;
    }

    case 'event': {
      next.hero.pos = { x: nx, y: ny };
      if (
        cell.eventId === '01' ||
        cell.eventId === '1001' ||
        cell.eventId === '1002' ||
        cell.eventId === '1004'
      ) {
        next.pendingCutscene = cell.eventId;
      }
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
      if (!res.opened) return { ...state, hero: { ...state.hero, facing: action.dir }, logs: res.logs };
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_blue': {
      const res = tryOpenDoor(next.hero, 'blue', '蓝', next.logs);
      if (!res.opened) return { ...state, hero: { ...state.hero, facing: action.dir }, logs: res.logs };
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = res.logs;
      break;
    }

    case 'door_red': {
      const res = tryOpenDoor(next.hero, 'red', '红', next.logs);
      if (!res.opened) return { ...state, hero: { ...state.hero, facing: action.dir }, logs: res.logs };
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

    case 'compass': {
      next.hero.hasCompass = true;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '获得【风之罗盘】！现在可以在左侧栏自由传送到任意已达楼层。');
      break;
    }

    case 'notepad': {
      next.hero.hasNotepad = true;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, '获得【记事本】！已自动收录所有贤者与商人的关键情报。');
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
            portraitKey: 'player_icon',
            text: `恭喜通关经典 50 层魔塔 1F–10F！终局属性：生命 ${next.hero.hp} / 攻击 ${next.hero.atk} / 防御 ${next.hero.def} / 金币 ${next.hero.gold}。下一阶段将开放 11F–20F（银盾、银剑与吸血鬼区域）！`,
          };
          next.logs = pushLog(next.logs, '🎉 恭喜通关 1F–10F 第一大区！');
          break;
        }
        return { ...state, logs: pushLog(state.logs, `当前版本最高开放至 ${next.hero.floor}F。`) };
      }
      next.hero.floor = targetFloor;
      next.hero.maxFloor = Math.max(next.hero.maxFloor, targetFloor);
      next.hero.pos = { ...def.upSpawn };
      next.hero.facing = 'down';
      next.logs = pushLog(next.logs, `登上 ${def.name}。`);
      break;
    }

    case 'stairs_down': {
      const targetFloor = next.hero.floor - 1;
      const def = FLOOR_DEFS[targetFloor];
      if (!def) return state;
      next.hero.floor = targetFloor;
      next.hero.pos = { ...def.downSpawn };
      next.hero.facing = 'down';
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
        return { ...state, hero: { ...state.hero, facing: action.dir }, logs: pushLog(state.logs, reason) };
      }

      const openRule = cell.openRule;
      const monsterEvent = cell.eventId;

      next.hero.hp -= preview.damage;
      next.hero.gold += monster.gold;
      grid[ny][nx] = { kind: 'floor' };
      next.hero.pos = { x: nx, y: ny };
      next.logs = pushLog(next.logs, `击败 ${monster.name}：损血 ${preview.damage}，金币 +${monster.gold}。`);

      if (openRule) {
        const allDead = openRule.monsters.every((mIdx) => getCell(grid, mIdx).kind !== 'monster');
        if (allDead) {
          for (const gIdx of openRule.gates) {
            setCell(grid, gIdx, { kind: 'floor' });
          }
          next.logs = pushLog(next.logs, '守卫已全部肃清！机关门随之开启！');
        }
      }

      if (monsterEvent === '1003') {
        next.pendingCutscene = '1003';
      }
      break;
    }
  }

  return {
    ...next,
    history: [...state.history, snapshotOf(state)],
  };
}
