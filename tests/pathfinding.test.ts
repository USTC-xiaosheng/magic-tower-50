import { describe, expect, it } from 'vitest';
import { createInitialState } from '../src/core/engine';
import { findSafePath } from '../src/core/pathfinding';

describe('Safe BFS click-to-move pathfinding on authentic 1F', () => {
  it('finds a shortest path to the 1F yellow key at (4, 9) from spawn (5, 10)', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    const path = findSafePath(grid, state.hero.pos, { x: 4, y: 9 });
    expect(path).not.toBeNull();
    expect(path!.directions.length).toBe(2);
    expect(path!.points[path!.points.length - 1]).toEqual({ x: 4, y: 9 });
  });

  it('never routes through monsters or locked doors as intermediate steps', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    // (0, 0) UP stairs is behind yellow doors and slimes
    const path = findSafePath(grid, state.hero.pos, { x: 0, y: 0 });
    expect(path).toBeNull();
  });

  it('allows clicking a locked yellow door as the final step when reachable', () => {
    const state = createInitialState();
    const grid = state.floors[1];
    // Yellow door at (5, 8) is directly above the 1F starting foyer
    const path = findSafePath(grid, state.hero.pos, { x: 5, y: 8 });
    expect(path).not.toBeNull();
    expect(path!.points[path!.points.length - 1]).toEqual({ x: 5, y: 8 });
  });
});
