import './styles.css';
import { sound } from './audio/sound';
import { simulateCombat } from './core/combat';
import { createInitialState, step } from './core/engine';
import { findSafePath } from './core/pathfinding';
import { getShopPrice } from './core/shop';
import { localStorageAdapter } from './core/storage';
import type { Direction, GameAction, GameState, MonsterDef, Position } from './core/types';
import { BOARD_SIZE, FLOOR_DEFS } from './data/floors';
import { MONSTERS } from './data/monsters';
import { TILE_PX, renderBoard } from './render/canvasRenderer';
import { getSpriteDataUrl } from './render/sprites';
import { vfx } from './render/vfx';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const floorBadge = document.getElementById('floor-badge')!;
const statHp = document.getElementById('stat-hp')!;
const statAtk = document.getElementById('stat-atk')!;
const statDef = document.getElementById('stat-def')!;
const statGold = document.getElementById('stat-gold')!;
const equipWeapon = document.getElementById('equip-weapon')!;
const equipShield = document.getElementById('equip-shield')!;
const keyYellow = document.getElementById('key-yellow')!;
const keyBlue = document.getElementById('key-blue')!;
const keyRed = document.getElementById('key-red')!;
const floorWarp = document.getElementById('floor-warp')!;
const monsterBook = document.getElementById('monster-book')!;
const eventLog = document.getElementById('event-log')!;

const btnSfx = document.getElementById('btn-sfx') as HTMLButtonElement;
const btnBgm = document.getElementById('btn-bgm') as HTMLButtonElement;

const shopModal = document.getElementById('shop-modal')!;
const shopTitle = document.getElementById('shop-title')!;
const shopPriceLine = document.getElementById('shop-price-line')!;
const shopBuyHp = document.getElementById('shop-buy-hp') as HTMLButtonElement;
const shopBuyAtk = document.getElementById('shop-buy-atk') as HTMLButtonElement;
const shopBuyDef = document.getElementById('shop-buy-def') as HTMLButtonElement;
const shopClose = document.getElementById('shop-close') as HTMLButtonElement;

const dialogModal = document.getElementById('dialog-modal')!;
const dialogSpeaker = document.getElementById('dialog-speaker')!;
const dialogText = document.getElementById('dialog-text')!;
const dialogChoices = document.getElementById('dialog-choices')!;

let state: GameState = createInitialState();
let heroFacingLeft = false;
let hoverTile: Position | null = null;
let hoverPath: Position[] = [];
let autoWalkQueue: Direction[] = [];
let autoWalkTimer: number | null = null;

function stopAutoWalk(): void {
  autoWalkQueue = [];
  if (autoWalkTimer !== null) {
    window.clearTimeout(autoWalkTimer);
    autoWalkTimer = null;
  }
}

function updateHoverPath(): void {
  if (!hoverTile || state.activeShop || state.activeDialog) {
    hoverPath = [];
    return;
  }
  const grid = state.floors[state.hero.floor];
  const res = findSafePath(grid, state.hero.pos, hoverTile);
  hoverPath = res ? res.points : [];
}

/**
 * Diffs prev -> next to trigger crisp SFX and VFX while keeping engine.ts 100% pure.
 */
function triggerFeedback(prev: GameState, next: GameState, action: GameAction): void {
  if (action.type === 'UNDO') {
    if (prev.history.length > 0) sound.playUndo();
    return;
  }
  if (action.type === 'RESTART') {
    sound.playStairs();
    return;
  }
  if (action.type === 'SHOP_BUY') {
    if (next.hero.shopCount > prev.hero.shopCount) {
      sound.playShopBuy();
      vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#facc15', 14);
    } else {
      sound.playBlocked();
    }
    return;
  }
  if (action.type === 'WARP_FLOOR') {
    if (next.hero.floor !== prev.hero.floor) {
      sound.playStairs();
      vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#38bdf8', 12);
    } else {
      sound.playBlocked();
    }
    return;
  }
  if (action.type !== 'MOVE') return;

  if (action.dir === 'left') heroFacingLeft = true;
  if (action.dir === 'right') heroFacingLeft = false;

  // Ambush triggers
  if (!prev.flags.f3_ambush_done && next.flags.f3_ambush_done) {
    sound.playAmbush();
    vfx.triggerShake(7, 280);
    return;
  }
  if (!prev.flags.f10_ambush_triggered && next.flags.f10_ambush_triggered) {
    sound.playAmbush();
    vfx.triggerShake(6, 240);
    return;
  }

  // Floor changed via stairs
  if (next.hero.floor !== prev.hero.floor) {
    sound.playStairs();
    vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#fde047', 12);
    return;
  }

  // Zone 1 cleared
  if (!prev.zone1Cleared && next.zone1Cleared) {
    sound.playFanfare();
    vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#facc15', 24);
    return;
  }

  // Compute intended target cell
  const delta = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 },
  }[action.dir];
  const tx = prev.hero.pos.x + delta.dx;
  const ty = prev.hero.pos.y + delta.dy;
  if (tx < 0 || tx >= BOARD_SIZE || ty < 0 || ty >= BOARD_SIZE) return;

  const prevTile = prev.floors[prev.hero.floor][ty][tx];
  const moved = next.hero.pos.x !== prev.hero.pos.x || next.hero.pos.y !== prev.hero.pos.y;

  // Hidden wall broken
  if (prevTile.kind === 'wall_hidden' && next.floors[next.hero.floor][ty][tx].kind === 'floor') {
    sound.playWallBreak();
    vfx.spawnBurst(tx, ty, '#94a3b8', 16);
    vfx.spawnText(tx, ty, '发现暗墙!', '#fde68a');
    vfx.triggerShake(3.5, 160);
    return;
  }

  // Shop / NPC interaction
  if (!prev.activeShop && next.activeShop) {
    sound.playPickupKey();
    return;
  }
  if (!prev.activeDialog && next.activeDialog) {
    sound.playPickupKey();
    return;
  }

  // Blocked (locked door / unbeatable monster / iron door)
  if (!moved) {
    if (prevTile.kind !== 'wall') {
      sound.playBlocked();
      vfx.triggerShake(2.5, 100);
    }
    return;
  }

  // Moved onto target tile: check what was there
  switch (prevTile.kind) {
    case 'monster': {
      const dmg = prev.hero.hp - next.hero.hp;
      const monster = prevTile.monsterId ? MONSTERS[prevTile.monsterId] : undefined;
      const isBoss = Boolean(monster?.isBoss);
      vfx.spawnSlash(tx, ty, isBoss ? '#f43f5e' : '#fef08a');
      vfx.spawnBurst(tx, ty, monster?.color ?? '#f87171', isBoss ? 22 : 12);
      vfx.spawnText(tx, ty, dmg > 0 ? `-${dmg}` : '无伤!', dmg > 0 ? '#f87171' : '#4ade80');
      if (isBoss) {
        sound.playFanfare();
        vfx.triggerShake(6, 260);
      } else {
        sound.playCombat(dmg > 80);
        if (dmg > 40) vfx.triggerShake(3.5, 140);
      }
      return;
    }
    case 'door_yellow':
    case 'door_blue':
    case 'door_red':
      sound.playDoor();
      vfx.spawnBurst(tx, ty, prevTile.kind === 'door_yellow' ? '#facc15' : prevTile.kind === 'door_blue' ? '#60a5fa' : '#f87171', 10);
      return;
    case 'key_yellow':
    case 'key_blue':
    case 'key_red':
      sound.playPickupKey();
      vfx.spawnBurst(tx, ty, '#facc15', 8);
      vfx.spawnText(tx, ty, prevTile.kind === 'key_yellow' ? '+1 黄钥' : prevTile.kind === 'key_blue' ? '+1 蓝钥' : '+1 红钥', '#fde68a');
      return;
    case 'gem_red':
      sound.playPickupGem();
      vfx.spawnBurst(tx, ty, '#fb7185', 12);
      vfx.spawnText(tx, ty, `+${next.hero.atk - prev.hero.atk} 攻击`, '#fda4af');
      return;
    case 'gem_blue':
      sound.playPickupGem();
      vfx.spawnBurst(tx, ty, '#38bdf8', 12);
      vfx.spawnText(tx, ty, `+${next.hero.def - prev.hero.def} 防御`, '#7dd3fc');
      return;
    case 'potion_red':
    case 'potion_blue':
      sound.playPotion();
      vfx.spawnBurst(tx, ty, prevTile.kind === 'potion_red' ? '#f87171' : '#60a5fa', 10);
      vfx.spawnText(tx, ty, `+${next.hero.hp - prev.hero.hp} HP`, '#4ade80');
      return;
    case 'sword_iron':
      sound.playFanfare();
      vfx.spawnBurst(tx, ty, '#facc15', 20);
      vfx.spawnText(tx, ty, '铁剑 +10 攻!', '#fde047');
      return;
    case 'shield_iron':
      sound.playFanfare();
      vfx.spawnBurst(tx, ty, '#38bdf8', 20);
      vfx.spawnText(tx, ty, '铁盾 +10 防!', '#7dd3fc');
      return;
    default:
      sound.playStep();
      return;
  }
}

function dispatch(action: GameAction): void {
  const prev = state;
  state = step(state, action);
  triggerFeedback(prev, state, action);
  updateHoverPath();
  renderUI();
}

function stepAutoWalk(): void {
  if (autoWalkQueue.length === 0 || state.activeShop || state.activeDialog) {
    stopAutoWalk();
    return;
  }
  const dir = autoWalkQueue.shift()!;
  const prevPos = state.hero.pos;
  const prevFloor = state.hero.floor;
  dispatch({ type: 'MOVE', dir });

  // Stop if floor changed, modal opened, or movement was blocked
  if (
    state.hero.floor !== prevFloor ||
    state.activeShop ||
    state.activeDialog ||
    (state.hero.pos.x === prevPos.x && state.hero.pos.y === prevPos.y)
  ) {
    stopAutoWalk();
    return;
  }

  if (autoWalkQueue.length > 0) {
    autoWalkTimer = window.setTimeout(stepAutoWalk, 78);
  } else {
    stopAutoWalk();
  }
}

function collectFloorMonsters(s: GameState): MonsterDef[] {
  const seen = new Set<string>();
  const list: MonsterDef[] = [];
  const grid = s.floors[s.hero.floor];
  for (const row of grid) {
    for (const tile of row) {
      if (tile.kind === 'monster' && tile.monsterId && !seen.has(tile.monsterId)) {
        seen.add(tile.monsterId);
        const def = MONSTERS[tile.monsterId];
        if (def) list.push(def);
      }
    }
  }
  return list.sort((a, b) => a.hp - b.hp);
}

function renderFloorWarp(): void {
  floorWarp.innerHTML = '';
  for (let f = 1; f <= state.hero.maxFloor; f++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `floor-btn${f === state.hero.floor ? ' active' : ''}`;
    btn.textContent = `${f}F`;
    btn.addEventListener('click', () => {
      stopAutoWalk();
      dispatch({ type: 'WARP_FLOOR', floor: f });
    });
    floorWarp.appendChild(btn);
  }
}

function renderModals(): void {
  if (state.activeShop) {
    const offer = state.activeShop;
    const price = getShopPrice(state.hero.shopCount);
    const nextPrice = getShopPrice(state.hero.shopCount + 1);
    const canAfford = state.hero.gold >= price;

    shopTitle.textContent = offer.title;
    shopPriceLine.textContent = `当前强化费用：${price} 金币（下次：${nextPrice} 金币，持有：${state.hero.gold} 金币）`;
    shopBuyHp.textContent = `[1] 生命 +${offer.hpGain}（${price}G）`;
    shopBuyAtk.textContent = `[2] 攻击 +${offer.atkGain}（${price}G）`;
    shopBuyDef.textContent = `[3] 防御 +${offer.defGain}（${price}G）`;
    shopBuyHp.disabled = !canAfford;
    shopBuyAtk.disabled = !canAfford;
    shopBuyDef.disabled = !canAfford;
    shopModal.classList.remove('hidden');
  } else {
    shopModal.classList.add('hidden');
  }

  if (state.activeDialog) {
    dialogSpeaker.textContent = state.activeDialog.speaker;
    dialogText.textContent = state.activeDialog.text;
    dialogChoices.innerHTML = '';

    if (state.activeDialog.choices && state.activeDialog.choices.length > 0) {
      for (const choice of state.activeDialog.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = choice.label;
        if (choice.id === 'close') {
          btn.className = 'btn-secondary';
        }
        btn.addEventListener('click', () => {
          dispatch({ type: 'DIALOG_CHOICE', choiceId: choice.id });
        });
        dialogChoices.appendChild(btn);
      }
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '确定 (Enter / Space)';
      btn.addEventListener('click', () => {
        dispatch({ type: 'DIALOG_CLOSE' });
      });
      dialogChoices.appendChild(btn);
    }
    dialogModal.classList.remove('hidden');
  } else {
    dialogModal.classList.add('hidden');
  }
}

function renderUI(): void {
  const floorDef = FLOOR_DEFS[state.hero.floor];
  floorBadge.textContent = floorDef ? floorDef.name : `${state.hero.floor}F`;
  statHp.textContent = String(state.hero.hp);
  statAtk.textContent = String(state.hero.atk);
  statDef.textContent = String(state.hero.def);
  statGold.textContent = String(state.hero.gold);
  equipWeapon.textContent = state.hero.weapon;
  equipShield.textContent = state.hero.shield;
  keyYellow.textContent = String(state.hero.keys.yellow);
  keyBlue.textContent = String(state.hero.keys.blue);
  keyRed.textContent = String(state.hero.keys.red);

  renderFloorWarp();
  renderModals();

  const monsters = collectFloorMonsters(state);
  if (monsters.length === 0) {
    monsterBook.innerHTML = '<div class="monster-row">本层怪物已清空。</div>';
  } else {
    monsterBook.innerHTML = monsters
      .map((m) => {
        const preview = simulateCombat(state.hero, m);
        const dmgLabel =
          preview.damage === Number.POSITIVE_INFINITY ? '不破防 (∞)' : `损血 ${preview.damage}`;
        const dmgClass = !preview.canWin
          ? 'dmg-danger'
          : preview.damage > state.hero.hp * 0.35
            ? 'dmg-warn'
            : 'dmg-safe';

        let critLine = '';
        if (preview.damage === Number.POSITIVE_INFINITY && preview.critAtkNeeded !== null) {
          critLine = `<div class="monster-crit">破防临界：攻击 +${preview.critAtkNeeded}</div>`;
        } else if (preview.critAtkNeeded !== null && preview.critDamageSaved > 0) {
          critLine = `<div class="monster-crit">减伤临界：攻击 +${preview.critAtkNeeded} 少损 ${preview.critDamageSaved} 血</div>`;
        }

        const iconUrl = getSpriteDataUrl(`${m.id}_0`);
        return `
          <div class="monster-row">
            <div class="monster-head">
              <div class="monster-title">
                <img class="monster-icon" src="${iconUrl}" alt="${m.name}" />
                <span class="monster-name" style="color:${m.color}">${m.name}</span>
              </div>
              <span class="${dmgClass}">${dmgLabel}</span>
            </div>
            <div class="monster-meta">HP ${m.hp} | ATK ${m.atk} | DEF ${m.def} | GOLD ${m.gold}</div>
            ${critLine}
          </div>
        `;
      })
      .join('');
  }

  eventLog.innerHTML = state.logs.map((line) => `<li>${line}</li>`).join('');
}

function tileFromMouseEvent(e: MouseEvent): Position | null {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - rect.left) / rect.width) * BOARD_SIZE);
  const y = Math.floor(((e.clientY - rect.top) / rect.height) * BOARD_SIZE);
  if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return null;
  return { x, y };
}

canvas.addEventListener('mousemove', (e) => {
  hoverTile = tileFromMouseEvent(e);
  updateHoverPath();
});

canvas.addEventListener('mouseleave', () => {
  hoverTile = null;
  hoverPath = [];
});

canvas.addEventListener('click', (e) => {
  if (state.activeShop || state.activeDialog) return;
  const target = tileFromMouseEvent(e);
  if (!target) return;

  const grid = state.floors[state.hero.floor];
  const res = findSafePath(grid, state.hero.pos, target);
  if (!res || res.directions.length === 0) return;

  stopAutoWalk();
  autoWalkQueue = [...res.directions];
  stepAutoWalk();
});

function doSave(): void {
  localStorageAdapter.save('quick', state);
  sound.playPickupKey();
  state = { ...state, logs: ['已保存到快速存档位。', ...state.logs] };
  renderUI();
}

function doLoad(): void {
  stopAutoWalk();
  const loaded = localStorageAdapter.load('quick');
  if (!loaded) {
    sound.playBlocked();
    state = { ...state, logs: ['暂无可用存档。', ...state.logs] };
    renderUI();
    return;
  }
  sound.playStairs();
  state = { ...loaded, logs: ['已读取快速存档。', ...loaded.logs] };
  updateHoverPath();
  renderUI();
}

btnSfx.addEventListener('click', () => {
  const on = sound.toggleSfx();
  btnSfx.textContent = on ? '音效: 开' : '音效: 关';
  btnSfx.classList.toggle('btn-active', on);
});

btnBgm.addEventListener('click', () => {
  const on = sound.toggleBgm();
  btnBgm.textContent = on ? '音乐: 开' : '音乐: 关';
  btnBgm.classList.toggle('btn-active', on);
});

document.getElementById('btn-undo')?.addEventListener('click', () => {
  stopAutoWalk();
  dispatch({ type: 'UNDO' });
});
document.getElementById('btn-restart')?.addEventListener('click', () => {
  stopAutoWalk();
  dispatch({ type: 'RESTART' });
});
document.getElementById('btn-save')?.addEventListener('click', doSave);
document.getElementById('btn-load')?.addEventListener('click', doLoad);

shopBuyHp.addEventListener('click', () => dispatch({ type: 'SHOP_BUY', stat: 'hp' }));
shopBuyAtk.addEventListener('click', () => dispatch({ type: 'SHOP_BUY', stat: 'atk' }));
shopBuyDef.addEventListener('click', () => dispatch({ type: 'SHOP_BUY', stat: 'def' }));
shopClose.addEventListener('click', () => dispatch({ type: 'SHOP_CLOSE' }));

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  if (state.activeShop) {
    if (key === '1') dispatch({ type: 'SHOP_BUY', stat: 'hp' });
    else if (key === '2') dispatch({ type: 'SHOP_BUY', stat: 'atk' });
    else if (key === '3') dispatch({ type: 'SHOP_BUY', stat: 'def' });
    else if (key === 'escape') dispatch({ type: 'SHOP_CLOSE' });
    return;
  }

  if (state.activeDialog) {
    if (
      (key === 'enter' || key === ' ' || key === 'escape') &&
      (!state.activeDialog.choices || state.activeDialog.choices.length === 0)
    ) {
      e.preventDefault();
      dispatch({ type: 'DIALOG_CLOSE' });
    } else if (key === 'escape') {
      dispatch({ type: 'DIALOG_CLOSE' });
    }
    return;
  }

  if (key === 'arrowup' || key === 'w') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'MOVE', dir: 'up' });
  } else if (key === 'arrowdown' || key === 's') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'MOVE', dir: 'down' });
  } else if (key === 'arrowleft' || key === 'a') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'MOVE', dir: 'left' });
  } else if (key === 'arrowright' || key === 'd') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'MOVE', dir: 'right' });
  } else if (key === 'z') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'UNDO' });
  } else if (key === 'r') {
    e.preventDefault();
    stopAutoWalk();
    dispatch({ type: 'RESTART' });
  } else if (e.key === 'F5') {
    e.preventDefault();
    doSave();
  } else if (e.key === 'F9') {
    e.preventDefault();
    doLoad();
  }
});

// 60fps animation loop for idle sprites, glow pulses, hover paths, and VFX
function frameLoop(now: number): void {
  renderBoard(canvas, state, {
    now,
    hoverPath,
    hoverTile,
    heroFacingLeft,
  });
  requestAnimationFrame(frameLoop);
}

renderUI();
requestAnimationFrame(frameLoop);

// Export TILE_PX usage check
void TILE_PX;
