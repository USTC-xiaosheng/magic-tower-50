import { simulateCombat } from '../core/combat';
import type { GameState, Tile } from '../core/types';
import { BOARD_SIZE } from '../data/floors';
import { MONSTERS } from '../data/monsters';

const TILE_PX = 48;
const LOGICAL_SIZE = BOARD_SIZE * TILE_PX;

export function renderBoard(canvas: HTMLCanvasElement, state: GameState): void {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  if (canvas.width !== LOGICAL_SIZE * dpr || canvas.height !== LOGICAL_SIZE * dpr) {
    canvas.width = LOGICAL_SIZE * dpr;
    canvas.height = LOGICAL_SIZE * dpr;
    canvas.style.width = `${LOGICAL_SIZE}px`;
    canvas.style.height = `${LOGICAL_SIZE}px`;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  const grid = state.floors[state.hero.floor];

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const px = x * TILE_PX;
      const py = y * TILE_PX;
      drawBaseFloor(ctx, px, py, (x + y) % 2 === 0);
      drawTile(ctx, grid[y][x], px, py, state);
    }
  }

  drawHero(ctx, state.hero.pos.x * TILE_PX, state.hero.pos.y * TILE_PX);
  ctx.restore();
}

function drawBaseFloor(ctx: CanvasRenderingContext2D, x: number, y: number, alt: boolean): void {
  ctx.fillStyle = alt ? '#1d212b' : '#212633';
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.strokeRect(x + 0.5, y + 0.5, TILE_PX - 1, TILE_PX - 1);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  x: number,
  y: number,
  state: GameState,
): void {
  switch (tile.kind) {
    case 'floor':
      return;

    case 'wall':
      ctx.fillStyle = '#384152';
      ctx.fillRect(x + 1, y + 1, TILE_PX - 2, TILE_PX - 2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 3, y + 3, TILE_PX - 6, 10);
      ctx.strokeStyle = '#1e2430';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1.5, y + 1.5, TILE_PX - 3, TILE_PX - 3);
      return;

    case 'door_yellow':
      drawDoor(ctx, x, y, '#eab308', '#854d0e');
      return;
    case 'door_blue':
      drawDoor(ctx, x, y, '#3b82f6', '#1e3a8a');
      return;
    case 'door_red':
      drawDoor(ctx, x, y, '#ef4444', '#7f1d1d');
      return;

    case 'key_yellow':
      drawBadge(ctx, x, y, '#facc15', '#1c1917', '钥');
      return;
    case 'key_blue':
      drawBadge(ctx, x, y, '#60a5fa', '#0f172a', '钥');
      return;
    case 'key_red':
      drawBadge(ctx, x, y, '#f87171', '#0f172a', '钥');
      return;

    case 'gem_red':
      drawDiamond(ctx, x, y, '#fb7185', '攻');
      return;
    case 'gem_blue':
      drawDiamond(ctx, x, y, '#38bdf8', '防');
      return;

    case 'potion_red':
      drawCircleItem(ctx, x, y, '#ef4444', '血');
      return;
    case 'potion_blue':
      drawCircleItem(ctx, x, y, '#2563eb', '大');
      return;

    case 'stairs_up':
      drawStairs(ctx, x, y, '上', '#fde047');
      return;
    case 'stairs_down':
      drawStairs(ctx, x, y, '下', '#94a3b8');
      return;

    case 'monster': {
      const monster = tile.monsterId ? MONSTERS[tile.monsterId] : undefined;
      if (!monster) return;
      const preview = simulateCombat(state.hero, monster);

      ctx.fillStyle = monster.color;
      ctx.beginPath();
      ctx.roundRect(x + 6, y + 5, TILE_PX - 12, TILE_PX - 16, 8);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(monster.glyph, x + TILE_PX / 2, y + 20);

      // Real-time damage badge on monster tile
      const dmgText =
        preview.damage === Number.POSITIVE_INFINITY ? '∞' : String(preview.damage);
      let dmgBg = '#166534'; // safe / low
      if (!preview.canWin) {
        dmgBg = '#991b1b';
      } else if (preview.damage > state.hero.hp * 0.35) {
        dmgBg = '#b45309';
      } else if (preview.damage === 0) {
        dmgBg = '#15803d';
      }

      ctx.fillStyle = dmgBg;
      ctx.fillRect(x + 3, y + TILE_PX - 15, TILE_PX - 6, 13);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.fillText(dmgText, x + TILE_PX / 2, y + TILE_PX - 8);
      return;
    }
  }
}

function drawDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fill: string,
  border: string,
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x + 5, y + 4, TILE_PX - 10, TILE_PX - 8);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 5, y + 4, TILE_PX - 10, TILE_PX - 8);
  ctx.fillStyle = border;
  ctx.beginPath();
  ctx.arc(x + TILE_PX - 13, y + TILE_PX / 2, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bg: string,
  fg: string,
  text: string,
): void {
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 10, TILE_PX - 20, TILE_PX - 20, 6);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + TILE_PX / 2, y + TILE_PX / 2 + 1);
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  text: string,
): void {
  const cx = x + TILE_PX / 2;
  const cy = y + TILE_PX / 2;
  const r = 15;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

function drawCircleItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  text: string,
): void {
  const cx = x + TILE_PX / 2;
  const cy = y + TILE_PX / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

function drawStairs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  color: string,
): void {
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + 4, y + 4, TILE_PX - 8, TILE_PX - 8);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, TILE_PX - 10, TILE_PX - 10);
  ctx.fillStyle = color;
  ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + TILE_PX / 2, y + TILE_PX / 2 + 1);
}

function drawHero(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  const cx = x + TILE_PX / 2;
  const cy = y + TILE_PX / 2;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('勇', cx, cy + 1);
}
