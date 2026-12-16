import { buildAllHdSprites } from './hdPainter';

/**
 * High-Resolution (128x128) Dark Fantasy Hand-Painted Sprite Atlas.
 * All tiles, items, NPCs, monsters, and 4-direction hero sheets are generated once
 * into cached offscreen canvases for crisp 4K DPR anti-aliased rendering.
 */

let hdCache: Record<string, HTMLCanvasElement> | null = null;
const dataUrlCache = new Map<string, string>();

function ensureCache(): Record<string, HTMLCanvasElement> {
  if (!hdCache) {
    hdCache = buildAllHdSprites();
  }
  return hdCache;
}

export function getSpriteImage(key: string): CanvasImageSource | null {
  const cache = ensureCache();
  return cache[key] ?? null;
}

export function getSpriteUrl(key: string): string {
  const cached = dataUrlCache.get(key);
  if (cached) return cached;
  const cache = ensureCache();
  const canvas = cache[key] ?? cache.floor_0;
  const url = canvas.toDataURL();
  dataUrlCache.set(key, url);
  return url;
}

export async function preloadSprites(): Promise<void> {
  ensureCache();
}
