export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  bornAt: number;
  duration: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  bornAt: number;
  duration: number;
}

export interface SlashEffect {
  x: number;
  y: number;
  bornAt: number;
  duration: number;
  color: string;
}

export class VfxManager {
  private texts: FloatingText[] = [];
  private particles: Particle[] = [];
  private slashes: SlashEffect[] = [];
  private shakeEndAt = 0;
  private shakeIntensity = 0;

  spawnText(tileX: number, tileY: number, text: string, color: string, tilePx = 48): void {
    const now = performance.now();
    this.texts.push({
      x: tileX * tilePx + tilePx / 2,
      y: tileY * tilePx + 12,
      text,
      color,
      bornAt: now,
      duration: 900,
    });
  }

  spawnBurst(tileX: number, tileY: number, color: string, count = 12, tilePx = 48): void {
    const now = performance.now();
    const cx = tileX * tilePx + tilePx / 2;
    const cy = tileY * tilePx + tilePx / 2;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 45 + Math.random() * 85;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: 2.5 + Math.random() * 2.5,
        color,
        bornAt: now,
        duration: 380 + Math.random() * 220,
      });
    }
  }

  spawnSlash(tileX: number, tileY: number, color = '#fef08a', tilePx = 48): void {
    this.slashes.push({
      x: tileX * tilePx + tilePx / 2,
      y: tileY * tilePx + tilePx / 2,
      bornAt: performance.now(),
      duration: 210,
      color,
    });
  }

  triggerShake(intensity = 4, durationMs = 180): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeEndAt = Math.max(this.shakeEndAt, performance.now() + durationMs);
  }

  getShakeOffset(now: number): { dx: number; dy: number } {
    if (now >= this.shakeEndAt) {
      this.shakeIntensity = 0;
      return { dx: 0, dy: 0 };
    }
    const remaining = (this.shakeEndAt - now) / 180;
    const amp = this.shakeIntensity * Math.min(1, remaining);
    return {
      dx: (Math.random() * 2 - 1) * amp,
      dy: (Math.random() * 2 - 1) * amp,
    };
  }

  render(ctx: CanvasRenderingContext2D, now: number): void {
    // Slashes
    this.slashes = this.slashes.filter((s) => now - s.bornAt < s.duration);
    for (const s of this.slashes) {
      const t = (now - s.bornAt) / s.duration;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4 * (1 - t * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x - 16, s.y - 16);
      ctx.lineTo(s.x - 16 + 32 * Math.min(1, t * 1.8), s.y - 16 + 32 * Math.min(1, t * 1.8));
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x + 14, s.y - 14);
      ctx.lineTo(s.x + 14 - 28 * Math.min(1, t * 1.8), s.y - 14 + 28 * Math.min(1, t * 1.8));
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    this.particles = this.particles.filter((p) => now - p.bornAt < p.duration);
    for (const p of this.particles) {
      const elapsedSec = (now - p.bornAt) / 1000;
      const t = (now - p.bornAt) / p.duration;
      const px = p.x + p.vx * elapsedSec;
      const py = p.y + p.vy * elapsedSec + 120 * elapsedSec * elapsedSec;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(px - p.size / 2), Math.round(py - p.size / 2), p.size, p.size);
      ctx.restore();
    }

    // Floating texts
    this.texts = this.texts.filter((ft) => now - ft.bornAt < ft.duration);
    for (const ft of this.texts) {
      const t = (now - ft.bornAt) / ft.duration;
      const y = ft.y - t * 26;
      const alpha = t < 0.7 ? 1 : (1 - t) / 0.3;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 12, 18, 0.92)';
      ctx.strokeText(ft.text, ft.x, y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, y);
      ctx.restore();
    }
  }
}

export const vfx = new VfxManager();
