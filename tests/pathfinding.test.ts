import { describe, expect, it } from 'vitest';
import { createInitialState } from '../src/core/engine';
import { findSafePath } from '../src/core/pathfinding';

describe('Safe BFS click-to-move pathfinding', () => {
  it('finds a shortest path to a reachable pickup on 1F', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    // Hero starts at (5, 10); yellow key is at (4, 9)
    const path = findSafePath(grid, state.hero.pos, { x: 4, y: 9 });
    expect(path).not.toBeNull();
    expect(path!.directions.length).toBe(2);
    expect(path!.points[path!.points.length - 1]).toEqual({ x: 4, y: 9 });
  });

  it('never routes through monsters or locked doors as intermediate steps', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    // (0, 0) is UP stairs behind slimes at row 0 (2,0)-(4,0) and yellow door at (7,5)
    // From (5, 10), (0, 0) is unreachable without passing through a door and monsters
    const path = findSafePath(grid, state.hero.pos, { x: 0, y: 0 });
    expect(path).toBeNull();
  });

  it('allows clicking a locked door or monster as the final step when safely reachable', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    // Yellow door at (6, 5) is reachable from (5, 10) via open central hall
    const path = findSafePath(grid, state.hero.pos, { x: 6, y: 5 });
    expect(path).not.toBeNull();
    expect(path!.points[path!.points.length - 1]).toEqual({ x: 6, y: 5 });
  });
});
