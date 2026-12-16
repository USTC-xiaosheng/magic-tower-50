/**
 * Painterly 128x128 Canvas 2D primitives for Dark Fantasy HD rendering.
 * Unified lighting: warm torchlight from top-left, cool obsidian shadow bottom-right.
 */

export const HD_SIZE = 128;

export function makeHdCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = HD_SIZE;
  canvas.height = HD_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  return { canvas, ctx };
}

/** Deterministic PRNG so every tile has consistent organic painterly grain */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Soft oval contact shadow grounding an entity onto the dungeon flagstones */
export function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  cx = 64,
  cy = 108,
  rx = 34,
  ry = 11,
  alpha = 0.52,
): void {
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
  g.addColorStop(0, `rgba(4, 6, 12, ${alpha})`);
  g.addColorStop(0.65, `rgba(4, 6, 12, ${alpha * 0.55})`);
  g.addColorStop(1, 'rgba(4, 6, 12, 0)');
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Subtle painterly pigment dabs & canvas grain within a clipped region */
export function paintTextureDabs(
  ctx: CanvasRenderingContext2D,
  seed: number,
  count: number,
  lightColor: string,
  darkColor: string,
  x0 = 0,
  y0 = 0,
  w = HD_SIZE,
  h = HD_SIZE,
): void {
  const rnd = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * w;
    const y = y0 + rnd() * h;
    const rx = 2 + rnd() * 7;
    const ry = 1.5 + rnd() * 4.5;
    const rot = rnd() * Math.PI;
    ctx.fillStyle = rnd() > 0.48 ? lightColor : darkColor;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Soft radial glow behind/around luminous artifacts or magic */
export function paintRadialGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  innerColor: string,
  midColor: string,
): void {
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.5, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Crisp 4-point painterly specular star glint */
export function paintSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = 'rgba(255, 252, 235, 0.92)',
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx + size * 0.14, cy - size * 0.14, cx + size, cy);
  ctx.quadraticCurveTo(cx + size * 0.14, cy + size * 0.14, cx, cy + size);
  ctx.quadraticCurveTo(cx - size * 0.14, cy + size * 0.14, cx - size, cy);
  ctx.quadraticCurveTo(cx - size * 0.14, cy - size * 0.14, cx, cy - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
