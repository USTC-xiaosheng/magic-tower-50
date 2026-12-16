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
  facing: Direction;
  shopCount: number;
  weapon: string;
  shield: string;
  hasCompass: boolean;
  hasBook: boolean;
  hasNotepad: boolean;
}

export interface MonsterDef {
  id: string;
  name: string;
  hp: number;
  atk: number;
  def: number;
  gold: number;
  color: string;
  spriteKey: string;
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
  | 'door_green'
  | 'door_rail'
  | 'key_yellow'
  | 'key_blue'
  | 'key_red'
  | 'gem_red'
  | 'gem_blue'
  | 'potion_red'
  | 'potion_blue'
  | 'compass'
  | 'notepad'
  | 'sword_iron'
  | 'shield_iron'
  | 'shop_left'
  | 'shop_center'
  | 'shop_right'
  | 'npc'
  | 'event'
  | 'stairs_up'
  | 'stairs_down'
  | 'monster';

export interface GateOpenRule {
  gateType: 'door_green' | 'door_rail';
  /** Flat 0..120 grid indices of gates to open */
  gates: number[];
  /** Flat 0..120 grid indices of all monsters that must be cleared */
  monsters: number[];
}

export interface Tile {
  kind: TileKind;
  monsterId?: string;
  npcId?: string;
  npcSprite?: 'thief' | 'wise' | 'business';
  eventId?: string;
  openRule?: GateOpenRule;
}

export interface FloorDef {
  floor: number;
  name: string;
  area: number;
  upSpawn: Position;
  downSpawn: Position;
  /** Flat 121-element array (11x11) matching classic 50F coordinates */
  cells: Tile[];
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
  portraitKey?: string;
  text: string;
  choices?: DialogChoice[];
}

export type PendingCutsceneId = '01' | '1001' | '1002' | '1003' | '1004';

export interface GameSnapshot {
  hero: HeroState;
  /** floorNumber -> 11x11 Tile grid */
  floors: Record<number, Tile[][]>;
  flags: Record<string, boolean>;
  logs: string[];
  notes: string[];
  activeShop: ShopOffer | null;
  activeDialog: DialogState | null;
  pendingCutscene: PendingCutsceneId | null;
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
  | { type: 'FINISH_CUTSCENE'; cutsceneId: PendingCutsceneId }
  | { type: 'WARP_FLOOR'; floor: number }
  | { type: 'UNDO' }
  | { type: 'RESTART' };
