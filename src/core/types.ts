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
  pos: Position;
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
  | 'door_yellow'
  | 'door_blue'
  | 'door_red'
  | 'key_yellow'
  | 'key_blue'
  | 'key_red'
  | 'gem_red'
  | 'gem_blue'
  | 'potion_red'
  | 'potion_blue'
  | 'stairs_up'
  | 'stairs_down'
  | 'monster';

export interface Tile {
  kind: TileKind;
  monsterId?: string;
}

export interface FloorDef {
  floor: number;
  name: string;
  upSpawn: Position;
  downSpawn: Position;
  /** 11x11 tile codes */
  grid: string[][];
}

export interface GameSnapshot {
  hero: HeroState;
  /** floorNumber -> 11x11 Tile grid */
  floors: Record<number, Tile[][]>;
  logs: string[];
}

export interface GameState extends GameSnapshot {
  history: GameSnapshot[];
}

export type GameAction =
  | { type: 'MOVE'; dir: Direction }
  | { type: 'UNDO' }
  | { type: 'RESTART' };
