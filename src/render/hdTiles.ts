import {
  HD_SIZE,
  drawContactShadow,
  makeHdCanvas,
  mulberry32,
  paintRadialGlow,
  paintSparkle,
  paintTextureDabs,
} from './painterUtils';

/** 4 subtly varied dark-fantasy castle flagstone floor tiles */
export function paintFloor(variant: number): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const rnd = mulberry32(101 + variant * 97);

  // Base weathered slate-stone fill
  const baseGrad = ctx.createLinearGradient(0, 0, HD_SIZE, HD_SIZE);
  baseGrad.addColorStop(0, variant % 2 === 0 ? '#232734' : '#212531');
  baseGrad.addColorStop(1, variant % 2 === 0 ? '#181b25' : '#161922');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, HD_SIZE, HD_SIZE);

  // Subtle hand-painted flagstones (2x2 or staggered)
  const splitX = 58 + Math.floor((rnd() - 0.5) * 14);
  const splitY = 62 + Math.floor((rnd() - 0.5) * 14);
  const stones = [
    { x: 2, y: 2, w: splitX - 4, h: splitY - 4 },
    { x: splitX + 2, y: 2, w: HD_SIZE - splitX - 4, h: splitY - 4 },
    { x: 2, y: splitY + 2, w: HD_SIZE - splitX - 4, h: HD_SIZE - splitY - 4 },
    { x: HD_SIZE - splitX + 2, y: splitY + 2, w: splitX - 4, h: HD_SIZE - splitY - 4 },
  ];

  for (const s of stones) {
    const tone = (rnd() - 0.5) * 10;
    const r = Math.round(35 + tone);
    const g = Math.round(39 + tone);
    const b = Math.round(52 + tone);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 5);
    ctx.fill();

    // Top-left warm bevel highlight
    ctx.strokeStyle = 'rgba(255, 228, 190, 0.065)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x + 4, s.y + s.h - 4);
    ctx.lineTo(s.x + 4, s.y + 4);
    ctx.lineTo(s.x + s.w - 4, s.y + 4);
    ctx.stroke();

    // Bottom-right shadow crevice
    ctx.strokeStyle = 'rgba(5, 7, 13, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x + s.w - 2, s.y + 5);
    ctx.lineTo(s.x + s.w - 2, s.y + s.h - 2);
    ctx.lineTo(s.x + 5, s.y + s.h - 2);
    ctx.stroke();
  }

  // Painterly stone speckles & subtle hairline crack
  paintTextureDabs(ctx, 200 + variant * 31, 42, 'rgba(220, 210, 195, 0.035)', 'rgba(6, 8, 15, 0.14)');

  if (variant === 2 || variant === 3) {
    ctx.strokeStyle = 'rgba(7, 9, 15, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(22 + variant * 11, 24);
    ctx.lineTo(36 + variant * 8, 42);
    ctx.lineTo(31 + variant * 8, 56);
    ctx.stroke();
  }

  return canvas;
}

/** 3D beveled dark-fantasy castle masonry wall */
export function paintWall(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();

  // Deep mortar background
  ctx.fillStyle = '#0e111a';
  ctx.fillRect(0, 0, HD_SIZE, HD_SIZE);

  // Top parapet cap (3D depth illusion)
  const topGrad = ctx.createLinearGradient(0, 0, 0, 32);
  topGrad.addColorStop(0, '#50586d');
  topGrad.addColorStop(1, '#394054');
  ctx.fillStyle = topGrad;
  ctx.fillRect(2, 2, HD_SIZE - 4, 28);

  // Warm rim highlight along top ledge
  ctx.fillStyle = 'rgba(255, 224, 178, 0.18)';
  ctx.fillRect(2, 2, HD_SIZE - 4, 4);

  // Masonry brick rows below the parapet
  const rows = [
    { y: 34, h: 28, splits: [0, 56, 128] },
    { y: 66, h: 28, splits: [0, 28, 92, 128] },
    { y: 98, h: 28, splits: [0, 68, 128] },
  ];

  const rnd = mulberry32(404);
  for (const row of rows) {
    for (let i = 0; i < row.splits.length - 1; i++) {
      const x0 = row.splits[i] + 2;
      const x1 = row.splits[i + 1] - 2;
      const w = x1 - x0;
      const shade = (rnd() - 0.5) * 14;
      const g = ctx.createLinearGradient(x0, row.y, x0, row.y + row.h);
      g.addColorStop(0, `rgb(${Math.round(64 + shade)}, ${Math.round(70 + shade)}, ${Math.round(88 + shade)})`);
      g.addColorStop(1, `rgb(${Math.round(38 + shade)}, ${Math.round(42 + shade)}, ${Math.round(56 + shade)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x0, row.y, w, row.h, 3);
      ctx.fill();

      // Top bevel
      ctx.fillStyle = 'rgba(255, 226, 188, 0.11)';
      ctx.fillRect(x0 + 2, row.y + 1, w - 4, 3);
      // Bottom shadow
      ctx.fillStyle = 'rgba(6, 8, 14, 0.45)';
      ctx.fillRect(x0 + 1, row.y + row.h - 3, w - 2, 3);
    }
  }

  paintTextureDabs(ctx, 512, 55, 'rgba(255, 232, 200, 0.04)', 'rgba(8, 10, 16, 0.18)');

  // Subtle dark ambient shadow at bottom edge
  const foot = ctx.createLinearGradient(0, HD_SIZE - 20, 0, HD_SIZE);
  foot.addColorStop(0, 'rgba(0,0,0,0)');
  foot.addColorStop(1, 'rgba(4,6,12,0.55)');
  ctx.fillStyle = foot;
  ctx.fillRect(0, HD_SIZE - 20, HD_SIZE, 20);

  return canvas;
}

/** Ornate arched medieval door with 4-frame opening animation (frame 0..3) */
export function paintDoor(
  color: 'yellow' | 'blue' | 'red' | 'green',
  frame = 0,
): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();

  const palette = {
    yellow: { wood1: '#b88628', wood2: '#6b4710', trim: '#f6d26b', gem: '#fff0a8', glow: 'rgba(250, 204, 21, 0.45)' },
    blue: { wood1: '#2a5ca8', wood2: '#142d59', trim: '#7cc4fa', gem: '#d6f0ff', glow: 'rgba(56, 189, 248, 0.45)' },
    red: { wood1: '#a82b34', wood2: '#571219', trim: '#f87171', gem: '#ffd6d9', glow: 'rgba(248, 113, 113, 0.45)' },
    green: { wood1: '#237855', wood2: '#0f3d2b', trim: '#6ee7b7', gem: '#d1fae5', glow: 'rgba(52, 211, 153, 0.45)' },
  }[color];

  // Heavy stone arch frame
  ctx.fillStyle = '#252b3b';
  ctx.beginPath();
  ctx.roundRect(6, 4, HD_SIZE - 12, HD_SIZE - 8, [34, 34, 4, 4]);
  ctx.fill();
  ctx.strokeStyle = '#47516b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner dark doorway void
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.roundRect(16, 14, HD_SIZE - 32, HD_SIZE - 18, [26, 26, 2, 2]);
  ctx.fill();

  // Door leaves open outward based on frame (0 = closed, 3 = almost open)
  const openRatio = frame * 0.28;
  const leafFullW = (HD_SIZE - 36) / 2;
  const leafW = Math.max(4, leafFullW * (1 - openRatio));

  const drawLeaf = (x: number, isRight: boolean) => {
    const g = ctx.createLinearGradient(x, 16, x + leafW, HD_SIZE - 6);
    g.addColorStop(0, palette.wood1);
    g.addColorStop(1, palette.wood2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, 16, leafW, HD_SIZE - 22, isRight ? [0, 22, 0, 0] : [22, 0, 0, 0]);
    ctx.fill();

    // Forged metal cross bands
    ctx.fillStyle = 'rgba(20, 24, 34, 0.65)';
    ctx.fillRect(x, 42, leafW, 9);
    ctx.fillRect(x, 90, leafW, 9);
    ctx.fillStyle = palette.trim;
    ctx.fillRect(x, 42, leafW, 2);
    ctx.fillRect(x, 90, leafW, 2);

    // Edge highlight
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, 17, Math.max(1, leafW - 2), HD_SIZE - 24);
  };

  drawLeaf(18, false);
  drawLeaf(HD_SIZE - 18 - leafW, true);

  // Center emblem / lock crest when mostly closed
  if (frame <= 1) {
    paintRadialGlow(ctx, 64, 68, 26, palette.glow, 'rgba(0,0,0,0)');
    ctx.fillStyle = '#181c28';
    ctx.beginPath();
    ctx.arc(64, 68, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Keyhole or rune core
    ctx.fillStyle = palette.gem;
    if (color === 'green') {
      // Arcane diamond seal for trigger door
      ctx.beginPath();
      ctx.moveTo(64, 58);
      ctx.lineTo(72, 68);
      ctx.lineTo(64, 78);
      ctx.lineTo(56, 68);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(64, 65, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(61, 68);
      ctx.lineTo(67, 68);
      ctx.lineTo(69, 77);
      ctx.lineTo(59, 77);
      ctx.closePath();
      ctx.fill();
    }
  }

  return canvas;
}

/** Heavy forged-iron dungeon portcullis bars */
export function paintRail(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();

  // Horizontal forged iron beams
  const beamGrad = ctx.createLinearGradient(0, 26, 0, 40);
  beamGrad.addColorStop(0, '#64748b');
  beamGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(6, 26, HD_SIZE - 12, 12);
  ctx.fillRect(6, 88, HD_SIZE - 12, 12);

  // Vertical iron spikes
  const xs = [20, 42, 64, 86, 108];
  for (const x of xs) {
    const g = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
    g.addColorStop(0, '#1e293b');
    g.addColorStop(0.4, '#94a3b8');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.fillRect(x - 5, 10, 10, HD_SIZE - 16);

    // Spear tip
    ctx.beginPath();
    ctx.moveTo(x - 6, 14);
    ctx.lineTo(x, 2);
    ctx.lineTo(x + 6, 14);
    ctx.closePath();
    ctx.fill();

    // Rivets
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(x, 32, 2.5, 0, Math.PI * 2);
    ctx.arc(x, 94, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

/** Ascending / Descending stone dungeon stairs */
export function paintStairs(up: boolean): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();

  // Stone surround
  ctx.fillStyle = '#12151f';
  ctx.beginPath();
  ctx.roundRect(10, 10, HD_SIZE - 20, HD_SIZE - 20, 8);
  ctx.fill();
  ctx.strokeStyle = up ? '#c49a45' : '#475569';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (up) {
    // Warm golden light spilling down from upper floor
    paintRadialGlow(ctx, 92, 26, 70, 'rgba(255, 220, 120, 0.35)', 'rgba(255, 180, 60, 0.08)');
  }

  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const stepY = 18 + i * 16;
    const stepX = up ? 18 + i * 11 : 18;
    const stepW = up ? HD_SIZE - 36 - i * 11 : HD_SIZE - 36 - i * 11;

    const shade = up ? Math.round(135 - t * 60) : Math.round(55 + t * 55);
    const g = ctx.createLinearGradient(stepX, stepY, stepX, stepY + 14);
    g.addColorStop(0, `rgb(${shade + 18}, ${shade + 14}, ${shade + 6})`);
    g.addColorStop(1, `rgb(${shade - 15}, ${shade - 16}, ${shade - 10})`);
    ctx.fillStyle = g;
    ctx.fillRect(stepX, stepY, stepW, 13);

    // Step lip highlight
    ctx.fillStyle = up ? 'rgba(255, 238, 175, 0.35)' : 'rgba(180, 195, 220, 0.16)';
    ctx.fillRect(stepX, stepY, stepW, 2.5);
  }

  return canvas;
}

/** 3-tile wide Altar of Greed (shopLeft / shopCenter / shopRight) */
export function paintShopTile(part: 'left' | 'center' | 'right'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();

  // Dark carved stone dais
  const daisGrad = ctx.createLinearGradient(0, 14, 0, HD_SIZE);
  daisGrad.addColorStop(0, '#2e2742');
  daisGrad.addColorStop(1, '#14111f');
  ctx.fillStyle = daisGrad;
  ctx.fillRect(0, 16, HD_SIZE, HD_SIZE - 20);

  // Gold trim border
  ctx.fillStyle = '#c99738';
  ctx.fillRect(0, 16, HD_SIZE, 5);
  ctx.fillRect(0, HD_SIZE - 10, HD_SIZE, 4);

  if (part === 'left' || part === 'right') {
    const cx = part === 'left' ? 76 : 52;
    // Carved obsidian brazier pillar
    const pGrad = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
    pGrad.addColorStop(0, '#1e1b2e');
    pGrad.addColorStop(0.45, '#4c4466');
    pGrad.addColorStop(1, '#151221');
    ctx.fillStyle = pGrad;
    ctx.fillRect(cx - 20, 38, 40, 74);

    // Brazier bowl
    ctx.fillStyle = '#b4832c';
    ctx.beginPath();
    ctx.moveTo(cx - 28, 36);
    ctx.lineTo(cx + 28, 36);
    ctx.lineTo(cx + 18, 52);
    ctx.lineTo(cx - 18, 52);
    ctx.closePath();
    ctx.fill();

    // Arcane flame
    paintRadialGlow(ctx, cx, 26, 36, 'rgba(192, 132, 252, 0.7)', 'rgba(245, 158, 11, 0.2)');
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cx - 14, 36);
    ctx.quadraticCurveTo(cx - 8, 14, cx, 8);
    ctx.quadraticCurveTo(cx + 10, 16, cx + 14, 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(cx - 7, 36);
    ctx.quadraticCurveTo(cx, 18, cx + 7, 36);
    ctx.closePath();
    ctx.fill();
  } else {
    // Center: Horned Idol of Greed + glowing arcane sigil
    paintRadialGlow(ctx, 64, 58, 52, 'rgba(168, 85, 247, 0.55)', 'rgba(245, 158, 11, 0.14)');

    // Archway backdrop
    ctx.fillStyle = '#181229';
    ctx.beginPath();
    ctx.roundRect(14, 24, HD_SIZE - 28, 88, [44, 44, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Golden horned idol bust
    const idolGrad = ctx.createLinearGradient(36, 30, 92, 102);
    idolGrad.addColorStop(0, '#fde68a');
    idolGrad.addColorStop(0.5, '#d97706');
    idolGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = idolGrad;

    // Horns
    ctx.beginPath();
    ctx.moveTo(46, 52);
    ctx.quadraticCurveTo(24, 34, 34, 18);
    ctx.quadraticCurveTo(42, 34, 54, 44);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(82, 52);
    ctx.quadraticCurveTo(104, 34, 94, 18);
    ctx.quadraticCurveTo(86, 34, 74, 44);
    ctx.closePath();
    ctx.fill();

    // Head & shoulders
    ctx.beginPath();
    ctx.arc(64, 56, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, 108);
    ctx.quadraticCurveTo(64, 72, 96, 108);
    ctx.closePath();
    ctx.fill();

    // Glowing eyes
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(56, 54, 3.5, 0, Math.PI * 2);
    ctx.arc(72, 54, 3.5, 0, Math.PI * 2);
    ctx.fill();
    paintSparkle(ctx, 64, 84, 10, '#fde047');
  }

  return canvas;
}

/** Ornate medieval skeleton key */
export function paintKey(color: 'yellow' | 'blue' | 'red'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const pal = {
    yellow: { hi: '#fef9c3', mid: '#eab308', dark: '#854d0e', glow: 'rgba(250, 204, 21, 0.36)' },
    blue: { hi: '#e0f2fe', mid: '#3b82f6', dark: '#1e3a8a', glow: 'rgba(56, 189, 248, 0.36)' },
    red: { hi: '#fee2e2', mid: '#ef4444', dark: '#7f1d1d', glow: 'rgba(248, 113, 113, 0.36)' },
  }[color];

  drawContactShadow(ctx, 64, 108, 24, 8, 0.45);
  paintRadialGlow(ctx, 64, 62, 42, pal.glow, 'rgba(0,0,0,0)');

  ctx.save();
  ctx.translate(64, 64);
  ctx.rotate(-Math.PI / 6);

  const g = ctx.createLinearGradient(-20, -40, 20, 42);
  g.addColorStop(0, pal.hi);
  g.addColorStop(0.45, pal.mid);
  g.addColorStop(1, pal.dark);

  // Key bow (ring)
  ctx.strokeStyle = g;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, -24, 18, 0, Math.PI * 2);
  ctx.stroke();

  // Inner filigree highlight
  ctx.strokeStyle = pal.hi;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -26, 13, Math.PI, Math.PI * 1.85);
  ctx.stroke();

  // Shaft
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-5, -6, 10, 50, 4);
  ctx.fill();

  // Collar ring
  ctx.fillRect(-9, 0, 18, 6);

  // Key teeth
  ctx.fillRect(4, 22, 14, 7);
  ctx.fillRect(4, 34, 18, 7);

  ctx.restore();
  paintSparkle(ctx, 48, 34, 9);
  return canvas;
}

/** Multi-faceted luminous ruby / sapphire gem */
export function paintGem(color: 'red' | 'blue'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const pal =
    color === 'red'
      ? { top: '#fda4af', left: '#f43f5e', right: '#be123c', core: '#ffe4e6', glow: 'rgba(244, 63, 94, 0.45)' }
      : { top: '#bae6fd', left: '#38bdf8', right: '#0369a1', core: '#f0f9ff', glow: 'rgba(56, 189, 248, 0.45)' };

  drawContactShadow(ctx, 64, 108, 28, 9, 0.48);
  paintRadialGlow(ctx, 64, 62, 48, pal.glow, 'rgba(0,0,0,0)');

  // Outer diamond silhouette
  const pts = [
    [64, 18],
    [100, 62],
    [64, 104],
    [28, 62],
  ];
  // Top-left facet
  ctx.fillStyle = pal.top;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(64, 62);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.closePath();
  ctx.fill();

  // Top-right facet
  ctx.fillStyle = pal.left;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(64, 62);
  ctx.closePath();
  ctx.fill();

  // Bottom-left facet
  ctx.fillStyle = pal.left;
  ctx.beginPath();
  ctx.moveTo(pts[3][0], pts[3][1]);
  ctx.lineTo(64, 62);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.closePath();
  ctx.fill();

  // Bottom-right deep facet
  ctx.fillStyle = pal.right;
  ctx.beginPath();
  ctx.moveTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.lineTo(64, 62);
  ctx.closePath();
  ctx.fill();

  // Inner bright table facet
  ctx.fillStyle = pal.core;
  ctx.globalAlpha = 0.48;
  ctx.beginPath();
  ctx.moveTo(64, 34);
  ctx.lineTo(82, 62);
  ctx.lineTo(64, 86);
  ctx.lineTo(46, 62);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Crisp gold/white rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.closePath();
  ctx.stroke();

  paintSparkle(ctx, 50, 42, 12);
  return canvas;
}

/** Hand-blown glass potion flask */
export function paintPotion(color: 'red' | 'blue'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  const pal =
    color === 'red'
      ? { liq1: '#ff6b7a', liq2: '#b91c1c', glow: 'rgba(239, 68, 68, 0.42)', wide: 30 }
      : { liq1: '#60a5fa', liq2: '#1d4ed8', glow: 'rgba(59, 130, 246, 0.45)', wide: 35 };

  drawContactShadow(ctx, 64, 110, pal.wide, 9, 0.5);
  paintRadialGlow(ctx, 64, 72, 46, pal.glow, 'rgba(0,0,0,0)');

  // Cork stopper
  ctx.fillStyle = '#a16207';
  ctx.beginPath();
  ctx.roundRect(54, 16, 20, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.fillRect(56, 18, 7, 11);

  // Glass neck
  ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.fillRect(52, 29, 24, 18);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(52, 29, 24, 18);

  // Flask bulb
  ctx.beginPath();
  ctx.arc(64, 76, pal.wide, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fill();

  // Glowing liquid inside bulb
  ctx.save();
  ctx.beginPath();
  ctx.arc(64, 76, pal.wide - 3, 0, Math.PI * 2);
  ctx.clip();

  const lg = ctx.createRadialGradient(54, 66, 4, 64, 78, pal.wide);
  lg.addColorStop(0, pal.liq1);
  lg.addColorStop(1, pal.liq2);
  ctx.fillStyle = lg;
  ctx.fillRect(20, 62, 88, 52);

  // Liquid meniscus
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(64, 62, pal.wide - 5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Glass rim & curved highlight
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(64, 76, pal.wide, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(64, 76, pal.wide - 7, Math.PI * 1.1, Math.PI * 1.48);
  ctx.stroke();

  // Neck leather twine
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(50, 41, 28, 5);

  paintSparkle(ctx, 50, 66, 7);
  return canvas;
}

/** Brushed steel Iron Sword */
export function paintSword(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  drawContactShadow(ctx, 64, 108, 30, 9, 0.45);
  paintRadialGlow(ctx, 66, 60, 48, 'rgba(250, 204, 21, 0.3)', 'rgba(0,0,0,0)');

  ctx.save();
  ctx.translate(64, 64);
  ctx.rotate(Math.PI / 4);

  // Steel blade
  const bladeL = ctx.createLinearGradient(-10, -48, 0, 14);
  bladeL.addColorStop(0, '#ffffff');
  bladeL.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bladeL;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-9, -34);
  ctx.lineTo(-8, 16);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();

  const bladeR = ctx.createLinearGradient(0, -48, 10, 14);
  bladeR.addColorStop(0, '#94a3b8');
  bladeR.addColorStop(1, '#475569');
  ctx.fillStyle = bladeR;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(9, -34);
  ctx.lineTo(8, 16);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();

  // Golden crossguard
  const guardG = ctx.createLinearGradient(-22, 14, 22, 24);
  guardG.addColorStop(0, '#fef08a');
  guardG.addColorStop(0.5, '#d97706');
  guardG.addColorStop(1, '#78350f');
  ctx.fillStyle = guardG;
  ctx.beginPath();
  ctx.roundRect(-24, 14, 48, 10, 4);
  ctx.fill();

  // Leather grip
  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(-5, 24, 10, 20);
  // Pommel
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.arc(0, 47, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  paintSparkle(ctx, 88, 34, 11);
  return canvas;
}

/** Medieval heraldic Iron Shield */
export function paintShield(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  drawContactShadow(ctx, 64, 110, 28, 9, 0.5);
  paintRadialGlow(ctx, 64, 62, 46, 'rgba(56, 189, 248, 0.32)', 'rgba(0,0,0,0)');

  const drawShape = (inset: number) => {
    ctx.beginPath();
    ctx.moveTo(24 + inset, 22 + inset);
    ctx.quadraticCurveTo(64, 14 + inset, 104 - inset, 22 + inset);
    ctx.lineTo(100 - inset, 64);
    ctx.quadraticCurveTo(96 - inset, 94 - inset, 64, 108 - inset);
    ctx.quadraticCurveTo(32 + inset, 94 - inset, 28 + inset, 64);
    ctx.closePath();
  };

  // Outer steel rim
  const rimG = ctx.createLinearGradient(24, 20, 104, 108);
  rimG.addColorStop(0, '#f1f5f9');
  rimG.addColorStop(0.5, '#94a3b8');
  rimG.addColorStop(1, '#334155');
  drawShape(0);
  ctx.fillStyle = rimG;
  ctx.fill();

  // Inner cobalt-iron face
  const faceG = ctx.createLinearGradient(30, 24, 96, 98);
  faceG.addColorStop(0, '#38bdf8');
  faceG.addColorStop(0.45, '#1d4ed8');
  faceG.addColorStop(1, '#0f172a');
  drawShape(7);
  ctx.fillStyle = faceG;
  ctx.fill();

  // Gold cross emblem
  ctx.fillStyle = '#facc15';
  ctx.fillRect(60, 32, 8, 60);
  ctx.fillRect(42, 50, 44, 8);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(60, 32, 3, 60);

  paintSparkle(ctx, 46, 36, 9);
  return canvas;
}

/** Golden Astrolabe Wind Compass */
export function paintCompass(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  drawContactShadow(ctx, 64, 108, 28, 9, 0.45);
  paintRadialGlow(ctx, 64, 62, 46, 'rgba(56, 189, 248, 0.42)', 'rgba(250, 204, 21, 0.14)');

  // Outer gold bezel
  const g = ctx.createLinearGradient(24, 22, 104, 102);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.5, '#d97706');
  g.addColorStop(1, '#78350f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.fill();

  // Deep arcane dial
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.fill();

  // Compass rose star
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(64, 36);
  ctx.lineTo(72, 64);
  ctx.lineTo(64, 92);
  ctx.lineTo(56, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(36, 64);
  ctx.lineTo(64, 57);
  ctx.lineTo(92, 64);
  ctx.lineTo(64, 71);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 5, 0, Math.PI * 2);
  ctx.fill();
  paintSparkle(ctx, 48, 40, 8);
  return canvas;
}

/** Leather-bound Adventurer's Notepad / Bestiary Book */
export function paintBook(variant: 'notepad' | 'book'): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  drawContactShadow(ctx, 64, 108, 28, 9, 0.48);

  const cover1 = variant === 'book' ? '#7e22ce' : '#92400e';
  const cover2 = variant === 'book' ? '#3b0764' : '#451a03';

  // Pages edge
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(32, 24, 68, 82, 6);
  ctx.fill();

  // Leather cover
  const g = ctx.createLinearGradient(26, 20, 94, 102);
  g.addColorStop(0, cover1);
  g.addColorStop(1, cover2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(26, 20, 68, 82, 7);
  ctx.fill();

  // Spine & gold corners
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(26, 20, 12, 82);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 26, 56, 70);

  // Emblem
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(62, 60, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cover2;
  ctx.beginPath();
  ctx.arc(62, 60, 6, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/** Arcane lightning strike for 3F Demon King ambush */
export function paintAttackFx(): HTMLCanvasElement {
  const { canvas, ctx } = makeHdCanvas();
  paintRadialGlow(ctx, 64, 64, 58, 'rgba(250, 204, 21, 0.85)', 'rgba(244, 63, 94, 0.35)');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(86, 12);
  ctx.lineTo(52, 54);
  ctx.lineTo(74, 60);
  ctx.lineTo(38, 114);
  ctx.stroke();
  return canvas;
}
