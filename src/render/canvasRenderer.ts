import { simulateCombat } from '../core/combat';
import type { GameState, Position, Tile } from '../core/types';
import { BOARD_SIZE } from '../data/floors';
import { MONSTERS } from '../data/monsters';
import { getSprite } from './sprites';
import { vfx } from './vfx';

export const TILE_PX = 48;
export const LOGICAL_SIZE = BOARD_SIZE * TILE_PX;

export interface RenderOptions {
  now: number;
  hoverPath: Position[];
  hoverTile: Position | null;
  heroFacingLeft: boolean;
}

export function renderBoard(
  canvas: HTMLCanvasElement,
  state: GameState,
  opts: RenderOptions,
): void {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const targetW = Math.round(LOGICAL_SIZE * dpr);
  const targetH = Math.round(LOGICAL_SIZE * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.width = `${LOGICAL_SIZE}px`;
    canvas.style.height = `${LOGICAL_SIZE}px`;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const animFrame: 0 | 1 = Math.floor(opts.now / 420) % 2 === 0 ? 0 : 1;
  const pulse = 0.5 + 0.5 * Math.sin(opts.now / 360);
  const shake = vfx.getShakeOffset(opts.now);

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  ctx.translate(shake.dx, shake.dy);

  const grid = state.floors[state.hero.floor];

  // 1. Floor & Tile layer
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const px = x * TILE_PX;
      const py = y * TILE_PX;
      const floorSprite = getSprite((x + y) % 2 === 0 ? 'floor_0' : 'floor_1');
      ctx.drawImage(floorSprite, px, py, TILE_PX, TILE_PX);
      drawTile(ctx, grid[y][x], px, py, state, animFrame, pulse);
    }
  }

  // 2. Hover A* Path preview
  if (opts.hoverPath.length > 0) {
    ctx.save();
    for (let i = 0; i < opts.hoverPath.length; i++) {
      const pt = opts.hoverPath[i];
      const cx = pt.x * TILE_PX + TILE_PX / 2;
      const cy = pt.y * TILE_PX + TILE_PX / 2;
      const isLast = i === opts.hoverPath.length - 1;
      if (isLast) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(pt.x * TILE_PX + 3, pt.y * TILE_PX + 3, TILE_PX - 6, TILE_PX - 6);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(pt.x * TILE_PX + 3, pt.y * TILE_PX + 3, TILE_PX - 6, TILE_PX - 6);
      } else {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (opts.hoverTile) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      opts.hoverTile.x * TILE_PX + 2,
      opts.hoverTile.y * TILE_PX + 2,
      TILE_PX - 4,
      TILE_PX - 4,
    );
    ctx.restore();
  }

  // 3. Hero sprite (with subtle aura + facing flip)
  drawHero(ctx, state.hero.pos.x * TILE_PX, state.hero.pos.y * TILE_PX, animFrame, opts.heroFacingLeft);

  // 4. Subtle dungeon vignette around board edges
  const grad = ctx.createRadialGradient(
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.36,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.72,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(4, 6, 12, 0.36)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  // 5. VFX layer (slashes, particles, floating combat/pickup text)
  vfx.render(ctx, opts.now);

  ctx.restore();
}

function drawGlow(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  color: string,
  radius: number,
): void {
  const cx = px + TILE_PX / 2;
  const cy = py + TILE_PX / 2;
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(px - 6, py - 6, TILE_PX + 12, TILE_PX + 12);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  px: number,
  py: number,
  state: GameState,
  animFrame: 0 | 1,
  pulse: number,
): void {
  switch (tile.kind) {
    case 'floor':
      return;

    case 'wall':
      ctx.drawImage(getSprite('wall'), px, py, TILE_PX, TILE_PX);
      return;

    case 'wall_hidden':
      ctx.drawImage(getSprite('wall_hidden'), px, py, TILE_PX, TILE_PX);
      return;

    case 'door_yellow':
    case 'door_blue':
    case 'door_red':
    case 'door_iron':
    case 'key_yellow':
    case 'key_blue':
    case 'key_red':
    case 'gem_red':
    case 'gem_blue':
    case 'potion_red':
    case 'potion_blue':
    case 'stairs_down':
      ctx.drawImage(getSprite(tile.kind), px, py, TILE_PX, TILE_PX);
      return;

    case 'stairs_up':
      drawGlow(ctx, px, py, `rgba(253, 224, 71, ${0.14 + pulse * 0.12})`, 26);
      ctx.drawImage(getSprite('stairs_up'), px, py, TILE_PX, TILE_PX);
      return;

    case 'sword_iron':
      drawGlow(ctx, px, py, `rgba(250, 204, 21, ${0.18 + pulse * 0.16})`, 24);
      ctx.drawImage(getSprite('sword_iron'), px, py, TILE_PX, TILE_PX);
      return;

    case 'shield_iron':
      drawGlow(ctx, px, py, `rgba(56, 189, 248, ${0.18 + pulse * 0.16})`, 24);
      ctx.drawImage(getSprite('shield_iron'), px, py, TILE_PX, TILE_PX);
      return;

    case 'shop':
      drawGlow(ctx, px, py, `rgba(168, 85, 247, ${0.22 + pulse * 0.16})`, 28);
      ctx.drawImage(getSprite('shop'), px, py, TILE_PX, TILE_PX);
      return;

    case 'npc': {
      let key = 'npc_oldman';
      if (tile.npcId?.startsWith('thief')) key = 'npc_thief';
      else if (tile.npcId?.startsWith('merchant')) key = 'npc_merchant';
      ctx.drawImage(getSprite(key), px, py, TILE_PX, TILE_PX);
      return;
    }

    case 'monster': {
      const monster = tile.monsterId ? MONSTERS[tile.monsterId] : undefined;
      if (!monster) return;
      const preview = simulateCombat(state.hero, monster);

      if (monster.isBoss) {
        drawGlow(ctx, px, py, `rgba(244, 63, 94, ${0.24 + pulse * 0.18})`, 28);
      }

      const sprite = getSprite(`${monster.id}_${animFrame}`);
      ctx.drawImage(sprite, px, py - 2, TILE_PX, TILE_PX);

      // Crisp real-time damage pill at bottom of monster tile
      const dmgText =
        preview.damage === Number.POSITIVE_INFINITY ? '∞' : String(preview.damage);
      let dmgBg = 'rgba(21, 128, 61, 0.92)';
      let dmgBorder = '#4ade80';
      if (!preview.canWin) {
        dmgBg = 'rgba(153, 27, 27, 0.94)';
        dmgBorder = '#f87171';
      } else if (preview.damage > state.hero.hp * 0.35) {
        dmgBg = 'rgba(180, 83, 9, 0.94)';
        dmgBorder = '#fbbf24';
      } else if (preview.damage === 0) {
        dmgBg = 'rgba(20, 83, 45, 0.9)';
        dmgBorder = '#86efac';
      }

      const pillX = px + 4;
      const pillY = py + TILE_PX - 15;
      const pillW = TILE_PX - 8;
      const pillH = 13;

      ctx.fillStyle = dmgBg;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 3);
      ctx.fill();
      ctx.strokeStyle = dmgBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dmgText, px + TILE_PX / 2, pillY + pillH / 2 + 0.5);
      return;
    }
  }
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  animFrame: 0 | 1,
  facingLeft: boolean,
): void {
  drawGlow(ctx, px, py, 'rgba(56, 189, 248, 0.22)', 24);
  const sprite = getSprite(`hero_${animFrame}`);
  ctx.save();
  if (facingLeft) {
    ctx.translate(px + TILE_PX, py);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, TILE_PX, TILE_PX);
  } else {
    ctx.drawImage(sprite, px, py, TILE_PX, TILE_PX);
  }
  ctx.restore();
}
