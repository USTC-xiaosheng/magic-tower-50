import type { Direction } from '../core/types';
import {
  drawContactShadow,
  makeHdCanvas,
  paintRadialGlow,
  paintSparkle,
} from './painterUtils';

/** Translucent hand-painted Jelly Slime (Green / Red) with subsurface glow */
export function paintSlime(variant: 'green' | 'red', frame = 0): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const pal =
    variant === 'green'
      ? { top: '#86efac', mid: '#22c55e', dark: '#14532d', glow: 'rgba(74, 222, 128, 0.35)' }
      : { top: '#fca5a5', mid: '#ef4444', dark: '#7f1d1d', glow: 'rgba(248, 113, 113, 0.35)' };

  const squish = frame === 1 ? 3 : 0;
  drawContactShadow(ctx, 64, 108, 38 + squish, 11, 0.52);
  paintRadialGlow(ctx, 64, 80, 48, pal.glow, 'rgba(0,0,0,0)');

  // Jelly dome silhouette
  const g = ctx.createRadialGradient(50, 56 + squish, 6, 64, 78, 46);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.55, pal.mid);
  g.addColorStop(1, pal.dark);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(22 - squish, 92 + squish);
  ctx.bezierCurveTo(18 - squish, 46 + squish, 42, 30 + squish * 2, 64, 30 + squish * 2);
  ctx.bezierCurveTo(86, 30 + squish * 2, 110 + squish, 46 + squish, 106 + squish, 92 + squish);
  ctx.quadraticCurveTo(64, 112 + squish, 22 - squish, 92 + squish);
  ctx.closePath();
  ctx.fill();

  // Soft rim outline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Internal translucent bubbles
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(46, 56 + squish, 8, 0, Math.PI * 2);
  ctx.arc(82, 82 + squish, 5, 0, Math.PI * 2);
  ctx.fill();

  // Wet curved specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(45, 48 + squish, 11, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(49, 72 + squish, 5, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(79, 72 + squish, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(47, 69 + squish, 2.2, 0, Math.PI * 2);
  ctx.arc(77, 69 + squish, 2.2, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/** Dark-fantasy winged Bat */
export function paintBat(frame = 0): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const flap = frame === 1 ? 14 : -8;

  drawContactShadow(ctx, 64, 108, 24, 7, 0.38);

  // Scalloped leathery wings
  const wingG = ctx.createLinearGradient(12, 36, 116, 84);
  wingG.addColorStop(0, '#5b21b6');
  wingG.addColorStop(0.5, '#3b0764');
  wingG.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = wingG;

  // Left wing
  ctx.beginPath();
  ctx.moveTo(52, 58);
  ctx.quadraticCurveTo(28, 30 + flap, 10, 44 + flap);
  ctx.quadraticCurveTo(22, 64 + flap * 0.5, 24, 78 + flap * 0.3);
  ctx.quadraticCurveTo(38, 68, 52, 74);
  ctx.closePath();
  ctx.fill();

  // Right wing
  ctx.beginPath();
  ctx.moveTo(76, 58);
  ctx.quadraticCurveTo(100, 30 + flap, 118, 44 + flap);
  ctx.quadraticCurveTo(106, 64 + flap * 0.5, 104, 78 + flap * 0.3);
  ctx.quadraticCurveTo(90, 68, 76, 74);
  ctx.closePath();
  ctx.fill();

  // Wing highlights
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 58);
  ctx.quadraticCurveTo(30, 36 + flap, 13, 45 + flap);
  ctx.moveTo(76, 58);
  ctx.quadraticCurveTo(98, 36 + flap, 115, 45 + flap);
  ctx.stroke();

  // Furry torso & head
  const bodyG = ctx.createRadialGradient(60, 56, 4, 64, 66, 26);
  bodyG.addColorStop(0, '#6d28d9');
  bodyG.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(64, 66, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pointed ears
  ctx.beginPath();
  ctx.moveTo(52, 48);
  ctx.lineTo(48, 30);
  ctx.lineTo(60, 44);
  ctx.moveTo(76, 48);
  ctx.lineTo(80, 30);
  ctx.lineTo(68, 44);
  ctx.fill();

  // Glowing crimson eyes & tiny fangs
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(57, 60, 3.5, 0, Math.PI * 2);
  ctx.arc(71, 60, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(58, 70);
  ctx.lineTo(60, 76);
  ctx.lineTo(62, 70);
  ctx.moveTo(66, 70);
  ctx.lineTo(68, 76);
  ctx.lineTo(70, 70);
  ctx.fill();

  return canvas;
}

/** Hooded Arcane Wizard Apprentice */
export function paintWizard(frame = 0): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const bob = frame === 1 ? -2 : 0;

  drawContactShadow(ctx, 64, 110, 30, 9, 0.5);

  // Indigo cloak & robe
  const robeG = ctx.createLinearGradient(34, 46, 94, 112);
  robeG.addColorStop(0, '#2563eb');
  robeG.addColorStop(0.55, '#1e3a8a');
  robeG.addColorStop(1, '#0f172a');
  ctx.fillStyle = robeG;
  ctx.beginPath();
  ctx.moveTo(46, 56 + bob);
  ctx.lineTo(82, 56 + bob);
  ctx.lineTo(94, 108);
  ctx.lineTo(34, 108);
  ctx.closePath();
  ctx.fill();

  // Gold robe trim
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(64, 58 + bob);
  ctx.lineTo(64, 108);
  ctx.stroke();

  // Shadowed face under hood
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(64, 50 + bob, 16, 0, Math.PI * 2);
  ctx.fill();

  // Pointed wizard hat
  const hatG = ctx.createLinearGradient(36, 12, 92, 48);
  hatG.addColorStop(0, '#3b82f6');
  hatG.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = hatG;
  ctx.beginPath();
  ctx.moveTo(64, 10 + bob);
  ctx.lineTo(92, 46 + bob);
  ctx.lineTo(36, 46 + bob);
  ctx.closePath();
  ctx.fill();

  // Hat brim
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.ellipse(64, 46 + bob, 32, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cyan eyes
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(58, 52 + bob, 2.8, 0, Math.PI * 2);
  ctx.arc(70, 52 + bob, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Wooden staff + floating arcane orb
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(98, 42 + bob);
  ctx.lineTo(94, 106);
  ctx.stroke();

  paintRadialGlow(ctx, 98, 34 + bob, 22, 'rgba(56, 189, 248, 0.85)', 'rgba(168, 85, 247, 0.25)');
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(98, 34 + bob, 7, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/** Hand-painted Skeleton / Skeleton Soldier / Skeleton Captain (BOSS) */
export function paintSkeleton(
  tier: 'normal' | 'soldier' | 'captain',
  frame = 0,
): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const bob = frame === 1 ? -2 : 0;

  drawContactShadow(ctx, 64, 110, 32, 10, 0.55);

  if (tier === 'captain') {
    paintRadialGlow(ctx, 64, 62, 54, 'rgba(244, 63, 94, 0.36)', 'rgba(0,0,0,0)');
    // Flowing crimson boss cape
    const capeG = ctx.createLinearGradient(24, 46, 104, 110);
    capeG.addColorStop(0, '#dc2626');
    capeG.addColorStop(1, '#450a0a');
    ctx.fillStyle = capeG;
    ctx.beginPath();
    ctx.moveTo(42, 54 + bob);
    ctx.lineTo(86, 54 + bob);
    ctx.lineTo(104, 108);
    ctx.lineTo(24, 108);
    ctx.closePath();
    ctx.fill();
  }

  // Ivory skull
  const skullG = ctx.createRadialGradient(58, 34 + bob, 4, 64, 40 + bob, 22);
  skullG.addColorStop(0, '#ffffff');
  skullG.addColorStop(0.65, '#e2e8f0');
  skullG.addColorStop(1, '#64748b');
  ctx.fillStyle = skullG;
  ctx.beginPath();
  ctx.arc(64, 38 + bob, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(54, 48 + bob, 20, 10);

  // Eye sockets
  ctx.fillStyle = tier === 'captain' ? '#f43f5e' : '#0f172a';
  ctx.beginPath();
  ctx.ellipse(56, 39 + bob, 5, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(72, 39 + bob, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Teeth lines
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  for (let x = 58; x <= 70; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, 52 + bob);
    ctx.lineTo(x, 58 + bob);
    ctx.stroke();
  }

  // Golden crown for Captain
  if (tier === 'captain') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(46, 26 + bob);
    ctx.lineTo(50, 12 + bob);
    ctx.lineTo(58, 22 + bob);
    ctx.lineTo(64, 8 + bob);
    ctx.lineTo(70, 22 + bob);
    ctx.lineTo(78, 12 + bob);
    ctx.lineTo(82, 26 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Ribcage & spine
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 58 + bob);
  ctx.lineTo(64, 90 + bob);
  ctx.stroke();

  ctx.lineWidth = 3.5;
  for (let ry = 65; ry <= 81; ry += 8) {
    ctx.beginPath();
    ctx.moveTo(48, ry + bob);
    ctx.quadraticCurveTo(64, ry + 4 + bob, 80, ry + bob);
    ctx.stroke();
  }

  // Legs
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(56, 90 + bob);
  ctx.lineTo(52, 108);
  ctx.moveTo(72, 90 + bob);
  ctx.lineTo(76, 108);
  ctx.stroke();

  // Soldier & Captain broadsword + shield
  if (tier === 'soldier' || tier === 'captain') {
    ctx.strokeStyle = tier === 'captain' ? '#fde047' : '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(96, 26 + bob);
    ctx.lineTo(86, 80 + bob);
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.fillRect(78, 72 + bob, 18, 5);

    // Buckler on left
    ctx.fillStyle = tier === 'captain' ? '#991b1b' : '#475569';
    ctx.beginPath();
    ctx.arc(38, 76 + bob, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = tier === 'captain' ? '#facc15' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  return canvas;
}

/** Armored Dungeon Guard (Primary / Intermediate / Magic Guard) */
export function paintGuard(
  tier: 'primary' | 'intermediate' | 'magic',
  frame = 0,
): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const bob = frame === 1 ? -2 : 0;
  const pal = {
    primary: { armor1: '#cbd5e1', armor2: '#475569', trim: '#eab308', plume: '#ef4444', visor: '#0f172a' },
    intermediate: { armor1: '#fde68a', armor2: '#92400e', trim: '#fef08a', plume: '#f97316', visor: '#0f172a' },
    magic: { armor1: '#a855f7', armor2: '#2e1065', trim: '#e9d5ff', plume: '#38bdf8', visor: '#c084fc' },
  }[tier];

  drawContactShadow(ctx, 64, 110, 34, 10, 0.56);
  if (tier === 'magic') {
    paintRadialGlow(ctx, 64, 62, 52, 'rgba(168, 85, 247, 0.38)', 'rgba(0,0,0,0)');
  }

  // Plume
  ctx.fillStyle = pal.plume;
  ctx.beginPath();
  ctx.moveTo(64, 10 + bob);
  ctx.quadraticCurveTo(84, 14 + bob, 76, 30 + bob);
  ctx.quadraticCurveTo(64, 24 + bob, 52, 30 + bob);
  ctx.closePath();
  ctx.fill();

  // Plate cuirass & pauldrons
  const armorG = ctx.createLinearGradient(32, 36, 96, 108);
  armorG.addColorStop(0, pal.armor1);
  armorG.addColorStop(1, pal.armor2);
  ctx.fillStyle = armorG;

  // Pauldrons
  ctx.beginPath();
  ctx.arc(38, 64 + bob, 14, 0, Math.PI * 2);
  ctx.arc(90, 64 + bob, 14, 0, Math.PI * 2);
  ctx.fill();

  // Torso plate
  ctx.beginPath();
  ctx.roundRect(42, 52 + bob, 44, 42, 8);
  ctx.fill();

  // Helmet
  ctx.beginPath();
  ctx.roundRect(46, 24 + bob, 36, 32, [16, 16, 6, 6]);
  ctx.fill();

  // Visor slit
  ctx.fillStyle = pal.visor;
  ctx.fillRect(52, 38 + bob, 24, 6);

  // Gold trim
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 56 + bob, 36, 34);

  // Greaves
  ctx.fillStyle = pal.armor2;
  ctx.fillRect(48, 94, 12, 14);
  ctx.fillRect(68, 94, 12, 14);

  // Halberd spear
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(104, 18 + bob);
  ctx.lineTo(100, 108);
  ctx.stroke();

  ctx.fillStyle = pal.armor1;
  ctx.beginPath();
  ctx.moveTo(104, 10 + bob);
  ctx.lineTo(116, 26 + bob);
  ctx.lineTo(103, 34 + bob);
  ctx.closePath();
  ctx.fill();

  return canvas;
}

/** Towering Horned Demon King Zeno (3F Ambush & Boss) */
export function paintDemonKing(frame = 0): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const bob = frame === 1 ? -3 : 0;

  drawContactShadow(ctx, 64, 112, 42, 12, 0.65);
  paintRadialGlow(ctx, 64, 60, 60, 'rgba(239, 68, 68, 0.5)', 'rgba(124, 45, 18, 0.15)');

  // Sweeping obsidian & crimson cloak
  const cloakG = ctx.createLinearGradient(16, 40, 112, 112);
  cloakG.addColorStop(0, '#7f1d1d');
  cloakG.addColorStop(0.5, '#1e1b2e');
  cloakG.addColorStop(1, '#090b12');
  ctx.fillStyle = cloakG;
  ctx.beginPath();
  ctx.moveTo(36, 48 + bob);
  ctx.lineTo(92, 48 + bob);
  ctx.lineTo(114, 110);
  ctx.lineTo(14, 110);
  ctx.closePath();
  ctx.fill();

  // Curved obsidian horns
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(46, 36 + bob);
  ctx.quadraticCurveTo(18, 22 + bob, 24, 6 + bob);
  ctx.quadraticCurveTo(36, 20 + bob, 54, 28 + bob);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(82, 36 + bob);
  ctx.quadraticCurveTo(110, 22 + bob, 104, 6 + bob);
  ctx.quadraticCurveTo(92, 20 + bob, 74, 28 + bob);
  ctx.closePath();
  ctx.fill();

  // Armored chest & dark helm
  const plateG = ctx.createLinearGradient(42, 26, 86, 102);
  plateG.addColorStop(0, '#475569');
  plateG.addColorStop(0.5, '#1e293b');
  plateG.addColorStop(1, '#0f172a');
  ctx.fillStyle = plateG;
  ctx.beginPath();
  ctx.roundRect(42, 52 + bob, 44, 48, 8);
  ctx.fill();

  // Dark face
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(64, 38 + bob, 18, 0, Math.PI * 2);
  ctx.fill();

  // Glowing crimson eyes
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(51, 36 + bob);
  ctx.lineTo(60, 39 + bob);
  ctx.lineTo(54, 42 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(77, 36 + bob);
  ctx.lineTo(68, 39 + bob);
  ctx.lineTo(74, 42 + bob);
  ctx.closePath();
  ctx.fill();

  // Fiery chest core
  paintSparkle(ctx, 64, 72 + bob, 12, '#fb7185');
  return canvas;
}

/** Hand-painted Hero Knight (4 directions + walk stride) */
export function paintHero(facing: Direction, walkFrame = 0): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const stride = walkFrame === 1 ? 3 : walkFrame === 3 ? -3 : 0;
  const bob = walkFrame % 2 === 1 ? -2 : 0;

  drawContactShadow(ctx, 64, 110, 30, 9, 0.54);

  // Flowing royal-blue cape (behind when facing down/side, prominent when facing up)
  const capeG = ctx.createLinearGradient(34, 46, 94, 104);
  capeG.addColorStop(0, '#2563eb');
  capeG.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = capeG;
  ctx.beginPath();
  ctx.moveTo(42, 54 + bob);
  ctx.lineTo(86, 54 + bob);
  ctx.lineTo(94, 102 + bob);
  ctx.lineTo(34, 102 + bob);
  ctx.closePath();
  ctx.fill();

  // Boots with stride
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(48, 92 + stride, 13, 17, 4);
  ctx.roundRect(67, 92 - stride, 13, 17, 4);
  ctx.fill();

  // Silver armor cuirass
  const armorG = ctx.createLinearGradient(40, 48, 88, 96);
  armorG.addColorStop(0, '#f8fafc');
  armorG.addColorStop(0.5, '#cbd5e1');
  armorG.addColorStop(1, '#475569');
  ctx.fillStyle = armorG;
  ctx.beginPath();
  ctx.roundRect(44, 54 + bob, 40, 38, 8);
  ctx.fill();

  // Gold belt & tunic trim
  ctx.fillStyle = '#eab308';
  ctx.fillRect(44, 78 + bob, 40, 6);

  // Helmet & Plume
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(64, 10 + bob);
  ctx.quadraticCurveTo(80, 14 + bob, 74, 28 + bob);
  ctx.quadraticCurveTo(64, 22 + bob, 54, 28 + bob);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = armorG;
  ctx.beginPath();
  ctx.arc(64, 38 + bob, 19, 0, Math.PI * 2);
  ctx.fill();

  if (facing !== 'up') {
    // Face opening
    const fx = facing === 'left' ? 56 : facing === 'right' ? 72 : 64;
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.roundRect(fx - 11, 34 + bob, 22, 16, 6);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#0f172a';
    if (facing === 'down') {
      ctx.beginPath();
      ctx.arc(58, 42 + bob, 2.5, 0, Math.PI * 2);
      ctx.arc(70, 42 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (facing === 'left') {
      ctx.beginPath();
      ctx.arc(53, 42 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(75, 42 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sword & shield on sides
  if (facing === 'down' || facing === 'right') {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(94, 40 + bob);
    ctx.lineTo(90, 84 + bob);
    ctx.stroke();
  }
  if (facing === 'down' || facing === 'left') {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(36, 74 + bob, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  return canvas;
}

/** Hand-painted NPCs: Thief, Wise Sage, Traveling Merchant */
export function paintNpc(role: 'thief' | 'wise' | 'business'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  drawContactShadow(ctx, 64, 110, 28, 9, 0.5);

  if (role === 'thief') {
    // Violet-slate hooded rogue
    const cloakG = ctx.createLinearGradient(36, 36, 92, 108);
    cloakG.addColorStop(0, '#7e22ce');
    cloakG.addColorStop(1, '#2e1065');
    ctx.fillStyle = cloakG;
    ctx.beginPath();
    ctx.moveTo(44, 50);
    ctx.lineTo(84, 50);
    ctx.lineTo(92, 108);
    ctx.lineTo(36, 108);
    ctx.closePath();
    ctx.fill();

    // Hood
    ctx.beginPath();
    ctx.arc(64, 38, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(64, 42, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rogue mask
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(52, 42, 24, 10);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(59, 39, 2.5, 0, Math.PI * 2);
    ctx.arc(69, 39, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  if (role === 'wise') {
    // Robed white-bearded sage
    const robeG = ctx.createLinearGradient(36, 48, 92, 108);
    robeG.addColorStop(0, '#64748b');
    robeG.addColorStop(1, '#1e293b');
    ctx.fillStyle = robeG;
    ctx.beginPath();
    ctx.moveTo(44, 52);
    ctx.lineTo(84, 52);
    ctx.lineTo(94, 108);
    ctx.lineTo(34, 108);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(64, 38, 16, 0, Math.PI * 2);
    ctx.fill();

    // White hair & flowing beard
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(64, 32, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(50, 44);
    ctx.quadraticCurveTo(64, 78, 78, 44);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(58, 39, 2.2, 0, Math.PI * 2);
    ctx.arc(70, 39, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Wooden staff
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(96, 28);
    ctx.lineTo(94, 108);
    ctx.stroke();
    return canvas;
  }

  // Traveling Merchant with gold-trimmed coat & coin pouch
  const coatG = ctx.createLinearGradient(36, 46, 92, 108);
  coatG.addColorStop(0, '#d97706');
  coatG.addColorStop(1, '#78350f');
  ctx.fillStyle = coatG;
  ctx.beginPath();
  ctx.moveTo(42, 52);
  ctx.lineTo(86, 52);
  ctx.lineTo(94, 108);
  ctx.lineTo(34, 108);
  ctx.closePath();
  ctx.fill();

  // Turban / merchant cap
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(64, 28, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(64, 26, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(64, 42, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(59, 41, 2.3, 0, Math.PI * 2);
  ctx.arc(69, 41, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Coin pouch
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(88, 82, 10, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}
