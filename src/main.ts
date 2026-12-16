import './styles.css';
import { simulateCombat } from './core/combat';
import { createInitialState, step } from './core/engine';
import { getShopPrice } from './core/shop';
import { localStorageAdapter } from './core/storage';
import type { Direction, GameState, MonsterDef } from './core/types';
import { FLOOR_DEFS } from './data/floors';
import { MONSTERS } from './data/monsters';
import { renderBoard } from './render/canvasRenderer';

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
      state = step(state, { type: 'WARP_FLOOR', floor: f });
      renderUI();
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
          state = step(state, { type: 'DIALOG_CHOICE', choiceId: choice.id });
          renderUI();
        });
        dialogChoices.appendChild(btn);
      }
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '确定 (Enter / Space)';
      btn.addEventListener('click', () => {
        state = step(state, { type: 'DIALOG_CLOSE' });
        renderUI();
      });
      dialogChoices.appendChild(btn);
    }
    dialogModal.classList.remove('hidden');
  } else {
    dialogModal.classList.add('hidden');
  }
}

function renderUI(): void {
  renderBoard(canvas, state);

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

        return `
          <div class="monster-row">
            <div class="monster-head">
              <span class="monster-name" style="color:${m.color}">${m.name}</span>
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

function dispatchMove(dir: Direction): void {
  state = step(state, { type: 'MOVE', dir });
  renderUI();
}

function doUndo(): void {
  state = step(state, { type: 'UNDO' });
  renderUI();
}

function doRestart(): void {
  state = step(state, { type: 'RESTART' });
  renderUI();
}

function doSave(): void {
  localStorageAdapter.save('quick', state);
  state = { ...state, logs: ['已保存到快速存档位。', ...state.logs] };
  renderUI();
}

function doLoad(): void {
  const loaded = localStorageAdapter.load('quick');
  if (!loaded) {
    state = { ...state, logs: ['暂无可用存档。', ...state.logs] };
    renderUI();
    return;
  }
  state = { ...loaded, logs: ['已读取快速存档。', ...loaded.logs] };
  renderUI();
}

document.getElementById('btn-undo')?.addEventListener('click', doUndo);
document.getElementById('btn-restart')?.addEventListener('click', doRestart);
document.getElementById('btn-save')?.addEventListener('click', doSave);
document.getElementById('btn-load')?.addEventListener('click', doLoad);

shopBuyHp.addEventListener('click', () => {
  state = step(state, { type: 'SHOP_BUY', stat: 'hp' });
  renderUI();
});
shopBuyAtk.addEventListener('click', () => {
  state = step(state, { type: 'SHOP_BUY', stat: 'atk' });
  renderUI();
});
shopBuyDef.addEventListener('click', () => {
  state = step(state, { type: 'SHOP_BUY', stat: 'def' });
  renderUI();
});
shopClose.addEventListener('click', () => {
  state = step(state, { type: 'SHOP_CLOSE' });
  renderUI();
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  if (state.activeShop) {
    if (key === '1') {
      state = step(state, { type: 'SHOP_BUY', stat: 'hp' });
      renderUI();
    } else if (key === '2') {
      state = step(state, { type: 'SHOP_BUY', stat: 'atk' });
      renderUI();
    } else if (key === '3') {
      state = step(state, { type: 'SHOP_BUY', stat: 'def' });
      renderUI();
    } else if (key === 'escape') {
      state = step(state, { type: 'SHOP_CLOSE' });
      renderUI();
    }
    return;
  }

  if (state.activeDialog) {
    if (
      (key === 'enter' || key === ' ' || key === 'escape') &&
      (!state.activeDialog.choices || state.activeDialog.choices.length === 0)
    ) {
      e.preventDefault();
      state = step(state, { type: 'DIALOG_CLOSE' });
      renderUI();
    } else if (key === 'escape') {
      state = step(state, { type: 'DIALOG_CLOSE' });
      renderUI();
    }
    return;
  }

  if (key === 'arrowup' || key === 'w') {
    e.preventDefault();
    dispatchMove('up');
  } else if (key === 'arrowdown' || key === 's') {
    e.preventDefault();
    dispatchMove('down');
  } else if (key === 'arrowleft' || key === 'a') {
    e.preventDefault();
    dispatchMove('left');
  } else if (key === 'arrowright' || key === 'd') {
    e.preventDefault();
    dispatchMove('right');
  } else if (key === 'z') {
    e.preventDefault();
    doUndo();
  } else if (key === 'r') {
    e.preventDefault();
    doRestart();
  } else if (e.key === 'F5') {
    e.preventDefault();
    doSave();
  } else if (e.key === 'F9') {
    e.preventDefault();
    doLoad();
  }
});

renderUI();
