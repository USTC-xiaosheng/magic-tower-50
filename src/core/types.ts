export type Direction = 'up' | 'down' | 'left' | 'right';

export type KeyColor = 'yellow' | 'blue' | 'red';

export interface Position {
  x: number;
  y: number;
}

export interface HeroState {
  hp: number;
  atk: number;
  def: number;
  gold: number;
  keys: Record<KeyColor, number>;
  floor: number;
  maxFloor: number;
  pos: Position;
  shopCount: number;
  weapon: string;
  shield: string;
}

export interface MonsterDef {
  id: string;
  name: string;
  hp: number;
  atk: number;
  def: number;
  gold: number;
  color: string;
  glyph: string;
  isBoss?: boolean;
}

export interface CombatPreview {
  canWin: boolean;
  /** Infinity when hero cannot break monster defense */
  damage: number;
  heroHits: number;
  monsterHits: number;
  /** Minimum extra ATK needed to reduce damage; null if already 0 damage */
  critAtkNeeded: number | null;
  /** Damage saved once critAtkNeeded is reached */
  critDamageSaved: number;
}

export type TileKind =
  | 'floor'
  | 'wall'
  | 'wall_hidden'
  | 'door_yellow'
  | 'door_blue'
  | 'door_red'
  | 'door_iron'
  | 'key_yellow'
  | 'key_blue'
  | 'key_red'
  | 'gem_red'
  | 'gem_blue'
  | 'potion_red'
  | 'potion_blue'
  | 'sword_iron'
  | 'shield_iron'
  | 'shop'
  | 'npc'
  | 'stairs_up'
  | 'stairs_down'
  | 'monster';

export interface Tile {
  kind: TileKind;
  monsterId?: string;
  npcId?: string;
}

export interface FloorDef {
  floor: number;
  name: string;
  upSpawn: Position;
  downSpawn: Position;
  /** 11x11 tile codes */
  grid: string[][];
}

export interface ShopOffer {
  floor: number;
  title: string;
  hpGain: number;
  atkGain: number;
  defGain: number;
}

export interface DialogChoice {
  id: string;
  label: string;
}

export interface DialogState {
  speaker: string;
  text: string;
  choices?: DialogChoice[];
}

export interface GameSnapshot {
  hero: HeroState;
  /** floorNumber -> 11x11 Tile grid */
  floors: Record<number, Tile[][]>;
  flags: Record<string, boolean>;
  logs: string[];
  activeShop: ShopOffer | null;
  activeDialog: DialogState | null;
  zone1Cleared: boolean;
}

export interface GameState extends GameSnapshot {
  history: GameSnapshot[];
}

export type GameAction =
  | { type: 'MOVE'; dir: Direction }
  | { type: 'SHOP_BUY'; stat: 'hp' | 'atk' | 'def' }
  | { type: 'SHOP_CLOSE' }
  | { type: 'DIALOG_CLOSE' }
  | { type: 'DIALOG_CHOICE'; choiceId: string }
  | { type: 'WARP_FLOOR'; floor: number }
  | { type: 'UNDO' }
  | { type: 'RESTART' };
