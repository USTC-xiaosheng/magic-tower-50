import { simulateCombat } from '../core/combat';
import type { Direction, GameState, Position, Tile } from '../core/types';
import { BOARD_SIZE } from '../data/floors';
import { MONSTERS } from '../data/monsters';
import type { CutsceneOverlayState } from './cutscene';
import { HD_SIZE } from './hdPainter';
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

export interface FloorBanner {
  title: string;
  subtitle: string;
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
  floorBanner: FloorBanner | null;
}

const FACING_ROW: Record<Direction, number> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

// Persistent ambient torch ember motes for atmospheric immersion
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  seed: i * 97.3,
  x: ((i * 173) % LOGICAL_SIZE),
  y: ((i * 251) % LOGICAL_SIZE),
  speedY: 7 + (i % 5) * 3.5,
  drift: 10 + (i % 4) * 5,
  size: 1.4 + (i % 3) * 0.7,
}));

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

  const pulse = 0.5 + 0.5 * Math.sin(opts.now / 380);
  const bob = Math.sin(opts.now / 280) * 1.4;
  const shake = vfx.getShakeOffset(opts.now);

  const floorNum = opts.cutsceneOverlay.overrideFloor ?? state.hero.floor;
  const grid = state.floors[floorNum];
  const hiddenCells = opts.cutsceneOverlay.hiddenCells;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  ctx.translate(shake.dx, shake.dy);

  const floor0 = getSpriteImage('floor_0');
  const floor1 = getSpriteImage('floor_1');

  // 1. Floor & Tile layer
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const px = x * TILE_PX;
      const py = y * TILE_PX;
      const fImg = (x + y) % 2 === 0 ? floor0 : floor1;
      if (fImg) {
        ctx.drawImage(fImg, px, py, TILE_PX, TILE_PX);
      }
      const idx = y * BOARD_SIZE + x;
      if (!hiddenCells.has(idx)) {
        drawTile(ctx, grid[y][x], px, py, state, pulse, bob);
      }
    }
  }

  // 2. Door opening 4-frame animations (128x512 HD vertical sheet)
  for (const anim of opts.doorAnims) {
    const t = Math.min(1, (opts.now - anim.startAt) / anim.duration);
    const frame = Math.min(3, Math.floor(t * 4));
    const img = getSpriteImage(anim.spriteKey);
    if (img) {
      ctx.drawImage(
        img,
        0,
        frame * HD_SIZE,
        HD_SIZE,
        HD_SIZE,
        anim.x * TILE_PX,
        anim.y * TILE_PX,
        TILE_PX,
        TILE_PX,
      );
    }
  }

  // 3. Hover BFS Path preview (warm antique gold path markers)
  if (!opts.cutsceneOverlay.active && opts.hoverPath.length > 0) {
    ctx.save();
    for (let i = 0; i < opts.hoverPath.length; i++) {
      const pt = opts.hoverPath[i];
      const cx = pt.x * TILE_PX + TILE_PX / 2;
      const cy = pt.y * TILE_PX + TILE_PX / 2;
      const isLast = i === opts.hoverPath.length - 1;
      if (isLast) {
        ctx.strokeStyle = 'rgba(218, 178, 92, 0.9)';
        ctx.lineWidth = 2;
        ctx.strokeRect(pt.x * TILE_PX + 4, pt.y * TILE_PX + 4, TILE_PX - 8, TILE_PX - 8);
        ctx.fillStyle = 'rgba(218, 178, 92, 0.14)';
        ctx.fillRect(pt.x * TILE_PX + 4, pt.y * TILE_PX + 4, TILE_PX - 8, TILE_PX - 8);
      } else {
        ctx.fillStyle = 'rgba(232, 200, 128, 0.65)';
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (!opts.cutsceneOverlay.active && opts.hoverTile) {
    ctx.save();
    ctx.strokeStyle = 'rgba(218, 178, 92, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      opts.hoverTile.x * TILE_PX + 3,
      opts.hoverTile.y * TILE_PX + 3,
      TILE_PX - 6,
      TILE_PX - 6,
    );
    ctx.restore();
  }

  // 4. Hero 4-direction HD sprite (512x512 sheet: 4 cols x 4 rows of 128x128)
  const heroPos = opts.cutsceneOverlay.overrideHeroPos ?? opts.heroVisualPos;
  drawHero(ctx, heroPos.x * TILE_PX, heroPos.y * TILE_PX, state.hero.facing, opts.heroWalking, opts.now);

  // 5. Cutscene overlay actors
  if (opts.cutsceneOverlay.actors.length > 0) {
    for (const actor of opts.cutsceneOverlay.actors) {
      const px = actor.x * TILE_PX;
      const py = actor.y * TILE_PX;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, actor.alpha));
      if (actor.glowColor) {
        drawGlow(ctx, px, py, actor.glowColor, 42);
      }
      const img = getSpriteImage(actor.spriteKey);
      if (img) {
        ctx.drawImage(img, px, py, TILE_PX, TILE_PX);
      }
      ctx.restore();
    }
  }

  // 6. Warm flickering torchlight around hero + deep dungeon vignette
  const heroCx = heroPos.x * TILE_PX + TILE_PX / 2;
  const heroCy = heroPos.y * TILE_PX + TILE_PX / 2;
  const torchR = 165 + Math.sin(opts.now / 190) * 6;
  const torch = ctx.createRadialGradient(heroCx, heroCy, 12, heroCx, heroCy, torchR);
  torch.addColorStop(0, 'rgba(255, 210, 140, 0.08)');
  torch.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = torch;
  ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  const vignette = ctx.createRadialGradient(
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.36,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE / 2,
    LOGICAL_SIZE * 0.75,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(6, 5, 10, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  // 7. Ambient floating torch embers
  const tSec = opts.now / 1000;
  ctx.save();
  for (const e of EMBERS) {
    const ey = ((e.y - tSec * e.speedY) % LOGICAL_SIZE + LOGICAL_SIZE) % LOGICAL_SIZE;
    const ex = e.x + Math.sin(tSec * 1.1 + e.seed) * e.drift;
    const alpha = 0.16 + 0.16 * Math.sin(tSec * 2.4 + e.seed);
    ctx.fillStyle = `rgba(255, 206, 130, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, e.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. VFX layer (slashes, particles, floating combat/pickup text)
  vfx.render(ctx, opts.now);

  // 9. Floor transition ornate banner
  if (opts.floorBanner) {
    const elapsed = opts.now - opts.floorBanner.startAt;
    if (elapsed >= 0 && elapsed < opts.floorBanner.duration) {
      const t = elapsed / opts.floorBanner.duration;
      const alpha = t < 0.18 ? t / 0.18 : t > 0.72 ? (1 - t) / 0.28 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const bh = 88;
      const by = LOGICAL_SIZE / 2 - bh / 2;

      const bg = ctx.createLinearGradient(0, by, LOGICAL_SIZE, by);
      bg.addColorStop(0, 'rgba(12, 10, 16, 0)');
      bg.addColorStop(0.2, 'rgba(16, 13, 22, 0.88)');
      bg.addColorStop(0.8, 'rgba(16, 13, 22, 0.88)');
      bg.addColorStop(1, 'rgba(12, 10, 16, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, by, LOGICAL_SIZE, bh);

      // Gold hairline rules
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(110, by + 2);
      ctx.lineTo(LOGICAL_SIZE - 110, by + 2);
      ctx.moveTo(110, by + bh - 2);
      ctx.lineTo(LOGICAL_SIZE - 110, by + bh - 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#d4af37';
      ctx.font = '600 12px Georgia, serif';
      ctx.fillText(opts.floorBanner.subtitle, LOGICAL_SIZE / 2, by + 26);

      ctx.fillStyle = '#f3e5c8';
      ctx.font = 'bold 24px Georgia, "Songti SC", "Microsoft YaHei", serif';
      ctx.fillText(opts.floorBanner.title, LOGICAL_SIZE / 2, by + 56);
      ctx.restore();
    }
  }

  // 10. Cutscene blackout fade
  if (opts.cutsceneOverlay.fadeAlpha > 0.005) {
    ctx.fillStyle = `rgba(6, 5, 9, ${Math.min(1, opts.cutsceneOverlay.fadeAlpha)})`;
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

function drawHdSprite(
  ctx: CanvasRenderingContext2D,
  key: string,
  px: number,
  py: number,
  isGateSheet = false,
): void {
  const img = getSpriteImage(key);
  if (!img) return;
  if (isGateSheet) {
    ctx.drawImage(img, 0, 0, HD_SIZE, HD_SIZE, px, py, TILE_PX, TILE_PX);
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
      drawHdSprite(ctx, 'wall', px, py);
      return;

    case 'wall_hidden':
      drawHdSprite(ctx, 'wall_hidden', px, py);
      return;

    case 'door_yellow':
    case 'door_blue':
    case 'door_red':
    case 'door_green':
      drawHdSprite(ctx, tile.kind, px, py, true);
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
      drawHdSprite(ctx, tile.kind, px, py);
      return;

    case 'compass':
      drawGlow(ctx, px, py, `rgba(218, 178, 92, ${0.18 + pulse * 0.14})`, 34);
      drawHdSprite(ctx, 'compass', px, py);
      return;

    case 'stairs_up':
      drawGlow(ctx, px, py, `rgba(255, 220, 140, ${0.16 + pulse * 0.14})`, 36);
      drawHdSprite(ctx, 'stairs_up', px, py);
      return;

    case 'sword_iron':
      drawGlow(ctx, px, py, `rgba(250, 204, 21, ${0.22 + pulse * 0.16})`, 36);
      drawHdSprite(ctx, 'sword_iron', px, py);
      return;

    case 'shield_iron':
      drawGlow(ctx, px, py, `rgba(96, 165, 250, ${0.22 + pulse * 0.16})`, 36);
      drawHdSprite(ctx, 'shield_iron', px, py);
      return;

    case 'shop_center':
      drawGlow(ctx, px, py, `rgba(192, 132, 252, ${0.24 + pulse * 0.16})`, 40);
      drawHdSprite(ctx, 'shop_center', px, py);
      return;

    case 'npc': {
      const key = tile.npcSprite ?? 'wise';
      drawHdSprite(ctx, key, px, py + Math.min(0, bob * 0.6));
      return;
    }

    case 'monster': {
      const monster = tile.monsterId ? MONSTERS[tile.monsterId] : undefined;
      if (!monster) return;
      const preview = simulateCombat(state.hero, monster);

      if (monster.isBoss) {
        drawGlow(ctx, px, py, `rgba(220, 38, 38, ${0.28 + pulse * 0.18})`, 40);
      }

      drawHdSprite(ctx, monster.spriteKey, px, py - 2 + bob);

      // Dark-fantasy antique damage badge
      const dmgText =
        preview.damage === Number.POSITIVE_INFINITY ? '∞' : String(preview.damage);
      let dmgBg = 'rgba(20, 48, 34, 0.92)';
      let dmgBorder = '#4d9a6a';
      let dmgColor = '#c8f0d4';
      if (!preview.canWin) {
        dmgBg = 'rgba(72, 16, 22, 0.94)';
        dmgBorder = '#b8424d';
        dmgColor = '#ffd4d8';
      } else if (preview.damage > state.hero.hp * 0.35) {
        dmgBg = 'rgba(78, 46, 14, 0.94)';
        dmgBorder = '#c88c32';
        dmgColor = '#fde6b8';
      } else if (preview.damage === 0) {
        dmgBg = 'rgba(18, 42, 32, 0.92)';
        dmgBorder = '#6bb586';
        dmgColor = '#d8f5e0';
      }

      const pillX = px + 8;
      const pillY = py + TILE_PX - 17;
      const pillW = TILE_PX - 16;
      const pillH = 15;

      ctx.fillStyle = dmgBg;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 3);
      ctx.fill();
      ctx.strokeStyle = dmgBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = dmgColor;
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
  const img = getSpriteImage('player');
  if (!img) return;

  const row = FACING_ROW[facing];
  const col = walking ? Math.floor(now / 95) % 4 : 0;
  ctx.drawImage(img, col * HD_SIZE, row * HD_SIZE, HD_SIZE, HD_SIZE, px, py, TILE_PX, TILE_PX);
}
