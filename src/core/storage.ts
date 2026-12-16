import type { GameState } from './types';

export interface StorageAdapter {
  save(slot: string, state: GameState): void;
  load(slot: string): GameState | null;
}

const KEY_PREFIX = 'magic_tower_50_save_';

/**
 * Browser / Electron localStorage adapter.
 * Abstracted behind StorageAdapter so it can later swap to local JSON files.
 */
export const localStorageAdapter: StorageAdapter = {
  save(slot, state) {
    localStorage.setItem(`${KEY_PREFIX}${slot}`, JSON.stringify(state));
  },
  load(slot) {
    const raw = localStorage.getItem(`${KEY_PREFIX}${slot}`);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as GameState;
    } catch {
      return null;
    }
  },
};
