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
import { type DoorAnim, type FloorBanner, renderBoard } from './render/canvasRenderer';
import { cutscene } from './render/cutscene';
import { getSpriteUrl, preloadSprites } from './render/spriteAtlas';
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
const relicCompass = document.getElementById('relic-compass')!;
const relicBook = document.getElementById('relic-book')!;
const relicNotepad = document.getElementById('relic-notepad')!;
const floorWarp = document.getElementById('floor-warp')!;
const compassLockHint = document.getElementById('compass-lock-hint')!;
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
const dialogPortrait = document.getElementById('dialog-portrait') as HTMLImageElement;
const dialogSpeaker = document.getElementById('dialog-speaker')!;
const dialogText = document.getElementById('dialog-text')!;
const dialogChoices = document.getElementById('dialog-choices')!;

let state: GameState = createInitialState();
let hoverTile: Position | null = null;
let hoverPath: Position[] = [];
let autoWalkQueue: Direction[] = [];
let autoWalkTimer: number | null = null;
let floorBanner: FloorBanner | null = null;

// Smooth hero interpolation & 4-frame door animations
let heroVisualPos = { x: state.hero.pos.x, y: state.hero.pos.y };
let walkTween: {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startAt: number;
  duration: number;
} | null = null;
let doorAnims: DoorAnim[] = [];

function bindStaticUiIcons(): void {
  const iconMap: Array<[string, string]> = [
    ['hero-portrait', 'player_icon'],
    ['icon-hp', 'potion_red'],
    ['icon-atk', 'gem_red'],
    ['icon-def', 'gem_blue'],
    ['icon-weapon', 'sword_iron'],
    ['icon-shield', 'shield_iron'],
    ['icon-key-yellow', 'key_yellow'],
    ['icon-key-blue', 'key_blue'],
    ['icon-key-red', 'key_red'],
    ['icon-compass', 'compass'],
    ['icon-book', 'book'],
    ['icon-notepad', 'notepad'],
  ];
  for (const [elId, spriteKey] of iconMap) {
    const img = document.getElementById(elId) as HTMLImageElement | null;
    if (img) img.src = getSpriteUrl(spriteKey);
  }
}

function showFloorBanner(floorNum: number): void {
  const def = FLOOR_DEFS[floorNum];
  const label = def ? def.name.replace(/^\d+F\s*·\s*/, '') : `第 ${floorNum} 层`;
  floorBanner = {
    subtitle: `FLOOR ${String(floorNum).padStart(2, '0')}`,
    title: label,
    startAt: performance.now(),
    duration: 1650,
  };
}

function snapHeroVisual(): void {
  walkTween = null;
  heroVisualPos = { x: state.hero.pos.x, y: state.hero.pos.y };
}

function stopAutoWalk(): void {
  autoWalkQueue = [];
  if (autoWalkTimer !== null) {
    window.clearTimeout(autoWalkTimer);
    autoWalkTimer = null;
  }
}

function updateHoverPath(): void {
  if (!hoverTile || state.activeShop || state.activeDialog || cutscene.isRunning()) {
    hoverPath = [];
    return;
  }
  const grid = state.floors[state.hero.floor];
  const res = findSafePath(grid, state.hero.pos, hoverTile);
  hoverPath = res ? res.points : [];
}

function triggerFeedback(prev: GameState, next: GameState, action: GameAction): void {
  if (action.type === 'UNDO') {
    snapHeroVisual();
    if (prev.history.length > 0) sound.playUndo();
    return;
  }
  if (action.type === 'RESTART') {
    snapHeroVisual();
    doorAnims = [];
    showFloorBanner(next.hero.floor);
    sound.playStairs();
    return;
  }
  if (action.type === 'SHOP_BUY') {
    if (next.hero.shopCount > prev.hero.shopCount) {
      sound.playShopBuy();
      vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#facc15', 16);
    } else {
      sound.playBlocked();
    }
    return;
  }
  if (action.type === 'WARP_FLOOR') {
    if (next.hero.floor !== prev.hero.floor) {
      snapHeroVisual();
      doorAnims = [];
      showFloorBanner(next.hero.floor);
      sound.playStairs();
      vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#e7c278', 14);
    } else {
      sound.playBlocked();
    }
    return;
  }
  if (action.type !== 'MOVE') return;

  // Floor changed via stairs
  if (next.hero.floor !== prev.hero.floor) {
    snapHeroVisual();
    doorAnims = [];
    showFloorBanner(next.hero.floor);
    sound.playStairs();
    vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#fde047', 14);
    return;
  }

  // Zone 1 cleared
  if (!prev.zone1Cleared && next.zone1Cleared) {
    sound.playFanfare();
    vfx.spawnBurst(next.hero.pos.x, next.hero.pos.y, '#facc15', 26);
    return;
  }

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

  if (moved) {
    walkTween = {
      fromX: prev.hero.pos.x,
      fromY: prev.hero.pos.y,
      toX: next.hero.pos.x,
      toY: next.hero.pos.y,
      startAt: performance.now(),
      duration: 85,
    };
  }

  // Hidden wall broken
  if (prevTile.kind === 'wall_hidden' && next.floors[next.hero.floor][ty][tx].kind === 'floor') {
    sound.playWallBreak();
    vfx.spawnBurst(tx, ty, '#94a3b8', 18);
    vfx.spawnText(tx, ty, '发现暗墙!', '#fde68a');
    vfx.triggerShake(4, 160);
    return;
  }

  // Shop / NPC dialog opened
  if ((!prev.activeShop && next.activeShop) || (!prev.activeDialog && next.activeDialog)) {
    sound.playPickupKey();
    return;
  }

  if (!moved) {
    if (prevTile.kind !== 'wall' && prevTile.kind !== 'shop_left' && prevTile.kind !== 'shop_right') {
      sound.playBlocked();
      vfx.triggerShake(2.5, 100);
    }
    return;
  }

  switch (prevTile.kind) {
    case 'monster': {
      const dmg = prev.hero.hp - next.hero.hp;
      const monster = prevTile.monsterId ? MONSTERS[prevTile.monsterId] : undefined;
      const isBoss = Boolean(monster?.isBoss);
      vfx.spawnSlash(tx, ty, isBoss ? '#f43f5e' : '#fef08a');
      vfx.spawnBurst(tx, ty, monster?.color ?? '#f87171', isBoss ? 24 : 14);
      vfx.spawnText(tx, ty, dmg > 0 ? `-${dmg}` : '无伤!', dmg > 0 ? '#f87171' : '#86efac');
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
      doorAnims.push({
        x: tx,
        y: ty,
        spriteKey: prevTile.kind,
        startAt: performance.now(),
        duration: 240,
      });
      vfx.spawnBurst(
        tx,
        ty,
        prevTile.kind === 'door_yellow' ? '#facc15' : prevTile.kind === 'door_blue' ? '#60a5fa' : '#f87171',
        10,
      );
      return;
    case 'key_yellow':
    case 'key_blue':
    case 'key_red':
      sound.playPickupKey();
      vfx.spawnBurst(tx, ty, '#facc15', 10);
      vfx.spawnText(
        tx,
        ty,
        prevTile.kind === 'key_yellow' ? '+1 黄钥' : prevTile.kind === 'key_blue' ? '+1 蓝钥' : '+1 红钥',
        '#fde68a',
      );
      return;
    case 'gem_red':
      sound.playPickupGem();
      vfx.spawnBurst(tx, ty, '#fb7185', 14);
      vfx.spawnText(tx, ty, `+${next.hero.atk - prev.hero.atk} 攻击`, '#fda4af');
      return;
    case 'gem_blue':
      sound.playPickupGem();
      vfx.spawnBurst(tx, ty, '#38bdf8', 14);
      vfx.spawnText(tx, ty, `+${next.hero.def - prev.hero.def} 防御`, '#7dd3fc');
      return;
    case 'potion_red':
    case 'potion_blue':
      sound.playPotion();
      vfx.spawnBurst(tx, ty, prevTile.kind === 'potion_red' ? '#f87171' : '#60a5fa', 12);
      vfx.spawnText(tx, ty, `+${next.hero.hp - prev.hero.hp} HP`, '#86efac');
      return;
    case 'compass':
      sound.playFanfare();
      vfx.spawnBurst(tx, ty, '#38bdf8', 18);
      vfx.spawnText(tx, ty, '获得风之罗盘!', '#f3dba2');
      return;
    case 'notepad':
      sound.playPickupGem();
      vfx.spawnBurst(tx, ty, '#fde68a', 14);
      vfx.spawnText(tx, ty, '获得记事本!', '#fde68a');
      return;
    case 'sword_iron':
      sound.playFanfare();
      vfx.spawnBurst(tx, ty, '#facc15', 22);
      vfx.spawnText(tx, ty, '铁剑 +10 攻!', '#fde047');
      return;
    case 'shield_iron':
      sound.playFanfare();
      vfx.spawnBurst(tx, ty, '#38bdf8', 22);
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

  if (state.pendingCutscene && !cutscene.isRunning()) {
    stopAutoWalk();
    const csId = state.pendingCutscene;
    void cutscene.play(csId, state, (finishedId) => {
      state = step(state, { type: 'FINISH_CUTSCENE', cutsceneId: finishedId });
      snapHeroVisual();
      updateHoverPath();
      renderUI();
    });
  }
}

function stepAutoWalk(): void {
  if (autoWalkQueue.length === 0 || state.activeShop || state.activeDialog || cutscene.isRunning()) {
    stopAutoWalk();
    return;
  }
  const dir = autoWalkQueue.shift()!;
  const prevPos = state.hero.pos;
  const prevFloor = state.hero.floor;
  dispatch({ type: 'MOVE', dir });

  if (
    state.hero.floor !== prevFloor ||
    state.activeShop ||
    state.activeDialog ||
    cutscene.isRunning() ||
    (state.hero.pos.x === prevPos.x && state.hero.pos.y === prevPos.y)
  ) {
    stopAutoWalk();
    return;
  }

  if (autoWalkQueue.length > 0) {
    autoWalkTimer = window.setTimeout(stepAutoWalk, 88);
  } else {
    stopAutoWalk();
  }
}

function collectFloorMonsters(s: GameState): MonsterDef[] {
  const seen = new Set<string>();
  const list: MonsterDef[] = [];
  const floorNum = cutscene.overlay.overrideFloor ?? s.hero.floor;
  const grid = s.floors[floorNum];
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
  compassLockHint.classList.toggle('hidden', state.hero.hasCompass);
  for (let f = 1; f <= state.hero.maxFloor; f++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `floor-btn${f === state.hero.floor ? ' active' : ''}`;
    btn.textContent = `${f}F`;
    btn.disabled = !state.hero.hasCompass || cutscene.isRunning();
    btn.addEventListener('click', () => {
      stopAutoWalk();
      dispatch({ type: 'WARP_FLOOR', floor: f });
    });
    floorWarp.appendChild(btn);
  }
}

function renderModals(): void {
  if (state.activeShop && !cutscene.isRunning()) {
    const offer = state.activeShop;
    const price = getShopPrice(state.hero.shopCount);
    const nextPrice = getShopPrice(state.hero.shopCount + 1);
    const canAfford = state.hero.gold >= price;

    shopTitle.textContent = offer.title;
    shopPriceLine.textContent = `当前祭坛贡金：${price} 金币（下次：${nextPrice} 金币，持有：${state.hero.gold} 金币）`;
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

  const activeDialog = cutscene.overlay.dialog ?? state.activeDialog;
  if (activeDialog) {
    dialogSpeaker.textContent = activeDialog.speaker;
    dialogText.textContent = activeDialog.text;

    if (activeDialog.portraitKey) {
      dialogPortrait.src = getSpriteUrl(activeDialog.portraitKey);
      dialogPortrait.classList.remove('hidden');
    } else {
      dialogPortrait.classList.add('hidden');
    }

    dialogChoices.innerHTML = '';
    if (cutscene.overlay.dialog) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '继续 (Space / Enter)';
      btn.addEventListener('click', () => cutscene.advanceDialog());
      dialogChoices.appendChild(btn);
    } else if (activeDialog.choices && activeDialog.choices.length > 0) {
      for (const choice of activeDialog.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = choice.label;
        if (choice.id === 'close') btn.className = 'btn-secondary';
        btn.addEventListener('click', () => {
          dispatch({ type: 'DIALOG_CHOICE', choiceId: choice.id });
        });
        dialogChoices.appendChild(btn);
      }
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '确定 (Enter / Space)';
      btn.addEventListener('click', () => dispatch({ type: 'DIALOG_CLOSE' }));
      dialogChoices.appendChild(btn);
    }
    dialogModal.classList.remove('hidden');
  } else {
    dialogModal.classList.add('hidden');
  }
}

function renderUI(): void {
  const floorNum = cutscene.overlay.overrideFloor ?? state.hero.floor;
  const floorDef = FLOOR_DEFS[floorNum];
  floorBadge.textContent = floorDef ? floorDef.name : `${floorNum}F`;
  statHp.textContent = String(state.hero.hp);
  statAtk.textContent = String(state.hero.atk);
  statDef.textContent = String(state.hero.def);
  statGold.textContent = String(state.hero.gold);
  equipWeapon.textContent = state.hero.weapon;
  equipShield.textContent = state.hero.shield;
  keyYellow.textContent = String(state.hero.keys.yellow);
  keyBlue.textContent = String(state.hero.keys.blue);
  keyRed.textContent = String(state.hero.keys.red);

  relicCompass.classList.toggle('owned', state.hero.hasCompass);
  relicBook.classList.toggle('owned', state.hero.hasBook);
  relicNotepad.classList.toggle('owned', state.hero.hasNotepad);

  renderFloorWarp();
  renderModals();

  const monsters = collectFloorMonsters(state);
  if (monsters.length === 0) {
    monsterBook.innerHTML = '<div class="monster-row">本层魔物已尽数肃清。</div>';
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

        const iconUrl = getSpriteUrl(m.spriteKey);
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
  if (state.activeShop || state.activeDialog || cutscene.isRunning()) return;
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
  if (cutscene.isRunning()) return;
  localStorageAdapter.save('quick', state);
  sound.playPickupKey();
  state = { ...state, logs: ['已保存到快速存档位。', ...state.logs] };
  renderUI();
}

function doLoad(): void {
  if (cutscene.isRunning()) return;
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
  snapHeroVisual();
  showFloorBanner(state.hero.floor);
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
  if (cutscene.isRunning()) return;
  stopAutoWalk();
  dispatch({ type: 'UNDO' });
});
document.getElementById('btn-restart')?.addEventListener('click', () => {
  if (cutscene.isRunning()) return;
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

  if (cutscene.isRunning()) {
    if (cutscene.overlay.dialog && (key === 'enter' || key === ' ' || key === 'escape')) {
      e.preventDefault();
      cutscene.advanceDialog();
    }
    return;
  }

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

cutscene.bindUiSync(renderUI);

function frameLoop(now: number): void {
  let heroWalking = false;
  if (walkTween) {
    const t = Math.min(1, (now - walkTween.startAt) / walkTween.duration);
    heroVisualPos = {
      x: walkTween.fromX + (walkTween.toX - walkTween.fromX) * t,
      y: walkTween.fromY + (walkTween.toY - walkTween.fromY) * t,
    };
    heroWalking = true;
    if (t >= 1) {
      walkTween = null;
      heroVisualPos = { x: state.hero.pos.x, y: state.hero.pos.y };
    }
  } else if (autoWalkQueue.length > 0) {
    heroWalking = true;
  }

  doorAnims = doorAnims.filter((d) => now - d.startAt < d.duration);
  if (floorBanner && now - floorBanner.startAt >= floorBanner.duration) {
    floorBanner = null;
  }

  renderBoard(canvas, state, {
    now,
    hoverPath,
    hoverTile,
    heroVisualPos,
    heroWalking,
    doorAnims,
    floorBanner,
    cutsceneOverlay: cutscene.overlay,
  });

  requestAnimationFrame(frameLoop);
}

void preloadSprites().then(() => {
  bindStaticUiIcons();
  showFloorBanner(state.hero.floor);
  renderUI();
  requestAnimationFrame(frameLoop);
});
