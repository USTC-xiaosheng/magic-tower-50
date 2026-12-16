import { BOARD_SIZE } from '../data/floors';
import type { Direction, Position, Tile } from './types';

const NEIGHBORS: Array<{ dir: Direction; dx: number; dy: number }> = [
  { dir: 'up', dx: 0, dy: -1 },
  { dir: 'down', dx: 0, dy: 1 },
  { dir: 'left', dx: -1, dy: 0 },
  { dir: 'right', dx: 1, dy: 0 },
];

/**
 * Tiles the hero can safely walk *through* during auto-pathing without triggering
 * combat, spending keys, or opening modals.
 */
function isSafePassable(tile: Tile): boolean {
  switch (tile.kind) {
    case 'floor':
    case 'key_yellow':
    case 'key_blue':
    case 'key_red':
    case 'gem_red':
    case 'gem_blue':
    case 'potion_red':
    case 'potion_blue':
    case 'sword_iron':
    case 'shield_iron':
      return true;
    default:
      return false;
  }
}

/**
 * Tiles the hero can step onto or bump into as the *final* destination of a click.
 */
function isValidDestination(tile: Tile): boolean {
  if (tile.kind === 'wall') return false;
  return true;
}

export interface PathResult {
  directions: Direction[];
  points: Position[];
}

/**
 * Shortest safe path on an 11x11 floor using BFS.
 * - Intermediate steps never walk through monsters, doors, stairs, NPCs, or shops.
 * - The final target tile may be any non-wall tile (floor, pickup, stairs, monster, door, NPC, shop, hidden wall).
 */
export function findSafePath(grid: Tile[][], start: Position, target: Position): PathResult | null {
  if (
    target.x < 0 ||
    target.x >= BOARD_SIZE ||
    target.y < 0 ||
    target.y >= BOARD_SIZE ||
    (start.x === target.x && start.y === target.y)
  ) {
    return null;
  }

  if (!isValidDestination(grid[target.y][target.x])) {
    return null;
  }

  const visited = Array.from({ length: BOARD_SIZE }, () => Array<boolean>(BOARD_SIZE).fill(false));
  const parent = new Map<string, { from: Position; dir: Direction }>();
  const keyOf = (x: number, y: number) => `${x},${y}`;

  const queue: Position[] = [start];
  visited[start.y][start.x] = true;

  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === target.x && cur.y === target.y) {
      found = true;
      break;
    }

    for (const { dir, dx, dy } of NEIGHBORS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) continue;
      if (visited[ny][nx]) continue;

      const isTarget = nx === target.x && ny === target.y;
      if (!isTarget && !isSafePassable(grid[ny][nx])) continue;

      visited[ny][nx] = true;
      parent.set(keyOf(nx, ny), { from: cur, dir });
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return null;

  const directions: Direction[] = [];
  const points: Position[] = [];
  let cursor: Position = target;

  while (cursor.x !== start.x || cursor.y !== start.y) {
    points.push(cursor);
    const prev = parent.get(keyOf(cursor.x, cursor.y));
    if (!prev) break;
    directions.push(prev.dir);
    cursor = prev.from;
  }

  directions.reverse();
  points.reverse();
  return { directions, points };
}
