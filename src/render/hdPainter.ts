/**
 * Cohesive 128x128 Dark Fantasy Hand-Painted (Painterly) Asset Generator.
 * Every tile, item, NPC, monster, and hero frame shares:
 * - Unified top-left warm torchlight (#ffdca8) & bottom-right cool shadow (#0c101b)
 * - Soft grounded contact shadows
 * - Organic brushwork shading & subtle canvas grain so characters blend naturally with the dungeon
 * - Faithful original Classic 50F silhouettes and color coding for instant recognition
 */

export const HD_SIZE = 128;

function makeCanvas(w = HD_SIZE, h = HD_SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  return [c, ctx];
}

// Deterministic pseudo-random helper so painterly grain is consistent every run
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function applyPainterlyGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  strength = 0.045,
): void {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 240; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rw = 3 + rand() * 12;
    const rh = 1.5 + rand() * 5;
    const angle = (rand() - 0.5) * 1.4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,238,210,${strength})` : `rgba(8,10,18,${strength * 1.25})`;
    ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
    ctx.restore();
  }
  ctx.restore();
}

function drawContactShadow(ctx: CanvasRenderingContext2D, cx = 64, cy = 108, rx = 34, ry = 11): void {
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
  g.addColorStop(0, 'rgba(6, 7, 12, 0.72)');
  g.addColorStop(0.65, 'rgba(6, 7, 12, 0.35)');
  g.addColorStop(1, 'rgba(6, 7, 12, 0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintFloor(variant: 0 | 1): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const rand = mulberry32(variant === 0 ? 101 : 202);

  // Base warm-slate dungeon stone
  const bg = ctx.createLinearGradient(0, 0, 128, 128);
  bg.addColorStop(0, variant === 0 ? '#27242c' : '#242229');
  bg.addColorStop(1, variant === 0 ? '#1b1920' : '#18161d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);

  // Hand-hewn flagstones (2x2 uneven slabs)
  const slabs =
    variant === 0
      ? [
          [3, 3, 59, 60],
          [66, 3, 59, 56],
          [3, 67, 55, 58],
          [62, 63, 63, 62],
        ]
      : [
          [3, 3, 64, 57],
          [71, 3, 54, 62],
          [3, 64, 60, 61],
          [67, 69, 58, 56],
        ];

  for (const [x, y, w, h] of slabs) {
    const shade = (rand() - 0.5) * 10;
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, `rgb(${44 + shade}, ${40 + shade}, ${49 + shade})`);
    g.addColorStop(1, `rgb(${29 + shade}, ${26 + shade}, ${34 + shade})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();

    // Subtle warm top-left bevel
    ctx.strokeStyle = 'rgba(255, 224, 185, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + h - 4);
    ctx.lineTo(x + 3, y + 3);
    ctx.lineTo(x + w - 4, y + 3);
    ctx.stroke();

    // Cool bottom-right edge
    ctx.strokeStyle = 'rgba(5, 6, 12, 0.48)';
    ctx.beginPath();
    ctx.moveTo(x + w - 2, y + 4);
    ctx.lineTo(x + w - 2, y + h - 2);
    ctx.lineTo(x + 4, y + h - 2);
    ctx.stroke();
  }

  // Subtle stone hairline crack
  ctx.strokeStyle = 'rgba(10, 9, 15, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(22 + variant * 40, 26);
  ctx.lineTo(36 + variant * 35, 38);
  ctx.lineTo(30 + variant * 38, 52);
  ctx.stroke();

  applyPainterlyGrain(ctx, 128, 128, variant === 0 ? 11 : 22, 0.04);
  return c;
}

function paintWall(hidden: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const rand = mulberry32(hidden ? 309 : 303);

  // Dark mortar base
  ctx.fillStyle = '#141219';
  ctx.fillRect(0, 0, 128, 128);

  // 3 courses of beveled dungeon masonry
  const rows = [
    [
      [2, 2, 60, 38],
      [66, 2, 60, 38],
    ],
    [
      [2, 44, 34, 38],
      [40, 44, 52, 38],
      [96, 44, 30, 38],
    ],
    [
      [2, 86, 56, 40],
      [62, 86, 64, 40],
    ],
  ];

  for (const row of rows) {
    for (const [x, y, w, h] of row) {
      const tint = (rand() - 0.5) * 14;
      const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
      g.addColorStop(0, `rgb(${94 + tint}, ${88 + tint}, ${98 + tint})`);
      g.addColorStop(0.55, `rgb(${68 + tint}, ${63 + tint}, ${74 + tint})`);
      g.addColorStop(1, `rgb(${44 + tint}, ${40 + tint}, ${50 + tint})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 4);
      ctx.fill();

      // Top torchlight rim
      ctx.fillStyle = 'rgba(255, 224, 180, 0.14)';
      ctx.fillRect(x + 3, y + 2, w - 6, 4);

      // Deep bottom bevel
      ctx.fillStyle = 'rgba(10, 8, 15, 0.45)';
      ctx.fillRect(x + 2, y + h - 5, w - 4, 4);
    }
  }

  // Subtle moss/weathering patch
  ctx.fillStyle = 'rgba(72, 96, 68, 0.16)';
  ctx.beginPath();
  ctx.ellipse(26, 84, 14, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  if (hidden) {
    // Very faint hairline seam for observant players
    ctx.strokeStyle = 'rgba(12, 10, 18, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(58, 44);
    ctx.lineTo(66, 64);
    ctx.lineTo(60, 84);
    ctx.stroke();
  }

  applyPainterlyGrain(ctx, 128, 128, 333, 0.055);
  return c;
}

function paintDoorSheet(
  mainColor: string,
  lightColor: string,
  darkColor: string,
  accentColor: string,
): HTMLCanvasElement {
  // 128 x 512 vertical 4-frame opening animation sheet
  const [c, ctx] = makeCanvas(128, 512);

  for (let frame = 0; frame < 4; frame++) {
    const oy = frame * 128;
    const split = frame * 16; // leaves slide apart smoothly

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, oy, 128, 128);
    ctx.clip();

    // Stone archway frame
    const frameGrad = ctx.createLinearGradient(0, oy, 128, oy + 128);
    frameGrad.addColorStop(0, '#5a5360');
    frameGrad.addColorStop(1, '#26222c');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, oy, 128, 128);

    // Inner dark doorway void
    ctx.fillStyle = '#0c0a12';
    ctx.fillRect(14, oy + 12, 100, 112);

    // Left & right door leaves
    const leafW = Math.max(0, 50 - split);
    if (leafW > 0) {
      for (const side of [0, 1]) {
        const lx = side === 0 ? 14 : 114 - leafW;
        const g = ctx.createLinearGradient(lx, oy + 12, lx + leafW, oy + 124);
        g.addColorStop(0, lightColor);
        g.addColorStop(0.45, mainColor);
        g.addColorStop(1, darkColor);
        ctx.fillStyle = g;
        ctx.fillRect(lx, oy + 12, leafW, 112);

        // Wood/metal plank seams
        ctx.strokeStyle = 'rgba(15, 10, 8, 0.38)';
        ctx.lineWidth = 2;
        ctx.strokeRect(lx + 1, oy + 13, leafW - 2, 110);

        // Horizontal forged iron bands
        ctx.fillStyle = '#25212c';
        ctx.fillRect(lx, oy + 32, leafW, 8);
        ctx.fillRect(lx, oy + 92, leafW, 8);

        // Rivets
        ctx.fillStyle = accentColor;
        if (leafW > 14) {
          ctx.beginPath();
          ctx.arc(lx + 8, oy + 36, 2.4, 0, Math.PI * 2);
          ctx.arc(lx + 8, oy + 96, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Central keyhole crest when closed/slightly open
      if (frame === 0) {
        ctx.fillStyle = '#1b1622';
        ctx.beginPath();
        ctx.arc(64, oy + 66, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(64, oy + 63, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(61, oy + 65);
        ctx.lineTo(67, oy + 65);
        ctx.lineTo(69, oy + 74);
        ctx.lineTo(59, oy + 74);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }

  applyPainterlyGrain(ctx, 128, 512, 404, 0.04);
  return c;
}

function paintIronRail(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  // Heavy iron portcullis gate
  ctx.fillStyle = 'rgba(10, 12, 18, 0.52)';
  ctx.fillRect(6, 6, 116, 116);

  // Horizontal crossbars
  for (const y of [16, 60, 104]) {
    const g = ctx.createLinearGradient(0, y, 0, y + 10);
    g.addColorStop(0, '#8d96a8');
    g.addColorStop(0.5, '#474f5e');
    g.addColorStop(1, '#1e222b');
    ctx.fillStyle = g;
    ctx.fillRect(6, y, 116, 10);
  }

  // Vertical forged bars
  for (const x of [16, 40, 64, 88, 112]) {
    const g = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
    g.addColorStop(0, '#a3adc2');
    g.addColorStop(0.5, '#4c5566');
    g.addColorStop(1, '#1c2029');
    ctx.fillStyle = g;
    ctx.fillRect(x - 5, 6, 10, 116);
  }

  applyPainterlyGrain(ctx, 128, 128, 411, 0.04);
  return c;
}

function paintStairs(up: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  // Stone stairwell pit
  ctx.fillStyle = up ? '#171520' : '#0b0a10';
  ctx.beginPath();
  ctx.roundRect(8, 8, 112, 112, 6);
  ctx.fill();
  ctx.strokeStyle = up ? '#c9a654' : '#534d5e';
  ctx.lineWidth = 3;
  ctx.stroke();

  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const y = 16 + i * 16;
    const x = up ? 16 + i * 11 : 16;
    const w = up ? 96 - i * 11 : 96 - (steps - 1 - i) * 10;
    const brightness = up ? 135 - t * 65 : 55 + t * 55;
    const warm = up ? 22 : 4;
    const g = ctx.createLinearGradient(x, y, x, y + 15);
    g.addColorStop(0, `rgb(${brightness + warm}, ${brightness + warm * 0.6}, ${brightness - 5})`);
    g.addColorStop(1, `rgb(${brightness * 0.55}, ${brightness * 0.52}, ${brightness * 0.6})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x, y + 13, w, 3);
  }

  if (up) {
    // Warm golden light spilling from upper floor
    const glow = ctx.createRadialGradient(96, 26, 6, 84, 38, 76);
    glow.addColorStop(0, 'rgba(255, 224, 140, 0.45)');
    glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(8, 8, 112, 112);
  }

  applyPainterlyGrain(ctx, 128, 128, up ? 501 : 502, 0.04);
  return c;
}

function paintShopTile(part: 'left' | 'center' | 'right'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  // Dark marble dais base
  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, '#2a2238');
  bg.addColorStop(1, '#14101d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);

  // Gold filigree trim top & bottom
  ctx.fillStyle = '#c89b3c';
  ctx.fillRect(0, 6, 128, 6);
  ctx.fillRect(0, 116, 128, 6);
  ctx.fillStyle = '#f6dc8d';
  ctx.fillRect(0, 7, 128, 2);

  if (part === 'left' || part === 'right') {
    const cx = part === 'left' ? 76 : 52;
    // Brazier pillar with burning purple-gold flame
    const pil = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
    pil.addColorStop(0, '#786c85');
    pil.addColorStop(0.5, '#463d52');
    pil.addColorStop(1, '#221c29');
    ctx.fillStyle = pil;
    ctx.fillRect(cx - 18, 44, 36, 70);

    // Flame glow
    const fg = ctx.createRadialGradient(cx, 36, 4, cx, 36, 36);
    fg.addColorStop(0, 'rgba(255, 226, 140, 0.95)');
    fg.addColorStop(0.45, 'rgba(192, 102, 255, 0.55)');
    fg.addColorStop(1, 'rgba(120, 40, 200, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx, 36, 36, 0, Math.PI * 2);
    ctx.fill();

    // Flame tongue
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(cx, 14);
    ctx.quadraticCurveTo(cx + 14, 34, cx, 46);
    ctx.quadraticCurveTo(cx - 14, 34, cx, 14);
    ctx.fill();
  } else {
    // Center Greed God hooded idol & glowing arcane orb
    const aura = ctx.createRadialGradient(64, 58, 8, 64, 58, 56);
    aura.addColorStop(0, 'rgba(192, 132, 252, 0.55)');
    aura.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 128, 128);

    // Hooded cloak silhouette
    const cloak = ctx.createLinearGradient(32, 18, 96, 114);
    cloak.addColorStop(0, '#6d28d9');
    cloak.addColorStop(0.5, '#3b1764');
    cloak.addColorStop(1, '#1a0b2e');
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(64, 16);
    ctx.quadraticCurveTo(100, 32, 102, 112);
    ctx.lineTo(26, 112);
    ctx.quadraticCurveTo(28, 32, 64, 16);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Shadowed hood face + glowing golden eyes
    ctx.fillStyle = '#090512';
    ctx.beginPath();
    ctx.ellipse(64, 52, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(56, 52, 3.5, 0, Math.PI * 2);
    ctx.arc(72, 52, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Golden altar table & coins
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.roundRect(30, 86, 68, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(36, 89, 56, 4);
  }

  applyPainterlyGrain(ctx, 128, 128, 510, 0.045);
  return c;
}

function paintKey(main: string, light: string, dark: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 106, 26, 8);

  ctx.save();
  ctx.translate(64, 62);
  ctx.rotate(-0.45);

  const metal = ctx.createLinearGradient(-24, -40, 24, 40);
  metal.addColorStop(0, light);
  metal.addColorStop(0.45, main);
  metal.addColorStop(1, dark);

  // Ornate bow ring
  ctx.strokeStyle = metal;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, -24, 17, 0, Math.PI * 2);
  ctx.stroke();

  // Inner filigree highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -26, 17, Math.PI * 1.0, Math.PI * 1.8);
  ctx.stroke();

  // Shaft
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.roundRect(-5.5, -8, 11, 52, 4);
  ctx.fill();

  // Key teeth
  ctx.fillRect(4, 22, 15, 8);
  ctx.fillRect(4, 34, 11, 7);

  // Specular glint
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(-10, -32, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  applyPainterlyGrain(ctx, 128, 128, 601, 0.035);
  return c;
}

function paintGem(main: string, light: string, dark: string, glow: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 28, 9);

  // Outer arcane glow
  const gg = ctx.createRadialGradient(64, 62, 8, 64, 62, 52);
  gg.addColorStop(0, glow);
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(0, 0, 128, 128);

  // Faceted diamond crystal
  const pts: Array<[number, number]> = [
    [64, 18],
    [100, 56],
    [64, 104],
    [28, 56],
  ];
  const base = ctx.createLinearGradient(28, 18, 100, 104);
  base.addColorStop(0, light);
  base.addColorStop(0.5, main);
  base.addColorStop(1, dark);

  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();

  // Inner facet planes
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(48, 54);
  ctx.lineTo(64, 42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(64, 42);
  ctx.lineTo(82, 56);
  ctx.lineTo(64, 78);
  ctx.lineTo(48, 56);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(100, 56);
  ctx.lineTo(64, 104);
  ctx.lineTo(28, 56);
  ctx.closePath();
  ctx.stroke();

  // Star sparkle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(54, 40, 4, 0, Math.PI * 2);
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 602, 0.03);
  return c;
}

function paintPotion(liquid: string, light: string, dark: string, large: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 110, large ? 34 : 28, 10);

  // Subtle glow
  const glow = ctx.createRadialGradient(64, 76, 8, 64, 76, 48);
  glow.addColorStop(0, `${liquid}66`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Cork stopper
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(53, 18, 22, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.fillRect(55, 20, 8, 10);

  // Glass bottle neck
  ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
  ctx.fillRect(51, 32, 26, 16);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
  ctx.beginPath();
  ctx.roundRect(46, 30, 36, 7, 3);
  ctx.fill();

  // Round flask body
  const r = large ? 36 : 30;
  const cy = large ? 76 : 78;
  const g = ctx.createRadialGradient(52, cy - 12, 6, 64, cy, r);
  g.addColorStop(0, light);
  g.addColorStop(0.5, liquid);
  g.addColorStop(1, dark);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Glass rim & highlight arc
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(64, cy, r - 9, Math.PI * 1.1, Math.PI * 1.48);
  ctx.stroke();

  applyPainterlyGrain(ctx, 128, 128, large ? 604 : 603, 0.03);
  return c;
}

function paintCompass(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 32, 9);

  const brass = ctx.createLinearGradient(24, 24, 104, 104);
  brass.addColorStop(0, '#fef08a');
  brass.addColorStop(0.5, '#d4af37');
  brass.addColorStop(1, '#713f12');

  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.fill();

  // Deep arcane dial face
  const face = ctx.createRadialGradient(58, 56, 4, 64, 64, 30);
  face.addColorStop(0, '#1e3a5f');
  face.addColorStop(1, '#0c1626');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.fill();

  // Compass star needle
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(64, 36);
  ctx.lineTo(72, 64);
  ctx.lineTo(64, 92);
  ctx.lineTo(56, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(64, 36);
  ctx.lineTo(71, 64);
  ctx.lineTo(57, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(64, 64, 5, 0, Math.PI * 2);
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 605, 0.035);
  return c;
}

function paintNotepad(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 30, 9);

  // Leather journal cover
  const cov = ctx.createLinearGradient(30, 20, 98, 108);
  cov.addColorStop(0, '#9a5b32');
  cov.addColorStop(1, '#4a2511');
  ctx.fillStyle = cov;
  ctx.beginPath();
  ctx.roundRect(30, 22, 68, 82, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Parchment page edge
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(36, 96, 56, 6);

  // Gold bookmark & emblem
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(64, 56, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2511';
  ctx.beginPath();
  ctx.arc(64, 56, 6, 0, Math.PI * 2);
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 606, 0.04);
  return c;
}

function paintIronSword(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 30, 9);

  ctx.save();
  ctx.translate(64, 64);
  ctx.rotate(0.75);

  // Blade
  const blade = ctx.createLinearGradient(-10, -52, 10, 20);
  blade.addColorStop(0, '#ffffff');
  blade.addColorStop(0.5, '#cbd5e1');
  blade.addColorStop(1, '#64748b');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(10, -34);
  ctx.lineTo(8, 18);
  ctx.lineTo(-8, 18);
  ctx.lineTo(-10, -34);
  ctx.closePath();
  ctx.fill();

  // Fuller ridge
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 14);
  ctx.stroke();

  // Gold crossguard
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.roundRect(-24, 14, 48, 10, 4);
  ctx.fill();

  // Grip & pommel
  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(-5, 24, 10, 22);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 48, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  applyPainterlyGrain(ctx, 128, 128, 607, 0.035);
  return c;
}

function paintIronShield(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 110, 32, 9);

  // Heater shield silhouette
  const body = ctx.createLinearGradient(24, 20, 104, 108);
  body.addColorStop(0, '#38bdf8');
  body.addColorStop(0.5, '#1d4ed8');
  body.addColorStop(1, '#1e293b');

  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(102, 30);
  ctx.lineTo(96, 74);
  ctx.quadraticCurveTo(88, 98, 64, 110);
  ctx.quadraticCurveTo(40, 98, 32, 74);
  ctx.lineTo(26, 30);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();

  // Steel rim
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Golden heraldic cross
  ctx.fillStyle = '#facc15';
  ctx.fillRect(59, 34, 10, 56);
  ctx.fillRect(40, 52, 48, 10);

  applyPainterlyGrain(ctx, 128, 128, 608, 0.035);
  return c;
}

function paintSlime(main: string, light: string, dark: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 106, 40, 12);

  // Translucent jelly dome
  const g = ctx.createRadialGradient(48, 52, 8, 64, 72, 48);
  g.addColorStop(0, light);
  g.addColorStop(0.55, main);
  g.addColorStop(1, dark);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(22, 86);
  ctx.bezierCurveTo(20, 42, 42, 28, 64, 28);
  ctx.bezierCurveTo(86, 28, 108, 42, 106, 86);
  ctx.bezierCurveTo(106, 104, 88, 108, 64, 108);
  ctx.bezierCurveTo(40, 108, 22, 104, 22, 86);
  ctx.closePath();
  ctx.fill();

  // Rim highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Glossy liquid reflection
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.beginPath();
  ctx.ellipse(45, 48, 12, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Expressive dark eyes with tiny gleam
  for (const ex of [48, 80]) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(ex, 72, 6.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2, 68, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  applyPainterlyGrain(ctx, 128, 128, 701, 0.03);
  return c;
}

function paintBat(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 30, 8);

  // Leathery outstretched wings
  const wing = ctx.createLinearGradient(12, 32, 116, 88);
  wing.addColorStop(0, '#7c3aed');
  wing.addColorStop(0.5, '#4c1d95');
  wing.addColorStop(1, '#1e1038');

  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(64, 56);
  ctx.quadraticCurveTo(36, 22, 10, 36);
  ctx.quadraticCurveTo(22, 64, 16, 84);
  ctx.quadraticCurveTo(34, 72, 46, 82);
  ctx.quadraticCurveTo(56, 72, 64, 76);
  ctx.quadraticCurveTo(72, 72, 82, 82);
  ctx.quadraticCurveTo(94, 72, 112, 84);
  ctx.quadraticCurveTo(106, 64, 118, 36);
  ctx.quadraticCurveTo(92, 22, 64, 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Furry torso & ears
  ctx.fillStyle = '#2e1065';
  ctx.beginPath();
  ctx.ellipse(64, 62, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(50, 46);
  ctx.lineTo(44, 24);
  ctx.lineTo(60, 42);
  ctx.moveTo(78, 46);
  ctx.lineTo(84, 24);
  ctx.lineTo(68, 42);
  ctx.fill();

  // Glowing crimson eyes & fangs
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(57, 58, 3.8, 0, Math.PI * 2);
  ctx.arc(71, 58, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(57, 68);
  ctx.lineTo(60, 75);
  ctx.lineTo(62, 68);
  ctx.moveTo(66, 68);
  ctx.lineTo(68, 75);
  ctx.lineTo(71, 68);
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 702, 0.04);
  return c;
}

function paintWizard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 34, 10);

  // Robe body
  const robe = ctx.createLinearGradient(34, 34, 94, 110);
  robe.addColorStop(0, '#2563eb');
  robe.addColorStop(0.55, '#1e3a8a');
  robe.addColorStop(1, '#0f172a');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.quadraticCurveTo(92, 42, 96, 108);
  ctx.lineTo(32, 108);
  ctx.quadraticCurveTo(36, 42, 64, 14);
  ctx.fill();
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Gold robe trim
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(60, 66, 8, 42);

  // Pointed wizard hat brim
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.ellipse(64, 42, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shadowed face + glowing cyan eyes
  ctx.fillStyle = '#090d1a';
  ctx.beginPath();
  ctx.ellipse(64, 54, 15, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(58, 54, 3.2, 0, Math.PI * 2);
  ctx.arc(70, 54, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Arcane staff & glowing orb
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(100, 34);
  ctx.lineTo(98, 108);
  ctx.stroke();

  const orb = ctx.createRadialGradient(100, 32, 2, 100, 32, 18);
  orb.addColorStop(0, '#ffffff');
  orb.addColorStop(0.4, '#38bdf8');
  orb.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(100, 32, 18, 0, Math.PI * 2);
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 703, 0.045);
  return c;
}

function paintSkeleton(variant: 'basic' | 'soldier' | 'captain'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 34, 10);

  if (variant === 'captain') {
    // Tattered crimson boss cloak
    const cloak = ctx.createLinearGradient(26, 46, 102, 112);
    cloak.addColorStop(0, '#dc2626');
    cloak.addColorStop(1, '#450a0a');
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(36, 52);
    ctx.lineTo(92, 52);
    ctx.lineTo(104, 108);
    ctx.lineTo(24, 108);
    ctx.closePath();
    ctx.fill();
  }

  // Bone ribcage & spine
  const bone = ctx.createLinearGradient(44, 52, 84, 106);
  bone.addColorStop(0, '#f8fafc');
  bone.addColorStop(0.6, '#cbd5e1');
  bone.addColorStop(1, '#64748b');
  ctx.fillStyle = bone;
  ctx.fillRect(60, 56, 8, 34);
  for (const ry of [60, 69, 78]) {
    ctx.beginPath();
    ctx.roundRect(46, ry, 36, 5, 3);
    ctx.fill();
  }
  // Legs
  ctx.fillRect(50, 88, 8, 20);
  ctx.fillRect(70, 88, 8, 20);

  // Skull
  const skull = ctx.createRadialGradient(56, 30, 6, 64, 38, 26);
  skull.addColorStop(0, '#ffffff');
  skull.addColorStop(0.7, '#cbd5e1');
  skull.addColorStop(1, '#64748b');
  ctx.fillStyle = skull;
  ctx.beginPath();
  ctx.arc(64, 36, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(52, 48, 24, 10);

  // Eye sockets
  ctx.fillStyle = variant === 'captain' ? '#f43f5e' : '#0f172a';
  ctx.beginPath();
  ctx.ellipse(56, 38, 5, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(72, 38, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'captain') {
    // Golden boss crown
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(44, 22);
    ctx.lineTo(48, 8);
    ctx.lineTo(56, 17);
    ctx.lineTo(64, 5);
    ctx.lineTo(72, 17);
    ctx.lineTo(80, 8);
    ctx.lineTo(84, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (variant === 'soldier' || variant === 'captain') {
    // Blade in right hand
    ctx.strokeStyle = variant === 'captain' ? '#fde047' : '#e2e8f0';
    ctx.lineWidth = variant === 'captain' ? 7 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 26);
    ctx.lineTo(88, 84);
    ctx.stroke();
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(78, 72, 22, 6);
  }

  applyPainterlyGrain(ctx, 128, 128, 704, 0.045);
  return c;
}

function paintGuard(tier: 'primary' | 'intermediate' | 'magic'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 36, 10);

  const colors =
    tier === 'primary'
      ? { armor1: '#e2e8f0', armor2: '#64748b', trim: '#f59e0b', plume: '#ef4444' }
      : tier === 'intermediate'
        ? { armor1: '#fde68a', armor2: '#92400e', trim: '#38bdf8', plume: '#2563eb' }
        : { armor1: '#c084fc', armor2: '#3b0764', trim: '#facc15', plume: '#f43f5e' };

  // Plume
  ctx.fillStyle = colors.plume;
  ctx.beginPath();
  ctx.ellipse(64, 16, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Armored torso & pauldrons
  const plate = ctx.createLinearGradient(28, 44, 100, 108);
  plate.addColorStop(0, colors.armor1);
  plate.addColorStop(1, colors.armor2);
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.roundRect(34, 48, 60, 56, 14);
  ctx.fill();
  ctx.strokeStyle = colors.trim;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Visored knight helm
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.arc(64, 36, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(48, 34, 32, 7);
  if (tier === 'magic') {
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(54, 36, 6, 3);
    ctx.fillRect(68, 36, 6, 3);
  }

  // Halberd / Lance
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(104, 16);
  ctx.lineTo(104, 108);
  ctx.stroke();
  ctx.fillStyle = colors.trim;
  ctx.beginPath();
  ctx.moveTo(104, 10);
  ctx.lineTo(116, 30);
  ctx.lineTo(104, 38);
  ctx.lineTo(94, 30);
  ctx.closePath();
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 705, 0.045);
  return c;
}

function paintDemonKing(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 110, 44, 12);

  // Crimson dark aura
  const aura = ctx.createRadialGradient(64, 58, 10, 64, 58, 60);
  aura.addColorStop(0, 'rgba(239, 68, 68, 0.48)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 128, 128);

  // Sweeping obsidian & crimson mantle
  const cape = ctx.createLinearGradient(20, 36, 108, 114);
  cape.addColorStop(0, '#991b1b');
  cape.addColorStop(0.5, '#3f0d12');
  cape.addColorStop(1, '#12060c');
  ctx.fillStyle = cape;
  ctx.beginPath();
  ctx.moveTo(64, 32);
  ctx.lineTo(110, 56);
  ctx.lineTo(104, 112);
  ctx.lineTo(24, 112);
  ctx.lineTo(18, 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Curved demon horns
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 32);
  ctx.quadraticCurveTo(26, 20, 30, 8);
  ctx.moveTo(82, 32);
  ctx.quadraticCurveTo(102, 20, 98, 8);
  ctx.stroke();

  // Horned dark helm / visage
  const head = ctx.createRadialGradient(58, 36, 4, 64, 42, 24);
  head.addColorStop(0, '#451a1a');
  head.addColorStop(1, '#14080e');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(64, 42, 21, 0, Math.PI * 2);
  ctx.fill();

  // Burning golden-red eyes
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(49, 40);
  ctx.lineTo(60, 44);
  ctx.lineTo(52, 47);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(79, 40);
  ctx.lineTo(68, 44);
  ctx.lineTo(76, 47);
  ctx.closePath();
  ctx.fill();

  // Golden breastplate sigil
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.moveTo(64, 62);
  ctx.lineTo(78, 78);
  ctx.lineTo(64, 96);
  ctx.lineTo(50, 78);
  ctx.closePath();
  ctx.fill();

  applyPainterlyGrain(ctx, 128, 128, 706, 0.045);
  return c;
}

function paintNpc(role: 'thief' | 'wise' | 'business'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  drawContactShadow(ctx, 64, 108, 32, 10);

  const pal =
    role === 'thief'
      ? { cloak1: '#9333ea', cloak2: '#3b0764', trim: '#e9d5ff' }
      : role === 'wise'
        ? { cloak1: '#64748b', cloak2: '#1e293b', trim: '#e2e8f0' }
        : { cloak1: '#d97706', cloak2: '#78350f', trim: '#fde047' };

  // Cloak
  const g = ctx.createLinearGradient(34, 42, 94, 108);
  g.addColorStop(0, pal.cloak1);
  g.addColorStop(1, pal.cloak2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(36, 52, 56, 56, 16);
  ctx.fill();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Head
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(64, 38, 18, 0, Math.PI * 2);
  ctx.fill();

  if (role === 'thief') {
    // Hood
    ctx.fillStyle = pal.cloak1;
    ctx.beginPath();
    ctx.arc(64, 34, 21, Math.PI, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(57, 40, 3, 0, Math.PI * 2);
    ctx.arc(71, 40, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 'wise') {
    // White hair & long beard
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(64, 30, 19, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(48, 44);
    ctx.quadraticCurveTo(64, 82, 80, 44);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(57, 38, 2.5, 0, Math.PI * 2);
    ctx.arc(71, 38, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Merchant beret & gold coin pouch
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(64, 24, 22, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(57, 39, 2.8, 0, Math.PI * 2);
    ctx.arc(71, 39, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(82, 82, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  applyPainterlyGrain(ctx, 128, 128, 707, 0.04);
  return c;
}

function paintHeroSheet(): HTMLCanvasElement {
  // 512 x 512 sheet: 4 cols (walk frames) x 4 rows (down, left, right, up), 128x128 each
  const [c, ctx] = makeCanvas(512, 512);
  const dirs = ['down', 'left', 'right', 'up'] as const;

  for (let r = 0; r < 4; r++) {
    const dir = dirs[r];
    for (let col = 0; col < 4; col++) {
      const ox = col * 128;
      const oy = r * 128;
      const stride = col === 1 ? -5 : col === 3 ? 5 : 0;
      const bob = col === 1 || col === 3 ? -3 : 0;

      ctx.save();
      ctx.translate(ox, oy);
      drawContactShadow(ctx, 64, 108, 32, 10);

      // Legs
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(48, 86 + stride, 11, 22, 4);
      ctx.roundRect(69, 86 - stride, 11, 22, 4);
      ctx.fill();

      // Flowing cobalt cloak
      const cloak = ctx.createLinearGradient(34, 48, 94, 102);
      cloak.addColorStop(0, '#2563eb');
      cloak.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = cloak;
      ctx.beginPath();
      ctx.roundRect(36, 52 + bob, 56, 46, 12);
      ctx.fill();

      // Silver breastplate
      const armor = ctx.createLinearGradient(42, 50 + bob, 86, 92 + bob);
      armor.addColorStop(0, '#f8fafc');
      armor.addColorStop(0.6, '#cbd5e1');
      armor.addColorStop(1, '#64748b');
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.roundRect(44, 52 + bob, 40, 38, 8);
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Knight helmet + cyan plume
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(64, 15 + bob, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.arc(64, 34 + bob, 19, 0, Math.PI * 2);
      ctx.fill();

      if (dir !== 'up') {
        // Face opening
        const fx = dir === 'left' ? 56 : dir === 'right' ? 72 : 64;
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.ellipse(fx, 38 + bob, 12, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        if (dir === 'down') {
          ctx.beginPath();
          ctx.arc(59, 38 + bob, 2.6, 0, Math.PI * 2);
          ctx.arc(69, 38 + bob, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(fx + (dir === 'left' ? -3 : 3), 38 + bob, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shield & sword side accents
      if (dir === 'down' || dir === 'right') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(26, 58 + bob, 16, 26, 6);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (dir === 'down' || dir === 'left' || dir === 'up') {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(94, 44 + bob);
        ctx.lineTo(94, 84 + bob);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(86, 74 + bob, 16, 5);
      }

      ctx.restore();
    }
  }

  applyPainterlyGrain(ctx, 512, 512, 777, 0.035);
  return c;
}

function paintHeroPortrait(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const sheet = paintHeroSheet();
  ctx.drawImage(sheet, 0, 0, 128, 128, 0, 0, 128, 128);
  return c;
}

function paintAttackEffect(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 56);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.4, 'rgba(250, 204, 21, 0.75)');
  g.addColorStop(0.75, 'rgba(239, 68, 68, 0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(106, 106);
  ctx.moveTo(106, 22);
  ctx.lineTo(22, 106);
  ctx.stroke();
  return c;
}

export function buildAllHdSprites(): Record<string, HTMLCanvasElement> {
  return {
    floor_0: paintFloor(0),
    floor_1: paintFloor(1),
    wall: paintWall(false),
    wall_hidden: paintWall(true),
    door_yellow: paintDoorSheet('#c89228', '#f5d27a', '#6b470c', '#fde68a'),
    door_blue: paintDoorSheet('#2864b8', '#7bb3f8', '#153166', '#bae6fd'),
    door_red: paintDoorSheet('#b82834', '#f87b88', '#61121a', '#fecaca'),
    door_green: paintDoorSheet('#238c56', '#72e0a5', '#10452a', '#bbf7d0'),
    door_rail: paintIronRail(),
    stairs_up: paintStairs(true),
    stairs_down: paintStairs(false),
    shop_left: paintShopTile('left'),
    shop_center: paintShopTile('center'),
    shop_right: paintShopTile('right'),
    key_yellow: paintKey('#eab308', '#fef08a', '#854d0e'),
    key_blue: paintKey('#3b82f6', '#bfdbfe', '#1e3a8a'),
    key_red: paintKey('#ef4444', '#fecaca', '#7f1d1d'),
    gem_red: paintGem('#e11d48', '#fda4af', '#881337', 'rgba(244,63,94,0.42)'),
    gem_blue: paintGem('#0284c7', '#bae6fd', '#0c4a6e', 'rgba(56,189,248,0.42)'),
    potion_red: paintPotion('#dc2626', '#fca5a5', '#7f1d1d', false),
    potion_blue: paintPotion('#2563eb', '#93c5fd', '#1e3a8a', true),
    compass: paintCompass(),
    notepad: paintNotepad(),
    sword_iron: paintIronSword(),
    shield_iron: paintIronShield(),
    monster01: paintSlime('#22c55e', '#bbf7d0', '#14532d'),
    monster02: paintSlime('#ef4444', '#fecaca', '#7f1d1d'),
    monster03: paintBat(),
    monster04: paintWizard(),
    monster05: paintSkeleton('basic'),
    monster06: paintSkeleton('soldier'),
    monster07: paintGuard('primary'),
    monster08: paintSkeleton('captain'),
    monster21: paintGuard('intermediate'),
    monster31: paintGuard('magic'),
    monster33: paintDemonKing(),
    thief: paintNpc('thief'),
    wise: paintNpc('wise'),
    business: paintNpc('business'),
    player: paintHeroSheet(),
    player_icon: paintHeroPortrait(),
    attack: paintAttackEffect(),
  };
}
