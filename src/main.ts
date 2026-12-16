import './styles.css';
import { simulateCombat } from './core/combat';
import { createInitialState, step } from './core/engine';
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
const keyYellow = document.getElementById('key-yellow')!;
const keyBlue = document.getElementById('key-blue')!;
const keyRed = document.getElementById('key-red')!;
const monsterBook = document.getElementById('monster-book')!;
const eventLog = document.getElementById('event-log')!;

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

function renderUI(): void {
  renderBoard(canvas, state);

  const floorDef = FLOOR_DEFS[state.hero.floor];
  floorBadge.textContent = floorDef ? floorDef.name : `${state.hero.floor}F`;
  statHp.textContent = String(state.hero.hp);
  statAtk.textContent = String(state.hero.atk);
  statDef.textContent = String(state.hero.def);
  statGold.textContent = String(state.hero.gold);
  keyYellow.textContent = String(state.hero.keys.yellow);
  keyBlue.textContent = String(state.hero.keys.blue);
  keyRed.textContent = String(state.hero.keys.red);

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

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'arrowup' || key === 'w') {
    e.preventDefault();
    dispatchMove('up');
  } else if (key === 'arrowdown' || key === 's') {
    if (key === 's' && !e.ctrlKey) {
      // S moves down; Shift+S saves
      if (e.shiftKey) {
        doSave();
      } else {
        e.preventDefault();
        dispatchMove('down');
      }
    } else if (key === 'arrowdown') {
      e.preventDefault();
      dispatchMove('down');
    }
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
  } else if (key === 'l') {
    e.preventDefault();
    doLoad();
  }
});

renderUI();
