/**
 * Sprite Atlas loader for authentic 32x32 Classic 50-Floor Magic Tower assets
 * stored in public/sprites/.
 */

export const SPRITE_PATHS: Record<string, string> = {
  // Hero & combat effects
  player: './sprites/player.png',
  player_icon: './sprites/player_icon.png',
  attack: './sprites/attack.png',

  // Floor & architecture
  floor: './sprites/grid.png',
  wall: './sprites/builds/wall.png',
  stairs_up: './sprites/builds/up.png',
  stairs_down: './sprites/builds/down.png',
  door_yellow: './sprites/builds/yellowgate.png',
  door_blue: './sprites/builds/bluegate.png',
  door_red: './sprites/builds/redgate.png',
  door_green: './sprites/builds/greengate.png',
  door_rail: './sprites/builds/rail.png',
  shop_left: './sprites/builds/shopLeft.png',
  shop_center: './sprites/builds/shopCenter.png',
  shop_right: './sprites/builds/shopRight.png',

  // Items
  key_yellow: './sprites/items/yellowkey.png',
  key_blue: './sprites/items/bluekey.png',
  key_red: './sprites/items/redkey.png',
  gem_red: './sprites/items/attackgem.png',
  gem_blue: './sprites/items/defencegem.png',
  potion_red: './sprites/items/hp.png',
  potion_blue: './sprites/items/hplarge.png',
  compass: './sprites/items/chuansong.png',
  notepad: './sprites/items/notepad.png',
  book: './sprites/book.png',
  sword_iron: './sprites/items/tiejian.png',
  shield_iron: './sprites/items/tiedun.png',

  // NPCs
  thief: './sprites/npc/thief.png',
  wise: './sprites/npc/wise.png',
  business: './sprites/npc/business.png',

  // Monsters (Zone 1 + 2F Guard + 3F Cutscene Actors)
  monster01: './sprites/monsters/monster01.png',
  monster02: './sprites/monsters/monster02.png',
  monster03: './sprites/monsters/monster03.png',
  monster04: './sprites/monsters/monster04.png',
  monster05: './sprites/monsters/monster05.png',
  monster06: './sprites/monsters/monster06.png',
  monster07: './sprites/monsters/monster07.png',
  monster08: './sprites/monsters/monster08.png',
  monster21: './sprites/monsters/monster21.png',
  monster31: './sprites/monsters/monster31.png',
  monster33: './sprites/monsters/monster33.png',
};

const imageCache = new Map<string, HTMLImageElement>();

export function getSpriteUrl(key: string): string {
  return SPRITE_PATHS[key] ?? SPRITE_PATHS.floor;
}

export function getSpriteImage(key: string): HTMLImageElement | null {
  const img = imageCache.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export async function preloadSprites(): Promise<void> {
  const entries = Object.entries(SPRITE_PATHS);
  await Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            imageCache.set(key, img);
            resolve();
          };
          img.onerror = () => {
            resolve();
          };
          img.src = src;
        }),
    ),
  );
}
