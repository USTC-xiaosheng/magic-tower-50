import { sound } from '../audio/sound';
import type { DialogState, GameState, PendingCutsceneId } from '../core/types';
import { BOARD_SIZE } from '../data/floors';
import { vfx } from './vfx';

export interface CutsceneActor {
  id: string;
  spriteKey: string;
  /** Tile coordinates (supports fractional values for smooth glide) */
  x: number;
  y: number;
  alpha: number;
  glowColor?: string;
}

export interface CutsceneOverlayState {
  active: boolean;
  actors: CutsceneActor[];
  /** Flat grid indices (0..120) temporarily hidden on the base floor while moving as actors */
  hiddenCells: Set<number>;
  /** Temporary floor override (used during 3F -> 2F jail transition before commit) */
  overrideFloor: number | null;
  overrideHeroPos: { x: number; y: number } | null;
  fadeAlpha: number;
  dialog: DialogState | null;
}

function posOf(idx: number): { x: number; y: number } {
  return { x: idx % BOARD_SIZE, y: Math.floor(idx / BOARD_SIZE) };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export class CutsceneRunner {
  public overlay: CutsceneOverlayState = {
    active: false,
    actors: [],
    hiddenCells: new Set(),
    overrideFloor: null,
    overrideHeroPos: null,
    fadeAlpha: 0,
    dialog: null,
  };

  private dialogResolve: (() => void) | null = null;
  private onUiSync: () => void = () => {};

  bindUiSync(cb: () => void): void {
    this.onUiSync = cb;
  }

  isRunning(): boolean {
    return this.overlay.active;
  }

  advanceDialog(): void {
    if (this.dialogResolve) {
      const resolve = this.dialogResolve;
      this.dialogResolve = null;
      this.overlay.dialog = null;
      this.onUiSync();
      resolve();
    }
  }

  private showDialog(speaker: string, portraitKey: string, text: string): Promise<void> {
    return new Promise((resolve) => {
      this.overlay.dialog = { speaker, portraitKey, text };
      this.dialogResolve = resolve;
      sound.playPickupKey();
      this.onUiSync();
    });
  }

  private async animateFade(from: number, to: number, durationMs: number): Promise<void> {
    const start = performance.now();
    while (true) {
      const t = Math.min(1, (performance.now() - start) / durationMs);
      this.overlay.fadeAlpha = from + (to - from) * t;
      if (t >= 1) break;
      await sleep(16);
    }
  }

  private async animateActorAlpha(
    actors: CutsceneActor[],
    from: number,
    to: number,
    durationMs: number,
  ): Promise<void> {
    const start = performance.now();
    while (true) {
      const t = Math.min(1, (performance.now() - start) / durationMs);
      for (const a of actors) a.alpha = from + (to - from) * t;
      if (t >= 1) break;
      await sleep(16);
    }
  }

  private async glideActor(
    actor: CutsceneActor,
    toX: number,
    toY: number,
    durationMs: number,
  ): Promise<void> {
    const fromX = actor.x;
    const fromY = actor.y;
    const start = performance.now();
    while (true) {
      const rawT = Math.min(1, (performance.now() - start) / durationMs);
      // Smooth ease-out cubic
      const t = 1 - Math.pow(1 - rawT, 3);
      actor.x = fromX + (toX - fromX) * t;
      actor.y = fromY + (toY - fromY) * t;
      if (rawT >= 1) break;
      await sleep(16);
    }
  }

  private reset(): void {
    this.overlay = {
      active: false,
      actors: [],
      hiddenCells: new Set(),
      overrideFloor: null,
      overrideHeroPos: null,
      fadeAlpha: 0,
      dialog: null,
    };
    this.dialogResolve = null;
    this.onUiSync();
  }

  async play(
    cutsceneId: PendingCutsceneId,
    state: GameState,
    onCommit: (id: PendingCutsceneId) => void,
  ): Promise<void> {
    if (this.overlay.active) return;
    this.overlay.active = true;
    this.onUiSync();

    try {
      switch (cutsceneId) {
        case '01':
          await this.playDemonKingAmbush();
          break;
        case '1001':
          await this.playFloor10Ambush(state);
          break;
        case '1002':
          await this.showDialog(
            '骷髅队长',
            'monster08',
            '你怎么可能杀出重围？我是绝对不会让你通过的！来吧，我要和你决斗！',
          );
          break;
        case '1003':
          await this.playFloor10Victory();
          break;
        case '1004':
          await this.playFloor10Thief();
          break;
      }
    } finally {
      onCommit(cutsceneId);
      this.reset();
    }
  }

  /**
   * Classic 3F Demon King Zeno + 4 Magic Guards ambush -> knockout -> 2F Jail escape with Thief.
   */
  private async playDemonKingAmbush(): Promise<void> {
    const king: CutsceneActor = {
      id: 'king',
      spriteKey: 'monster33',
      ...posOf(70), // (4, 6)
      alpha: 0,
      glowColor: 'rgba(239, 68, 68, 0.45)',
    };
    const guards: CutsceneActor[] = [91, 81, 103, 93].map((idx, i) => ({
      id: `guard_${i}`,
      spriteKey: 'monster31',
      ...posOf(idx),
      alpha: 0,
      glowColor: 'rgba(168, 85, 247, 0.35)',
    }));

    this.overlay.actors = [king, ...guards];
    sound.playAmbush();
    vfx.triggerShake(6, 260);
    await this.animateActorAlpha([king, ...guards], 0, 1, 420);

    await this.showDialog(
      '魔王 泽诺',
      'monster33',
      '欢迎来到魔塔，你是第一百位挑战者。你若能打败我所有的手下，我就与你一对一的决斗。现在，你必须接受我的安排。',
    );
    await this.showDialog('勇者', 'player_icon', '什么？！');

    // Lightning strike on hero at (4, 8) [idx 92]
    const strike: CutsceneActor = {
      id: 'strike',
      spriteKey: 'attack',
      ...posOf(92),
      alpha: 1,
      glowColor: 'rgba(250, 204, 21, 0.65)',
    };
    this.overlay.actors.push(strike);
    sound.playCombat(true);
    vfx.spawnSlash(4, 8, '#f43f5e');
    vfx.spawnBurst(4, 8, '#f43f5e', 24);
    vfx.triggerShake(9, 360);
    await sleep(340);

    // Fade to black & switch to 2F prison cell
    await this.animateFade(0, 1, 500);
    this.overlay.actors = [];
    this.overlay.overrideFloor = 2;
    this.overlay.overrideHeroPos = { x: 2, y: 7 }; // idx 79
    this.onUiSync();
    await sleep(220);

    // Thief wakes hero in the dark
    await this.showDialog('小偷', 'thief', '……');
    await this.showDialog('小偷', 'thief', '喂……');
    await this.showDialog('小偷', 'thief', '喂……醒醒！');

    // Fade back into 2F prison
    await this.animateFade(1, 0, 480);

    await this.showDialog(
      '小偷',
      'thief',
      '你清醒了吗？你到监狱时还处于昏迷中，魔法警卫把你扔到我这个房间。但你很幸运，我刚完成逃跑的暗道，我们一起越狱吧！',
    );
    await this.showDialog(
      '小偷',
      'thief',
      '你的剑和盾被警卫拿走了，你必须先找到武器。我知道铁剑在 5 楼，铁盾在 9 楼，你最好先取到它们。我现在有事要做没法帮你，再见！',
    );

    // Thief breaks wall at (1, 6) [idx 67] and glides out of the cell to (0, 9) [idx 99]
    this.overlay.hiddenCells.add(67);
    this.overlay.hiddenCells.add(68);
    sound.playWallBreak();
    vfx.spawnBurst(1, 6, '#94a3b8', 18);
    vfx.triggerShake(4, 160);

    const thiefActor: CutsceneActor = {
      id: 'thief_escape',
      spriteKey: 'thief',
      x: 2,
      y: 6,
      alpha: 1,
    };
    this.overlay.actors = [thiefActor];

    await this.glideActor(thiefActor, 0, 6, 360);
    await this.glideActor(thiefActor, 0, 9, 440);
    await this.animateActorAlpha([thiefActor], 1, 0, 180);
  }

  /**
   * Classic 10F Skeleton Captain ambush: Captain retreats north, 8 skeletons march in, 4 gates lock.
   */
  private async playFloor10Ambush(state: GameState): Promise<void> {
    sound.playAmbush();
    vfx.triggerShake(5, 220);
    await this.showDialog(
      '骷髅队长',
      'monster08',
      '哈哈哈，你是如此的幸运能安全到达这里，但现在好运离你而去了！你中埋伏了，弟兄们给我上！',
    );

    const g10 = state.floors[10];
    // Captain glides from (5,3) [38] to (5,0) [5]
    this.overlay.hiddenCells.add(38);
    const captain: CutsceneActor = {
      id: 'captain',
      spriteKey: 'monster08',
      x: 5,
      y: 3,
      alpha: 1,
      glowColor: 'rgba(244, 63, 94, 0.45)',
    };
    this.overlay.actors = [captain];
    await this.glideActor(captain, 5, 0, 380);

    // Open side green gates (36, 40) and crumble inner walls (59, 61)
    this.overlay.hiddenCells.add(36);
    this.overlay.hiddenCells.add(40);
    this.overlay.hiddenCells.add(59);
    this.overlay.hiddenCells.add(61);
    sound.playWallBreak();
    vfx.spawnBurst(4, 5, '#94a3b8', 12);
    vfx.spawnBurst(6, 5, '#94a3b8', 12);

    // 8 skeletons march in to surround hero at (5,4)
    const moves: Array<[number, number]> = [
      [34, 60],
      [22, 59],
      [23, 48],
      [24, 37],
      [42, 38],
      [30, 61],
      [31, 50],
      [32, 39],
    ];

    const skeletons: CutsceneActor[] = [];
    for (let i = 0; i < moves.length; i++) {
      const [from, to] = moves[i];
      const fp = posOf(from);
      const tp = posOf(to);
      const tile = g10[fp.y][fp.x];
      this.overlay.hiddenCells.add(from);
      const sk: CutsceneActor = {
        id: `sk_${i}`,
        spriteKey: tile.monsterId ?? 'monster05',
        x: fp.x,
        y: fp.y,
        alpha: 1,
      };
      skeletons.push(sk);
      this.overlay.actors.push(sk);
      sound.playStep();
      await this.glideActor(sk, tp.x, tp.y, 145);
    }

    // Slam 4 green gates shut
    sound.playDoor();
    vfx.triggerShake(5, 180);
    for (const gateIdx of [27, 36, 40, 71]) {
      const gp = posOf(gateIdx);
      vfx.spawnBurst(gp.x, gp.y, '#4ade80', 10);
    }
    await sleep(180);
  }

  private async playFloor10Victory(): Promise<void> {
    sound.playFanfare();
    vfx.triggerShake(6, 260);
    await this.showDialog(
      '骷髅队长',
      'monster08',
      '不，这是不可能的，你怎么会打败我！你别太得意，后面还有许多强大的对手和机关存在，你稍有疏忽就必死无疑……',
    );
    // Sparkle vaults & stairs
    for (const idx of [22, 24, 30, 32, 115]) {
      const p = posOf(idx);
      vfx.spawnBurst(p.x, p.y, '#fde047', 12);
    }
    sound.playDoor();
    await sleep(220);
  }

  private async playFloor10Thief(): Promise<void> {
    const thief: CutsceneActor = {
      id: 'thief_10f',
      spriteKey: 'thief',
      ...posOf(104), // (5, 9)
      alpha: 0,
    };
    this.overlay.actors = [thief];
    await this.animateActorAlpha([thief], 0, 1, 260);
    await this.showDialog(
      '小偷',
      'thief',
      '嘿嘿，我们又见面了！非常感谢你打败了此区域的头目。',
    );
    await this.showDialog(
      '小偷',
      'thief',
      '我正苦恼于如何到更高的楼层，现在终于可以上去了。我听说银盾在 11 楼，银剑在 17 楼，这消息不知道对你是否有用。祝你好运！',
    );
    await this.animateActorAlpha([thief], 1, 0, 240);
  }
}

export const cutscene = new CutsceneRunner();
