import { simulateCombat } from '../core/combat';
import type { Direction, GameState, Position, Tile } from '../core/types';
import { BOARD_SIZE } from '../data/floors';
import { MONSTERS } from '../data/monsters';
import type { CutsceneOverlayState } from './cutscene';
import { getSpriteImage } from './spriteAtlas';
import { vfx } from './vfx';

export const TILE_PX = 64;
export const LOGICAL_SIZE = BOARD_SIZE * TILE_PX;

export interface DoorAnim {
  x: number;
  y: number;
  spriteKey: string;
  startAt: number;
  duration: number;
}

export interface RenderOptions {
  now: number;
  hoverPath: Position[];
  hoverTile: Position | null;
  heroVisualPos: { x: number; y: number };
  heroWalking: boolean;
  doorAnims: DoorAnim[];
  cutsceneOverlay: CutsceneOverlayState;
}

const FACING_ROW: Record<Direction, number> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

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

  const pulse = 0.5 + 0.5 * Math.sin(opts.now / 360);
  const bob = Math.round(Math.sin(opts.now / 260) * 1.5);
  const shake = vfx.getShakeOffset(opts.now);

  const floorNum = opts.cutsceneOverlay.overrideFloor ?? state.hero.floor;
  const grid = state.floors[floorNum];
  const hiddenCells = opts.cutsceneOverlay.hiddenCells;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  ctx.translate(shake.dx, shake.dy);

  const floorImg = getSpriteImage('floor');

  // 1. Floor & Tile layer
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const px = x * TILE_PX;
      const py = y * TILE_PX;
      if (floorImg) {
        ctx.drawImage(floorImg, px, py, TILE_PX, TILE_PX);
      } else {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#1b202c' : '#202635';
        ctx.fillRect(px, py, TILE_PX, TILE_PX);
      }

      const idx = y * BOARD_SIZE + x;
      if (!hiddenCells.has(idx)) {
        drawTile(ctx, grid[y][x], px, py, state, pulse, bob);
      }
    }
  }

  // 2. Door opening 4-frame animations (32x128 vertical sprite sheet)
  for (const anim of opts.doorAnims) {
    const t = Math.min(1, (opts.now - anim.startAt) / anim.duration);
    const frame = Math.min(3, Math.floor(t * 4));
    const img = getSpriteImage(anim.spriteKey);
    if (img) {
      ctx.drawImage(
        img,
        0,
        frame * 32,
        32,
        32,
        anim.x * TILE_PX,
        anim.y * TILE_PX,
        TILE_PX,
        TILE_PX,
      );
    }
  }

  // 3. Hover BFS Path preview
  if (!opts.cutsceneOverlay.active && opts.hoverPath.length > 0) {
    ctx.save();
    for (let i = 0; i < opts.hoverPath.length; i++) {
      const pt = opts.hoverPath[i];
      const cx = pt.x * TILE_PX + TILE_PX / 2;
      const cy = pt.y * TILE_PX + TILE_PX / 2;
      const isLast = i === opts.hoverPath.length - 1;
      if (isLast) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(pt.x * TILE_PX + 3, pt.y * TILE_PX + 3, TILE_PX - 6, TILE_PX - 6);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(pt.x * TILE_PX + 3, pt.y * TILE_PX + 3, TILE_PX - 6, TILE_PX - 6);
      } else {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (!opts.cutsceneOverlay.active && opts.hoverTile) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      opts.hoverTile.x * TILE_PX + 2,
      opts.hoverTile.y * TILE_PX + 2,
      TILE_PX - 4,
      TILE_PX - 4,
    );
    ctx.restore();
  }

  // 4. Hero 4-direction sprite (128x128 sheet: 4 cols x 4 rows of 32x32)
  const heroPos = opts.cutsceneOverlay.overrideHeroPos ?? opts.heroVisualPos;
  drawHero(ctx, heroPos.x * TILE_PX, heroPos.y * TILE_PX, state.hero.facing, opts.heroWalking, opts.now);

  // 5. Cutscene overlay actors (Demon King, Magic Guards, Thief, Skeleton march, Lightning)
  if (opts.cutsceneOverlay.actors.length > 0) {
    for (const actor of opts.cutsceneOverlay.actors) {
      const px = actor.x * TILE_PX;
      const py = actor.y * TILE_PX;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, actor.alpha));
      if (actor.glowColor) {
        drawGlow(ctx, px, py, actor.glowColor, 38);
      }
      const img = getSpriteImage(actor.spriteKey);
      if (img) {
        ctx.drawImage(img, px, py, TILE_PX, TILE_PX);
      }
      ctx.restore();
    }
  }

  // 6. Subtle atmospheric dungeon vignette
  const grad = ctx.createRadialGradient(
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.38,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.74,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(4, 6, 12, 0.32)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  // 7. VFX layer (slashes, particles, floating combat/pickup text)
  vfx.render(ctx, opts.now);

  // 8. Cutscene blackout fade
  if (opts.cutsceneOverlay.fadeAlpha > 0.005) {
    ctx.fillStyle = `rgba(4, 6, 10, ${Math.min(1, opts.cutsceneOverlay.fadeAlpha)})`;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  }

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
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(px - 10, py - 10, TILE_PX + 20, TILE_PX + 20);
}

function drawSprite32(
  ctx: CanvasRenderingContext2D,
  key: string,
  px: number,
  py: number,
  isGateSheet = false,
): void {
  const img = getSpriteImage(key);
  if (!img) return;
  if (isGateSheet) {
    // 32x128 vertical 4-frame gate sprite sheet: frame 0 is closed gate
    ctx.drawImage(img, 0, 0, 32, 32, px, py, TILE_PX, TILE_PX);
  } else {
    ctx.drawImage(img, px, py, TILE_PX, TILE_PX);
  }
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  px: number,
  py: number,
  state: GameState,
  pulse: number,
  bob: number,
): void {
  switch (tile.kind) {
    case 'floor':
    case 'event':
      return;

    case 'wall':
      drawSprite32(ctx, 'wall', px, py);
      return;

    case 'wall_hidden':
      drawSprite32(ctx, 'wall', px, py);
      return;

    case 'door_yellow':
    case 'door_blue':
    case 'door_red':
    case 'door_green':
      drawSprite32(ctx, tile.kind, px, py, true);
      return;

    case 'door_rail':
    case 'key_yellow':
    case 'key_blue':
    case 'key_red':
    case 'gem_red':
    case 'gem_blue':
    case 'potion_red':
    case 'potion_blue':
    case 'notepad':
    case 'stairs_down':
    case 'shop_left':
    case 'shop_right':
      drawSprite32(ctx, tile.kind, px, py);
      return;

    case 'compass':
      drawGlow(ctx, px, py, `rgba(56, 189, 248, ${0.18 + pulse * 0.16})`, 32);
      drawSprite32(ctx, 'compass', px, py);
      return;

    case 'stairs_up':
      drawGlow(ctx, px, py, `rgba(253, 224, 71, ${0.14 + pulse * 0.14})`, 34);
      drawSprite32(ctx, 'stairs_up', px, py);
      return;

    case 'sword_iron':
      drawGlow(ctx, px, py, `rgba(250, 204, 21, ${0.22 + pulse * 0.16})`, 32);
      drawSprite32(ctx, 'sword_iron', px, py);
      return;

    case 'shield_iron':
      drawGlow(ctx, px, py, `rgba(56, 189, 248, ${0.22 + pulse * 0.16})`, 32);
      drawSprite32(ctx, 'shield_iron', px, py);
      return;

    case 'shop_center':
      drawGlow(ctx, px, py, `rgba(168, 85, 247, ${0.22 + pulse * 0.16})`, 38);
      drawSprite32(ctx, 'shop_center', px, py);
      return;

    case 'npc': {
      const key = tile.npcSprite ?? 'wise';
      drawSprite32(ctx, key, px, py + Math.min(0, bob));
      return;
    }

    case 'monster': {
      const monster = tile.monsterId ? MONSTERS[tile.monsterId] : undefined;
      if (!monster) return;
      const preview = simulateCombat(state.hero, monster);

      if (monster.isBoss) {
        drawGlow(ctx, px, py, `rgba(244, 63, 94, ${0.24 + pulse * 0.18})`, 38);
      }

      drawSprite32(ctx, monster.spriteKey, px, py - 2 + bob);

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
        dmgBg = 'rgba(20, 83, 45, 0.92)';
        dmgBorder = '#86efac';
      }

      const pillX = px + 6;
      const pillY = py + TILE_PX - 17;
      const pillW = TILE_PX - 12;
      const pillH = 15;

      ctx.fillStyle = dmgBg;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 4);
      ctx.fill();
      ctx.strokeStyle = dmgBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Consolas, monospace';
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
  facing: Direction,
  walking: boolean,
  now: number,
): void {
  drawGlow(ctx, px, py, 'rgba(56, 189, 248, 0.2)', 32);
  const img = getSpriteImage('player');
  if (!img) return;

  const row = FACING_ROW[facing];
  const col = walking ? Math.floor(now / 95) % 4 : 0;
  ctx.drawImage(img, col * 32, row * 32, 32, 32, px, py, TILE_PX, TILE_PX);
}
